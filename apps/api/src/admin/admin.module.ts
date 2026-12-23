import { Module } from '@nestjs/common';
import { AdminMissionsController } from './admin-missions.controller';
import { AdminMissionsService } from './admin-missions.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  controllers: [AdminMissionsController],
  providers: [AdminMissionsService, RolesGuard],
})
export class AdminModule {}
