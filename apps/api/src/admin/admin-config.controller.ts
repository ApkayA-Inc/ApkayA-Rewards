import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';
import { UserRole } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminConfigDecisionDto } from './dto/admin-config-decision.dto';
import { AdminConfigDraftDto } from './dto/admin-config-draft.dto';
import { AdminConfigService } from './admin-config.service';

@Controller('admin/config')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminConfigController {
  constructor(private readonly config: AdminConfigService) {}

  @Get()
  getState() {
    return this.config.getAdminState();
  }

  @Post('drafts')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  createDraft(@CurrentUser() actor: AuthenticatedUser, @Body() dto: AdminConfigDraftDto) {
    return this.config.createDraft(actor, dto);
  }

  @Post(':version/approve')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  approve(@CurrentUser() actor: AuthenticatedUser, @Param('version', ParseIntPipe) version: number, @Body() dto: AdminConfigDecisionDto) {
    return this.config.approve(actor, version, dto);
  }

  @Post(':version/publish')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  publish(@CurrentUser() actor: AuthenticatedUser, @Param('version', ParseIntPipe) version: number, @Body() dto: AdminConfigDecisionDto) {
    return this.config.publish(actor, version, dto);
  }

  @Post(':version/reject')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  reject(@CurrentUser() actor: AuthenticatedUser, @Param('version', ParseIntPipe) version: number, @Body() dto: AdminConfigDecisionDto) {
    return this.config.reject(actor, version, dto);
  }
}
