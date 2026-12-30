import { Module } from '@nestjs/common';
import { AdminMissionsController } from './admin-missions.controller';
import { AdminAuditController } from './admin-audit.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminConfigController } from './admin-config.controller';
import { PublicConfigController } from './public-config.controller';
import { AdminMissionsService } from './admin-missions.service';
import { AdminUsersService } from './admin-users.service';
import { AdminConfigService } from './admin-config.service';
import { AdminRewardCasesController, AdminRewardReversalsController, AdminRewardExpiryController } from './admin-reward-risk.controller';
import { AdminRewardRiskService } from './admin-reward-risk.service';
import { RolesGuard } from '../auth/roles.guard';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';

@Module({
  controllers: [AdminMissionsController, AdminAuditController, AdminUsersController, AdminConfigController, PublicConfigController, AdminRewardCasesController, AdminRewardReversalsController, AdminRewardExpiryController],
  providers: [AdminMissionsService, AdminUsersService, AdminConfigService, AdminRewardRiskService, RolesGuard, MfaStepUpGuard],
})
export class AdminModule {}
