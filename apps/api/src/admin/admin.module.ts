import { Module } from '@nestjs/common';
import { AdminMissionsController } from './admin-missions.controller';
import { AdminAuditController } from './admin-audit.controller';
import { AdminUsersController } from './admin-users.controller';
import { AdminMissionsService } from './admin-missions.service';
import { AdminUsersService } from './admin-users.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  controllers: [AdminMissionsController, AdminAuditController, AdminUsersController],
  providers: [AdminMissionsService, AdminUsersService, RolesGuard],
})
export class AdminModule {}
