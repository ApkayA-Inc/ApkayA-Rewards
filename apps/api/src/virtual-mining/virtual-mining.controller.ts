import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { VirtualMiningService } from './virtual-mining.service';

@Controller('virtual-mining')
@UseGuards(AuthGuard('jwt'))
export class VirtualMiningController {
  constructor(private readonly mining: VirtualMiningService) {}

  @Get('me')
  getMine(@CurrentUser() user: AuthenticatedUser) {
    return this.mining.getMine(user.userId);
  }

  @Post('start')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  start(@CurrentUser() user: AuthenticatedUser) {
    return this.mining.start(user.userId);
  }

  @Post('stop')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  stop(@CurrentUser() user: AuthenticatedUser) {
    return this.mining.stop(user.userId);
  }
}
