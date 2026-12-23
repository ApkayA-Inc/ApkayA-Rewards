import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { PlacePaperOrderDto } from './dto/place-order.dto';
import { PaperTradingService } from './paper-trading.service';

@Controller('paper-trading')
@UseGuards(AuthGuard('jwt'))
export class PaperTradingController {
  constructor(private readonly paperTrading: PaperTradingService) {}

  @Get('market')
  getMarket() {
    return this.paperTrading.getMarket();
  }

  @Get('me')
  getPortfolio(@CurrentUser() user: AuthenticatedUser) {
    return this.paperTrading.getPortfolio(user.userId);
  }

  @Post('orders')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  placeOrder(@CurrentUser() user: AuthenticatedUser, @Body() dto: PlacePaperOrderDto) {
    return this.paperTrading.placeOrder(user.userId, dto);
  }
}
