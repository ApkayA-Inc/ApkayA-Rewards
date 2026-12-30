import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MfaStepUpGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const actor = request.user as { userId?: string; sessionId?: string } | undefined;
    if (!actor?.userId || !actor.sessionId) {
      throw new ForbiddenException('A valid authenticated session is required.');
    }
    const session = await this.prisma.authSession.findFirst({
      where: {
        id: actor.sessionId,
        userId: actor.userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: {
        mfaVerifiedAt: true,
        user: { select: { mfaEnabledAt: true } },
      },
    });
    const cutoff = Date.now() - 5 * 60 * 1000;
    if (!session?.user.mfaEnabledAt || !session.mfaVerifiedAt || session.mfaVerifiedAt.getTime() < cutoff || session.mfaVerifiedAt.getTime() > Date.now()) {
      throw new ForbiddenException('Complete MFA step-up verification within the last five minutes before this sensitive action.');
    }
    return true;
  }
}
