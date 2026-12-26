import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string; role: string; tokenVersion: number; sid: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        tokenVersion: true,
      },
    });
    if (!user || user.status !== 'ACTIVE' || !user.emailVerifiedAt) {
      throw new UnauthorizedException();
    }
    if (payload.tokenVersion !== user.tokenVersion) {
      throw new UnauthorizedException('Your session is no longer valid. Sign in again.');
    }
    if (!payload.sid) throw new UnauthorizedException('This access token is not bound to a valid session.');
    const session = await this.prisma.authSession.findFirst({
      where: {
        id: payload.sid,
        userId: user.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: { id: true },
    });
    if (!session) throw new UnauthorizedException('Your session is no longer valid. Sign in again.');
    return { userId: user.id, email: user.email, role: user.role, sessionId: session.id };
  }
}
