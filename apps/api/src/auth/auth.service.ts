import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Prisma, User } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { EmailService } from '../email/email.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { MfaService } from './mfa.service';

const publicUser = (user: User) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  status: user.status,
  emailVerifiedAt: user.emailVerifiedAt,
  mfaEnabledAt: user.mfaEnabledAt,
  createdAt: user.createdAt,
});

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly email: EmailService,
    private readonly mfa: MfaService,
  ) {}

  private validatePasswordBytes(password: string): void {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes because bcrypt only processes the first 72 bytes.');
    }
  }

  private createRawToken() {
    const raw = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(raw).digest('hex');
    return { raw, tokenHash };
  }

  private createFrontendUrl(parameter: string, token: string): string {
    const url = new URL('/', this.config.get<string>('WEB_ORIGIN', 'http://localhost:5173'));
    url.searchParams.set(parameter, token);
    return url.toString();
  }

  private async createVerificationToken(userId: string): Promise<string> {
    const { raw, tokenHash } = this.createRawToken();
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
      await tx.emailVerificationToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.emailVerificationToken.create({
        data: {
          userId,
          tokenHash,
          expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        },
      });
    });
    return raw;
  }

  private async createPasswordResetToken(userId: string): Promise<string> {
    const { raw, tokenHash } = this.createRawToken();
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
      await tx.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.create({
        data: {
          userId,
          tokenHash,
          expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
        },
      });
    });
    return raw;
  }

  async register(dto: RegisterDto) {
    this.validatePasswordBytes(dto.password);
    const email = dto.email.trim().toLowerCase();
    const passwordHash = await hash(dto.password, this.config.get<number>('BCRYPT_ROUNDS', 12));
    let user: User;
    try {
      user = await this.prisma.user.create({
        data: { email, passwordHash, displayName: dto.displayName.trim() },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }

    const token = await this.createVerificationToken(user.id);
    try {
      await this.email.sendVerification(
        user.email,
        user.displayName,
        this.createFrontendUrl('verifyEmail', token),
      );
    } catch {
      this.logger.error('Verification email delivery failed after account creation.');
    }

    return {
      user: publicUser(user),
      requiresEmailVerification: true,
      message: 'Account created. Check your email for a verification link before signing in.',
    };
  }

  async login(dto: LoginDto, userAgent?: string) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    const valid = user ? await compare(dto.password, user.passwordHash) : false;
    if (!user || !valid || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid email or password.');
    }
    if (!user.emailVerifiedAt) {
      throw new ForbiddenException('Verify your email address before signing in. You can request a new verification link.');
    }

    if (user.mfaEnabledAt) {
      const challenge = randomBytes(32).toString('base64url');
      await this.prisma.$transaction(async (tx) => {
        const now = new Date();
        await tx.mfaLoginChallenge.deleteMany({
          where: {
            userId: user.id,
            OR: [{ expiresAt: { lte: now } }, { consumedAt: { not: null } }],
          },
        });
        await tx.mfaLoginChallenge.updateMany({
          where: { userId: user.id, consumedAt: null },
          data: { consumedAt: now },
        });
        await tx.mfaLoginChallenge.create({
          data: {
            userId: user.id,
            tokenHash: createHash('sha256').update(challenge).digest('hex'),
            expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
          },
        });
      });
      return { mfaRequired: true, challenge, challengeExpiresIn: 300 };
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const session = await this.createSession(user.id, userAgent);
    return {
      user: publicUser(user),
      ...(await this.issueToken(user, session.id)),
      refreshToken: session.refreshToken,
      refreshExpiresAt: session.expiresAt,
    };
  }

  async completeMfaLogin(challenge: string, code: string, userAgent?: string) {
    const user = await this.mfa.verifyChallenge(challenge, code);
    if (user.status !== 'ACTIVE' || !user.emailVerifiedAt) throw new UnauthorizedException();
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const session = await this.createSession(user.id, userAgent, true);
    return {
      user: publicUser(user),
      ...(await this.issueToken(user, session.id)),
      refreshToken: session.refreshToken,
      refreshExpiresAt: session.expiresAt,
    };
  }

  async beginMfaSetup(userId: string, email: string, password: string) {
    return this.mfa.beginSetup(userId, email, password);
  }

  async verifyMfaStepUp(userId: string, sessionId: string, password: string, code: string) {
    return this.mfa.stepUp(userId, sessionId, password, code);
  }

  async rotateMfaRecoveryCodes(userId: string, password: string, code: string) {
    return this.mfa.rotateRecoveryCodes(userId, password, code);
  }

  async confirmMfaSetup(userId: string, code: string) {
    return this.mfa.confirmSetup(userId, code);
  }

  async disableMfa(userId: string, password: string, code: string) {
    return this.mfa.disable(userId, password, code);
  }

  async profile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.status !== 'ACTIVE') throw new UnauthorizedException();
    return { user: publicUser(user) };
  }

  async verifyEmail(rawToken: string) {
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const now = new Date();
    const token = await this.prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
    if (!token || token.usedAt || token.expiresAt <= now) {
      throw new BadRequestException('This verification link is invalid or has expired. Request a new link.');
    }

    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.emailVerificationToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) {
        throw new BadRequestException('This verification link is invalid or has expired. Request a new link.');
      }
      await tx.user.update({
        where: { id: token.userId },
        data: { emailVerifiedAt: now },
      });
    });

    return { verified: true, message: 'Email address verified. You can now sign in.' };
  }

  async resendVerification(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && !user.emailVerifiedAt && user.status === 'ACTIVE') {
      const token = await this.createVerificationToken(user.id);
      try {
        await this.email.sendVerification(
          user.email,
          user.displayName,
          this.createFrontendUrl('verifyEmail', token),
        );
      } catch {
        this.logger.error('Verification email delivery failed.');
      }
    }
    return { message: 'If the account exists and needs verification, a new email has been sent.' };
  }

  async requestPasswordReset(emailInput: string) {
    const email = emailInput.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user && user.status === 'ACTIVE') {
      const token = await this.createPasswordResetToken(user.id);
      try {
        await this.email.sendPasswordReset(
          user.email,
          user.displayName,
          this.createFrontendUrl('resetPassword', token),
        );
      } catch {
        this.logger.error('Password reset email delivery failed.');
      }
    }
    return { message: 'If an active account exists for that email, password reset instructions have been sent.' };
  }

  async resetPassword(rawToken: string, newPassword: string) {
    this.validatePasswordBytes(newPassword);
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const now = new Date();
    const token = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!token || token.usedAt || token.expiresAt <= now) {
      throw new BadRequestException('This password reset link is invalid or has expired. Request a new link.');
    }

    const passwordHash = await hash(newPassword, this.config.get<number>('BCRYPT_ROUNDS', 12));
    await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) {
        throw new BadRequestException('This password reset link is invalid or has expired. Request a new link.');
      }
      await tx.user.update({
        where: { id: token.userId },
        data: { passwordHash, tokenVersion: { increment: 1 } },
      });
      await tx.authSession.updateMany({
        where: { userId: token.userId, revokedAt: null },
        data: { revokedAt: now, revokeReason: 'PASSWORD_RESET' },
      });
      await tx.refreshToken.updateMany({
        where: { session: { is: { userId: token.userId } }, revokedAt: null },
        data: { revokedAt: now },
      });
      await tx.passwordResetToken.updateMany({
        where: { userId: token.userId, usedAt: null },
        data: { usedAt: now },
      });
    });

    return { reset: true, message: 'Password updated. Sign in with your new password.' };
  }

  private async createSession(userId: string, userAgent?: string, mfaVerified = false) {
    const { raw, tokenHash } = this.createRawToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const session = await this.prisma.authSession.create({
      data: {
        userId,
        userAgent: userAgent?.slice(0, 500) || null,
        createdAt: now,
        lastUsedAt: now,
        mfaVerifiedAt: mfaVerified ? now : null,
        expiresAt,
        refreshTokens: { create: { tokenHash, expiresAt } },
      },
    });
    return { id: session.id, refreshToken: raw, expiresAt };
  }

  private async revokeSessionById(sessionId: string, reason: string) {
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.authSession.updateMany({
        where: { id: sessionId, revokedAt: null },
        data: { revokedAt: now, revokeReason: reason },
      });
      await tx.refreshToken.updateMany({
        where: { sessionId, revokedAt: null },
        data: { revokedAt: now },
      });
    });
  }

  async refresh(rawToken: string | undefined, userAgent?: string) {
    if (!rawToken) throw new UnauthorizedException('Your session has expired. Sign in again.');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { session: { include: { user: true } } },
    });
    if (!existing) throw new UnauthorizedException('Your session has expired. Sign in again.');

    const session = existing.session;
    const user = session.user;
    if (existing.usedAt) {
      await this.revokeSessionById(session.id, 'REFRESH_TOKEN_REUSE');
      throw new UnauthorizedException('Session security check failed. Sign in again.');
    }
    const now = new Date();
    if (existing.revokedAt || session.revokedAt || session.expiresAt <= now || existing.expiresAt <= now ||
      user.status !== 'ACTIVE' || !user.emailVerifiedAt) {
      throw new UnauthorizedException('Your session has expired. Sign in again.');
    }

    const next = this.createRawToken();
    const rotation = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.refreshToken.updateMany({
        where: { id: existing.id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count !== 1) {
        await tx.authSession.updateMany({
          where: { id: session.id, revokedAt: null },
          data: { revokedAt: now, revokeReason: 'REFRESH_TOKEN_REUSE' },
        });
        await tx.refreshToken.updateMany({
          where: { sessionId: session.id, revokedAt: null },
          data: { revokedAt: now },
        });
        return { reuseDetected: true };
      }
      await tx.refreshToken.create({
        data: { sessionId: session.id, tokenHash: next.tokenHash, expiresAt: session.expiresAt },
      });
      await tx.authSession.update({
        where: { id: session.id },
        data: { lastUsedAt: now, userAgent: userAgent?.slice(0, 500) || session.userAgent },
      });
      return { reuseDetected: false };
    });
    if (rotation.reuseDetected) {
      throw new UnauthorizedException('Session security check failed. Sign in again.');
    }

    return {
      user: publicUser(user),
      ...(await this.issueToken(user, session.id)),
      refreshToken: next.raw,
      refreshExpiresAt: session.expiresAt,
    };
  }

  async logout(rawToken?: string) {
    if (rawToken) {
      const tokenHash = createHash('sha256').update(rawToken).digest('hex');
      const token = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
      if (token) await this.revokeSessionById(token.sessionId, 'USER_LOGOUT');
    }
    return { loggedOut: true };
  }

  async logoutAll(userId: string) {
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.authSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now, revokeReason: 'USER_LOGOUT_ALL' },
      });
      await tx.refreshToken.updateMany({
        where: { session: { is: { userId } }, revokedAt: null },
        data: { revokedAt: now },
      });
    });
    return { loggedOut: true, allSessionsRevoked: true };
  }

  async listSessions(userId: string, currentSessionId: string) {
    const sessions = await this.prisma.authSession.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { lastUsedAt: 'desc' },
      select: { id: true, userAgent: true, createdAt: true, lastUsedAt: true, expiresAt: true },
    });
    return {
      sessions: sessions.map((session) => ({
        ...session,
        isCurrent: session.id === currentSessionId,
        device: session.userAgent || 'Unknown device',
      })),
    };
  }

  async revokeSession(userId: string, sessionId: string) {
    const now = new Date();
    const result = await this.prisma.$transaction(async (tx) => {
      const revoked = await tx.authSession.updateMany({
        where: { id: sessionId, userId, revokedAt: null },
        data: { revokedAt: now, revokeReason: 'USER_REVOKED' },
      });
      if (revoked.count > 0) {
        await tx.refreshToken.updateMany({
          where: { sessionId, revokedAt: null },
          data: { revokedAt: now },
        });
      }
      return revoked.count > 0;
    });
    return { revoked: result };
  }

  private async issueToken(user: User, sessionId: string) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion,
      sid: sessionId,
    });
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.config.get<string>('JWT_ACCESS_TTL', '15m'),
    };
  }
}
