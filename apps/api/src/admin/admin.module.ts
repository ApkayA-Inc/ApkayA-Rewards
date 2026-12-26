import { Module } from '@nestjs/common';
import { AdminMissionsController } from './admin-missions.controller';
import { AdminAuditController } from './admin-audit.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminConfigController } from './admin-config.controller';
import { PublicConfigController } from './public-config.controller';
import { AdminMissionsService } from './admin-missions.service';
import { AdminUsersService } from './admin-users.service';
import { AdminConfigService } from './admin-config.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  controllers: [AdminMissionsController, AdminAuditController, AdminUsersController, AdminConfigController, PublicConfigController],
  providers: [AdminMissionsService, AdminUsersService, AdminConfigService, RolesGuard],
})
export class AdminModule {}
