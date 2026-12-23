import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser, AuthenticatedUser } from '../auth/current-user.decorator';
import { RewardsService } from './rewards.service';

@Controller('rewards')
@UseGuards(AuthGuard('jwt'))
export class RewardsController {
  constructor(private readonly rewards: RewardsService) {}

  @Get('me')
  getMyRewards(@CurrentUser() user: AuthenticatedUser) {
    return this.rewards.getOverview(user.userId);
  }

  @Post('check-in')
  checkIn(@CurrentUser() user: AuthenticatedUser) {
    return this.rewards.checkIn(user.userId);
  }

  @Post('missions/:missionId/claim')
  claimMission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('missionId') missionId: string,
  ) {
    return this.rewards.claimMission(user.userId, missionId);
  }
}
