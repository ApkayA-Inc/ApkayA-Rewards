import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, User, UserRole, UserStatus } from '@prisma/client';
import { AuthenticatedUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';

const userSnapshot = (user: Pick<User, 'id' | 'email' | 'displayName' | 'role' | 'status' | 'emailVerifiedAt' | 'createdAt' | 'lastLoginAt'>) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  status: user.status,
  emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
  createdAt: user.createdAt.toISOString(),
  lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
});

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminUserQueryDto) {
    const limit = Math.min(Math.max(query.limit ?? 25, 1), 100);
    const search = query.search?.trim();
    const where: Prisma.UserWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.role ? { role: query.role } : {}),
      ...(search ? {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { displayName: { contains: search, mode: 'insensitive' } },
          { id: { contains: search } },
        ],
      } : {}),
    };

    if (query.cursor) {
      const cursorExists = await this.prisma.user.findUnique({ where: { id: query.cursor }, select: { id: true } });
      if (!cursorExists) throw new BadRequestException('The user-list cursor is invalid or expired.');
    }

    const rows = await this.prisma.user.findMany({
      where,
      take: limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        lastLoginAt: true,
        _count: { select: { authSessions: true } },
      },
    });
    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit).map(({ _count, ...user }) => ({
      ...userSnapshot(user as User),
      sessionCount: _count.authSessions,
    }));
    return { items, nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null };
  }

  async detail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        lastLoginAt: true,
        _count: { select: { authSessions: true } },
        authSessions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: { id: true, userAgent: true, createdAt: true, lastUsedAt: true, expiresAt: true, revokedAt: true, revokeReason: true },
        },
      },
    });
    if (!user) throw new NotFoundException('User account not found.');
    return {
      ...userSnapshot(user),
      sessionCount: user._count.authSessions,
      recentSessions: user.authSessions,
    };
  }

  suspend(actor: AuthenticatedUser, userId: string, reason: string) {
    return this.changeStatus(actor, userId, UserStatus.SUSPENDED, 'USER_SUSPENDED', reason);
  }

  reactivate(actor: AuthenticatedUser, userId: string, reason: string) {
    return this.changeStatus(actor, userId, UserStatus.ACTIVE, 'USER_REACTIVATED', reason);
  }

  async close(actor: AuthenticatedUser, userId: string, reason: string) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super administrator can close an account.');
    }
    return this.changeStatus(actor, userId, UserStatus.CLOSED, 'USER_CLOSED', reason);
  }

  async changeRole(actor: AuthenticatedUser, userId: string, role: UserRole, reason: string) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super administrator can change account roles.');
    }
    if (role === UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Super administrator privileges cannot be granted through the user-management API.');
    }
    return this.prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({ where: { id: userId } });
      if (!target) throw new NotFoundException('User account not found.');
      this.assertTargetCanBeManaged(actor, target);
      if (target.status === UserStatus.CLOSED) throw new BadRequestException('Closed accounts cannot be modified.');
      if (target.role === role) throw new BadRequestException('The account already has this role.');

      const changed = await tx.user.updateMany({
        where: { id: userId, role: target.role, status: target.status, tokenVersion: target.tokenVersion },
        data: { role, tokenVersion: { increment: 1 } },
      });
      if (changed.count !== 1) throw new ConflictException('The account changed while this action was being processed. Refresh the user record and try again.');
      const updated = await tx.user.findUnique({ where: { id: userId } });
      if (!updated) throw new NotFoundException('User account not found.');
      await this.revokeSessions(tx, userId, 'Account role changed');
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'USER_ROLE_CHANGED',
          entityType: 'USER',
          entityId: userId,
          reason,
          before: userSnapshot(target) as Prisma.InputJsonValue,
          after: userSnapshot(updated) as Prisma.InputJsonValue,
        },
      });
      return userSnapshot(updated);
    });
  }

  private async changeStatus(actor: AuthenticatedUser, userId: string, status: UserStatus, action: string, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const target = await tx.user.findUnique({ where: { id: userId } });
      if (!target) throw new NotFoundException('User account not found.');
      this.assertTargetCanBeManaged(actor, target);
      if (target.status === UserStatus.CLOSED) throw new BadRequestException('Closed accounts are permanently closed and cannot be reactivated.');
      if (status === UserStatus.SUSPENDED && target.status !== UserStatus.ACTIVE) {
        throw new BadRequestException('Only active accounts can be suspended.');
      }
      if (status === UserStatus.ACTIVE && target.status !== UserStatus.SUSPENDED) {
        throw new BadRequestException('Only suspended accounts can be reactivated.');
      }

      const changed = await tx.user.updateMany({
        where: { id: userId, role: target.role, status: target.status, tokenVersion: target.tokenVersion },
        data: { status, tokenVersion: { increment: 1 } },
      });
      if (changed.count !== 1) throw new ConflictException('The account changed while this action was being processed. Refresh the user record and try again.');
      const updated = await tx.user.findUnique({ where: { id: userId } });
      if (!updated) throw new NotFoundException('User account not found.');
      await this.revokeSessions(tx, userId, status === UserStatus.SUSPENDED ? 'Account suspended' : status === UserStatus.CLOSED ? 'Account closed' : 'Account reactivated');
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action,
          entityType: 'USER',
          entityId: userId,
          reason,
          before: userSnapshot(target) as Prisma.InputJsonValue,
          after: userSnapshot(updated) as Prisma.InputJsonValue,
        },
      });
      return userSnapshot(updated);
    });
  }

  private assertTargetCanBeManaged(actor: AuthenticatedUser, target: User) {
    if (actor.userId === target.id) throw new ForbiddenException('Administrators cannot change their own account through user management.');
    if (target.role === UserRole.SUPER_ADMIN) throw new ForbiddenException('Super administrator accounts are protected from user-management actions.');
    if (actor.role === UserRole.ADMIN && target.role !== UserRole.USER && target.role !== UserRole.SUPPORT) {
      throw new ForbiddenException('Administrators may manage only user and support accounts.');
    }
  }

  private async revokeSessions(tx: Prisma.TransactionClient, userId: string, reason: string) {
    const sessions = await tx.authSession.findMany({
      where: { userId, revokedAt: null },
      select: { id: true },
    });
    if (!sessions.length) return;
    const ids = sessions.map((session) => session.id);
    const now = new Date();
    await tx.authSession.updateMany({
      where: { id: { in: ids }, revokedAt: null },
      data: { revokedAt: now, revokeReason: reason },
    });
    await tx.refreshToken.updateMany({
      where: { sessionId: { in: ids }, revokedAt: null },
      data: { revokedAt: now },
    });
  }
}
