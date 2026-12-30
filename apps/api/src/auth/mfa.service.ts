import {
  BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { compare } from 'bcryptjs';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const hashToken = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class MfaService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  private assertPasswordEncoding(password: string): void {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new UnauthorizedException('Password is invalid.');
    }
  }

  private key(): Buffer {
    const encoded = this.config.get<string>('MFA_ENCRYPTION_KEY');
    if (!encoded) throw new Error('MFA_ENCRYPTION_KEY must be configured before MFA can be used.');
    const key = Buffer.from(encoded, 'base64');
    if (key.length !== 32 || key.toString('base64') !== encoded) throw new Error('MFA_ENCRYPTION_KEY must be a canonical base64-encoded 32-byte key.');
    return key;
  }

  private encrypt(secret: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key(), iv);
    const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    return [iv, cipher.getAuthTag(), ciphertext].map((v) => v.toString('base64url')).join('.');
  }

  private decrypt(payload: string): string {
    const parts = payload.split('.');
    if (parts.length !== 3 || parts.some((part) => !part)) throw new Error('Invalid encrypted MFA secret.');
    const [iv, tag, ciphertext] = parts.map((value) => Buffer.from(value, 'base64url'));
    if (iv.length !== 12 || tag.length !== 16 || ciphertext.length < 1 || ciphertext.length > 128) throw new Error('Invalid encrypted MFA secret.');
    const decipher = createDecipheriv('aes-256-gcm', this.key(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  }

  private newSecret(): string {
    const bytes = randomBytes(20);
    let bits = 0, value = 0, output = '';
    for (const byte of bytes) {
      value = (value << 8) | byte; bits += 8;
      while (bits >= 5) { output += BASE32[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits) output += BASE32[(value << (5 - bits)) & 31];
    return output;
  }

  private decodeBase32(value: string): Buffer {
    let bits = 0, buffer = 0;
    const output: number[] = [];
    for (const char of value.replace(/=+$/g, '').toUpperCase()) {
      const index = BASE32.indexOf(char);
      if (index < 0) throw new Error('Invalid base32 secret.');
      buffer = (buffer << 5) | index; bits += 5;
      if (bits >= 8) { output.push((buffer >>> (bits - 8)) & 255); bits -= 8; }
    }
    return Buffer.from(output);
  }

  private totp(secret: string, at = Date.now()): string {
    const counter = Math.floor(at / 30_000);
    const message = Buffer.alloc(8); message.writeBigUInt64BE(BigInt(counter));
    const digest = createHmac('sha1', this.decodeBase32(secret)).update(message).digest();
    const offset = digest[digest.length - 1] & 15;
    const binary = digest.readUInt32BE(offset) & 0x7fffffff;
    return String(binary % 1_000_000).padStart(6, '0');
  }

  private matchingTotpCounter(secret: string, supplied: string): number | null {
    if (!/^\d{6}$/.test(supplied)) return null;
    const candidate = Buffer.from(supplied);
    const current = Math.floor(Date.now() / 30_000);
    for (const drift of [-1, 0, 1]) {
      const counter = current + drift;
      const expected = Buffer.from(this.totp(secret, counter * 30_000));
      if (timingSafeEqual(candidate, expected)) return counter;
    }
    return null;
  }

  async beginSetup(userId: string, email: string, password: string) {
    this.assertPasswordEncoding(password);
    this.key();
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    if (!(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Password is incorrect.');
    }
    if (user.mfaEnabledAt) throw new ConflictException('MFA is already enabled.');
    const secret = this.newSecret();
    await this.prisma.user.update({ where: { id: userId }, data: { mfaPendingSecretCiphertext: this.encrypt(secret), mfaPendingSecretExpiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
    const label = encodeURIComponent('ApkayA Rewards:' + email);
    const issuer = encodeURIComponent('ApkayA Rewards');
    return { secret, otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30` };
  }

  async confirmSetup(userId: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { mfaEnabledAt: true, mfaPendingSecretCiphertext: true, mfaPendingSecretExpiresAt: true } });
    if (!user || user.mfaEnabledAt || !user.mfaPendingSecretCiphertext || !user.mfaPendingSecretExpiresAt || user.mfaPendingSecretExpiresAt <= new Date()) {
      if (user?.mfaPendingSecretCiphertext) await this.prisma.user.update({ where: { id: userId }, data: { mfaPendingSecretCiphertext: null, mfaPendingSecretExpiresAt: null } });
      throw new BadRequestException('MFA setup has expired. Start the setup process again.');
    }
    const secret = this.decrypt(user.mfaPendingSecretCiphertext);
    const setupCounter = this.matchingTotpCounter(secret, code);
    if (setupCounter === null) throw new UnauthorizedException('The authenticator code is invalid.');
    const recoveryCodes = Array.from({ length: 10 }, () => randomBytes(10).toString('hex').toUpperCase());
    await this.prisma.$transaction(async (tx) => {
      const changed = await tx.user.updateMany({
        where: { id: userId, mfaEnabledAt: null, mfaPendingSecretCiphertext: user.mfaPendingSecretCiphertext, mfaPendingSecretExpiresAt: { gt: new Date() } },
        data: { mfaSecretCiphertext: user.mfaPendingSecretCiphertext, mfaPendingSecretCiphertext: null, mfaPendingSecretExpiresAt: null, mfaEnabledAt: new Date(), mfaLastCounter: BigInt(setupCounter) },
      });
      if (changed.count !== 1) throw new ConflictException('MFA setup changed. Start again.');
      await tx.mfaRecoveryCode.deleteMany({ where: { userId } });
      await tx.mfaRecoveryCode.createMany({ data: recoveryCodes.map((codeValue) => ({ userId, codeHash: hashToken(codeValue) })) });
    });
    return { enabled: true, recoveryCodes, message: 'Store these recovery codes securely. They will not be shown again.' };
  }

  async stepUp(userId: string, sessionId: string, password: string, code: string) {
    this.assertPasswordEncoding(password);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.mfaEnabledAt || !user.mfaSecretCiphertext) {
      throw new ForbiddenException('Enable authenticator MFA before performing sensitive administrator actions.');
    }
    if (!(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Password is incorrect.');
    }
    const secret = this.decrypt(user.mfaSecretCiphertext);
    const counter = this.matchingTotpCounter(secret, code);
    if (counter === null || (user.mfaLastCounter !== null && BigInt(counter) <= user.mfaLastCounter)) {
      throw new UnauthorizedException('The authenticator code is invalid or has already been used.');
    }
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.user.updateMany({
        where: { id: userId, mfaEnabledAt: { not: null }, mfaLastCounter: user.mfaLastCounter },
        data: { mfaLastCounter: BigInt(counter) },
      });
      if (claimed.count !== 1) throw new UnauthorizedException('This authenticator code has already been used. Wait for the next code.');
      const session = await tx.authSession.updateMany({
        where: { id: sessionId, userId, revokedAt: null, expiresAt: { gt: now } },
        data: { mfaVerifiedAt: now },
      });
      if (session.count !== 1) throw new UnauthorizedException('Your session is no longer valid. Sign in again.');
    });
    return { verified: true, validForSeconds: 300, message: 'Sensitive administrator actions are unlocked for five minutes in this session.' };
  }

  async rotateRecoveryCodes(userId: string, password: string, code: string) {
    this.assertPasswordEncoding(password);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.mfaEnabledAt || !user.mfaSecretCiphertext) throw new BadRequestException('MFA is not enabled.');
    if (!(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Password is incorrect.');
    }
    const secret = this.decrypt(user.mfaSecretCiphertext);
    const counter = this.matchingTotpCounter(secret, code);
    if (counter === null || (user.mfaLastCounter !== null && BigInt(counter) <= user.mfaLastCounter)) {
      throw new UnauthorizedException('The authenticator code is invalid or has already been used.');
    }
    const recoveryCodes = Array.from({ length: 10 }, () => randomBytes(10).toString('hex').toUpperCase());
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.user.updateMany({
        where: { id: userId, mfaEnabledAt: { not: null }, mfaLastCounter: user.mfaLastCounter },
        data: { mfaLastCounter: BigInt(counter) },
      });
      if (claimed.count !== 1) throw new UnauthorizedException('This authenticator code has already been used. Wait for the next code.');
      await tx.mfaRecoveryCode.deleteMany({ where: { userId } });
      await tx.mfaRecoveryCode.createMany({
        data: recoveryCodes.map((value) => ({ userId, codeHash: hashToken(value) })),
      });
    });
    return { recoveryCodes, message: 'Recovery codes rotated. Previous codes are no longer valid. Store these codes securely; they will not be shown again.' };
  }

  async disable(userId: string, password: string, code: string) {
    this.assertPasswordEncoding(password);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.mfaEnabledAt || !user.mfaSecretCiphertext) throw new BadRequestException('MFA is not enabled.');
    if (!(await compare(password, user.passwordHash))) throw new UnauthorizedException('Password is incorrect.');
    const secret = this.decrypt(user.mfaSecretCiphertext);
    const matchedCounter = this.matchingTotpCounter(secret, code);
    if (matchedCounter === null || (user.mfaLastCounter !== null && BigInt(matchedCounter) <= user.mfaLastCounter)) {
      throw new UnauthorizedException('The authenticator code is invalid or has already been used.');
    }
    await this.prisma.$transaction(async (tx) => {
      const disabled = await tx.user.updateMany({
        where: {
          id: userId,
          mfaEnabledAt: { not: null },
          mfaSecretCiphertext: user.mfaSecretCiphertext,
          mfaLastCounter: user.mfaLastCounter,
        },
        data: {
          mfaEnabledAt: null,
          mfaSecretCiphertext: null,
          mfaPendingSecretCiphertext: null,
          mfaPendingSecretExpiresAt: null,
          tokenVersion: { increment: 1 },
        },
      });
      if (disabled.count !== 1) {
        throw new UnauthorizedException('MFA state changed. Verify with a fresh authenticator code and try again.');
      }
      await tx.mfaRecoveryCode.deleteMany({ where: { userId } });
      await tx.mfaLoginChallenge.deleteMany({ where: { userId } });
      await tx.authSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date(), revokeReason: 'MFA_DISABLED' } });
      await tx.refreshToken.updateMany({ where: { session: { is: { userId } }, revokedAt: null }, data: { revokedAt: new Date() } });
    });
    return { disabled: true, sessionsRevoked: true };
  }

  async verifyChallenge(challenge: string, code: string) {
    const tokenHash = hashToken(challenge);
    const record = await this.prisma.mfaLoginChallenge.findUnique({ where: { tokenHash }, include: { user: true } });
    const now = new Date();
    if (!record || record.consumedAt || record.expiresAt <= now || record.attempts >= 5 || !record.user.mfaEnabledAt || !record.user.mfaSecretCiphertext) {
      throw new UnauthorizedException('MFA challenge is invalid or expired. Sign in again.');
    }
    const secret = this.decrypt(record.user.mfaSecretCiphertext);
    const matchedCounter = this.matchingTotpCounter(secret, code);
    const totpValid = matchedCounter !== null;
    if (matchedCounter !== null && record.user.mfaLastCounter !== null && BigInt(matchedCounter) <= record.user.mfaLastCounter) {
      throw new UnauthorizedException('This authenticator code has already been used. Wait for the next code.');
    }
    const recoveryHash = hashToken(code.toUpperCase());
    const recovery = totpValid ? null : await this.prisma.mfaRecoveryCode.findFirst({ where: { userId: record.userId, codeHash: recoveryHash, usedAt: null } });
    if (!totpValid && !recovery) {
      await this.prisma.mfaLoginChallenge.updateMany({ where: { id: record.id, consumedAt: null, attempts: { lt: 5 } }, data: { attempts: { increment: 1 } } });
      throw new UnauthorizedException('The authenticator or recovery code is invalid.');
    }
    await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.mfaLoginChallenge.updateMany({ where: { id: record.id, consumedAt: null, expiresAt: { gt: now }, attempts: { lt: 5 } }, data: { consumedAt: now } });
      if (consumed.count !== 1) throw new UnauthorizedException('MFA challenge is invalid or expired. Sign in again.');
      if (matchedCounter !== null) {
        const counterUpdate = await tx.user.updateMany({
          where: { id: record.userId, mfaLastCounter: record.user.mfaLastCounter },
          data: { mfaLastCounter: BigInt(matchedCounter) },
        });
        if (counterUpdate.count !== 1) throw new UnauthorizedException('This authenticator code has already been used. Wait for the next code.');
      }
      if (recovery) {
        const used = await tx.mfaRecoveryCode.updateMany({ where: { id: recovery.id, usedAt: null }, data: { usedAt: now } });
        if (used.count !== 1) throw new UnauthorizedException('Recovery code has already been used.');
      }
    });
    return record.user;
  }
}
