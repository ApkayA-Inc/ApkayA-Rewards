import { Module } from '@nestjs/common';
import { CreatorPromotionsController, AdminPromotionsController } from './promotions.controller';
import { PromotionsService } from './promotions.service';
import { RolesGuard } from '../auth/roles.guard';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';

@Module({
  controllers: [CreatorPromotionsController, AdminPromotionsController],
  providers: [PromotionsService, RolesGuard, MfaStepUpGuard],
})
export class PromotionsModule {}
