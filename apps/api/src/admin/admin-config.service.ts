import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PlatformConfigStatus, Prisma, UserRole } from '@prisma/client';
import { AuthenticatedUser } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AdminConfigDraftDto } from './dto/admin-config-draft.dto';
import { AdminConfigDecisionDto } from './dto/admin-config-decision.dto';
import { DEFAULT_PLATFORM_CONFIG, platformConfigSchema, toPublicPlatformConfig } from './admin-config.schema';

@Injectable()
export class AdminConfigService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminState() {
    const [published, versions] = await Promise.all([
      this.prisma.platformConfigVersion.findFirst({
        where: { status: PlatformConfigStatus.PUBLISHED },
        orderBy: { version: 'desc' },
      }),
      this.prisma.platformConfigVersion.findMany({
        orderBy: { version: 'desc' },
        take: 30,
        include: {
          createdBy: { select: { id: true, displayName: true, email: true } },
          approvedBy: { select: { id: true, displayName: true, email: true } },
          publishedBy: { select: { id: true, displayName: true, email: true } },
        },
      }),
    ]);

    return {
      published: {
        version: published?.version ?? 0,
        publishedAt: published?.publishedAt ?? null,
        config: published ? platformConfigSchema.parse(published.config) : DEFAULT_PLATFORM_CONFIG,
      },
      versions: versions.map((item) => ({
        id: item.id,
        version: item.version,
        baseVersion: item.baseVersion,
        status: item.status,
        reason: item.reason,
        approvalReason: item.approvalReason,
        rejectionReason: item.rejectionReason,
        createdAt: item.createdAt,
        approvedAt: item.approvedAt,
        publishedAt: item.publishedAt,
        createdBy: item.createdBy,
        approvedBy: item.approvedBy,
        publishedBy: item.publishedBy,
        config: [PlatformConfigStatus.DRAFT, PlatformConfigStatus.APPROVED].includes(item.status) ? platformConfigSchema.parse(item.config) : undefined,
      })),
    };
  }

  async getPublicState() {
    const published = await this.prisma.platformConfigVersion.findFirst({
      where: { status: PlatformConfigStatus.PUBLISHED },
      orderBy: { version: 'desc' },
      select: { version: true, publishedAt: true, config: true },
    });
    const config = published ? platformConfigSchema.parse(published.config) : DEFAULT_PLATFORM_CONFIG;
    return {
      version: published?.version ?? 0,
      publishedAt: published?.publishedAt ?? null,
      config: toPublicPlatformConfig(config),
    };
  }

  async createDraft(actor: AuthenticatedUser, dto: AdminConfigDraftDto) {
    const parsed = platformConfigSchema.safeParse(dto.config);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Platform configuration failed schema and policy validation.',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
      const published = await tx.platformConfigVersion.findFirst({
        where: { status: PlatformConfigStatus.PUBLISHED },
        orderBy: { version: 'desc' },
        select: { version: true },
      });
      const currentVersion = published?.version ?? 0;
      if (dto.baseVersion !== currentVersion) {
        throw new ConflictException('The published configuration changed. Reload the configuration before creating a new draft.');
      }

      const aggregate = await tx.platformConfigVersion.aggregate({ _max: { version: true } });
      const nextVersion = (aggregate._max.version ?? 0) + 1;
      const draft = await tx.platformConfigVersion.create({
        data: {
          version: nextVersion,
          baseVersion: currentVersion,
          status: PlatformConfigStatus.DRAFT,
          config: parsed.data as Prisma.InputJsonValue,
          reason: dto.reason.trim(),
          createdById: actor.userId,
        },
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'PLATFORM_CONFIG_DRAFT_CREATED',
          entityType: 'PLATFORM_CONFIG',
          entityId: draft.id,
          reason: dto.reason.trim(),
          before: { publishedVersion: currentVersion } as Prisma.InputJsonValue,
          after: { version: draft.version, status: draft.status } as Prisma.InputJsonValue,
        },
      });
      return { id: draft.id, version: draft.version, baseVersion: draft.baseVersion, status: draft.status, createdAt: draft.createdAt };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2002', 'P2034'].includes(error.code)) {
        throw new ConflictException('Another administrator created a configuration version at the same time. Reload and retry.');
      }
      throw error;
    }
  }

  async approve(actor: AuthenticatedUser, version: number, dto: AdminConfigDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const draft = await tx.platformConfigVersion.findUnique({ where: { version } });
      if (!draft) throw new NotFoundException('Configuration version not found.');
      if (draft.status !== PlatformConfigStatus.DRAFT) throw new BadRequestException('Only a draft can be approved.');
      if (draft.createdById === actor.userId) throw new ForbiddenException('The person who created a configuration draft cannot approve it.');

      const changed = await tx.platformConfigVersion.updateMany({
        where: { id: draft.id, status: PlatformConfigStatus.DRAFT },
        data: {
          status: PlatformConfigStatus.APPROVED,
          approvedById: actor.userId,
          approvedAt: new Date(),
          approvalReason: dto.reason.trim(),
        },
      });
      if (changed.count !== 1) throw new ConflictException('The configuration draft changed while approval was being processed.');

      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'PLATFORM_CONFIG_APPROVED',
          entityType: 'PLATFORM_CONFIG',
          entityId: draft.id,
          reason: dto.reason.trim(),
          before: { version, status: draft.status } as Prisma.InputJsonValue,
          after: { version, status: PlatformConfigStatus.APPROVED } as Prisma.InputJsonValue,
        },
      });
      return { version, status: PlatformConfigStatus.APPROVED };
    });
  }

  async publish(actor: AuthenticatedUser, version: number, dto: AdminConfigDecisionDto) {
    this.assertSuperAdmin(actor);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const draft = await tx.platformConfigVersion.findUnique({ where: { version } });
        if (!draft) throw new NotFoundException('Configuration version not found.');
        if (draft.status !== PlatformConfigStatus.APPROVED) throw new BadRequestException('Only an independently approved configuration can be published.');
        if (draft.createdById === actor.userId) throw new ForbiddenException('The draft creator cannot publish their own configuration.');
        if (draft.approvedById !== actor.userId) {
          throw new ForbiddenException('The publishing super administrator must be the recorded independent approver.');
        }

        const current = await tx.platformConfigVersion.findFirst({
          where: { status: PlatformConfigStatus.PUBLISHED },
          orderBy: { version: 'desc' },
          select: { id: true, version: true },
        });
        if ((current?.version ?? 0) !== (draft.baseVersion ?? 0)) {
          throw new ConflictException('This draft is based on an outdated published configuration. Create a new draft from the latest version.');
        }

        if (current) {
          await tx.platformConfigVersion.updateMany({
            where: { id: current.id, status: PlatformConfigStatus.PUBLISHED },
            data: { status: PlatformConfigStatus.SUPERSEDED, supersededAt: new Date() },
          });
        }

        const published = await tx.platformConfigVersion.updateMany({
          where: { id: draft.id, status: PlatformConfigStatus.APPROVED },
          data: {
            status: PlatformConfigStatus.PUBLISHED,
            publishedById: actor.userId,
            publishedAt: new Date(),
          },
        });
        if (published.count !== 1) throw new ConflictException('The approved configuration changed while publication was being processed.');

        await tx.adminAuditLog.create({
          data: {
            actorUserId: actor.userId,
            action: 'PLATFORM_CONFIG_PUBLISHED',
            entityType: 'PLATFORM_CONFIG',
            entityId: draft.id,
            reason: dto.reason.trim(),
            before: { publishedVersion: current?.version ?? 0 } as Prisma.InputJsonValue,
            after: { version: draft.version, status: PlatformConfigStatus.PUBLISHED } as Prisma.InputJsonValue,
          },
        });
        return { version: draft.version, status: PlatformConfigStatus.PUBLISHED, publishedAt: new Date() };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Another administrator published a configuration concurrently. Reload and retry from the latest version.');
      }
      throw error;
    }
  }

  async reject(actor: AuthenticatedUser, version: number, dto: AdminConfigDecisionDto) {
    this.assertSuperAdmin(actor);
    return this.prisma.$transaction(async (tx) => {
      const draft = await tx.platformConfigVersion.findUnique({ where: { version } });
      if (!draft) throw new NotFoundException('Configuration version not found.');
      if (draft.status !== PlatformConfigStatus.DRAFT) throw new BadRequestException('Only a draft can be rejected.');
      if (draft.createdById === actor.userId) throw new ForbiddenException('The draft creator cannot reject their own draft.');

      const changed = await tx.platformConfigVersion.updateMany({
        where: { id: draft.id, status: PlatformConfigStatus.DRAFT },
        data: { status: PlatformConfigStatus.REJECTED, rejectionReason: dto.reason.trim() },
      });
      if (changed.count !== 1) throw new ConflictException('The configuration draft changed while rejection was being processed.');

      await tx.adminAuditLog.create({
        data: {
          actorUserId: actor.userId,
          action: 'PLATFORM_CONFIG_REJECTED',
          entityType: 'PLATFORM_CONFIG',
          entityId: draft.id,
          reason: dto.reason.trim(),
          before: { version, status: draft.status } as Prisma.InputJsonValue,
          after: { version, status: PlatformConfigStatus.REJECTED } as Prisma.InputJsonValue,
        },
      });
      return { version, status: PlatformConfigStatus.REJECTED };
    });
  }

  private assertSuperAdmin(actor: AuthenticatedUser) {
    if (actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Only a super administrator can approve, publish or reject platform configuration.');
    }
  }
}
