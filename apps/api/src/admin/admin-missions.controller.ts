import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { AdminMissionsService } from './admin-missions.service';

@Controller('admin/missions')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminMissionsController {
  constructor(private readonly missions: AdminMissionsService) {}

  @Get()
  list() {
    return this.missions.list();
  }

  @Post()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateMissionDto) {
    return this.missions.create(user.userId, dto);
  }

  @Patch(':missionId')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('missionId') missionId: string,
    @Body() dto: UpdateMissionDto,
  ) {
    return this.missions.update(user.userId, missionId, dto);
  }
}
