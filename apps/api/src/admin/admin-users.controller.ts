import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';
import { UserRole } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminUserActionDto } from './dto/admin-user-action.dto';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { AdminUserRoleDto } from './dto/admin-user-role.dto';
import { AdminUsersService } from './admin-users.service';

@Controller('admin/users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  list(@Query() query: AdminUserQueryDto) {
    return this.users.list(query);
  }

  @Get(':userId')
  detail(@Param('userId') userId: string) {
    return this.users.detail(userId);
  }

  @Post(':userId/suspend')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  suspend(@CurrentUser() actor: AuthenticatedUser, @Param('userId') userId: string, @Body() dto: AdminUserActionDto) {
    return this.users.suspend(actor, userId, dto.reason);
  }

  @Post(':userId/reactivate')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  reactivate(@CurrentUser() actor: AuthenticatedUser, @Param('userId') userId: string, @Body() dto: AdminUserActionDto) {
    return this.users.reactivate(actor, userId, dto.reason);
  }

  @Post(':userId/close')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  close(@CurrentUser() actor: AuthenticatedUser, @Param('userId') userId: string, @Body() dto: AdminUserActionDto) {
    return this.users.close(actor, userId, dto.reason);
  }

  @Patch(':userId/role')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  changeRole(@CurrentUser() actor: AuthenticatedUser, @Param('userId') userId: string, @Body() dto: AdminUserRoleDto) {
    return this.users.changeRole(actor, userId, dto.role, dto.reason);
  }
}
