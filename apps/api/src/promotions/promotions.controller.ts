import {
  Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';
import { Throttle } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PromotionsService } from './promotions.service';
import { CreatePromotionCampaignDto } from './dto/create-promotion-campaign.dto';
import { UpdatePromotionCampaignDto } from './dto/update-promotion-campaign.dto';
import { PromotionReviewDto } from './dto/promotion-review.dto';

@Controller('creator/promotions')
@UseGuards(AuthGuard('jwt'))
export class CreatorPromotionsController {
  constructor(private readonly promotions: PromotionsService) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  create(@CurrentUser() actor: AuthenticatedUser, @Body() dto: CreatePromotionCampaignDto) {
    return this.promotions.create(actor, dto);
  }

  @Get()
  listMine(@CurrentUser() actor: AuthenticatedUser) {
    return this.promotions.listMine(actor);
  }

  @Get(':campaignId')
  getMine(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string) {
    return this.promotions.getMine(actor, id);
  }

  @Patch(':campaignId')
  updateMine(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string, @Body() dto: UpdatePromotionCampaignDto) {
    return this.promotions.updateMine(actor, id, dto);
  }

  @Post(':campaignId/submit')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  submit(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string) {
    return this.promotions.submit(actor, id);
  }
}

@Controller('admin/promotions')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminPromotionsController {
  constructor(private readonly promotions: PromotionsService) {}

  @Get()
  list(@Query('limit', new DefaultValuePipe(25), ParseIntPipe) limit: number, @Query('cursor') cursor?: string) {
    return this.promotions.listForReview(limit, cursor);
  }

  @UseGuards(MfaStepUpGuard)
  @Post(':campaignId/approve')
  approve(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string, @Body() dto: PromotionReviewDto) {
    return this.promotions.review(actor, id, 'approve', dto);
  }

  @UseGuards(MfaStepUpGuard)
  @Post(':campaignId/reject')
  reject(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string, @Body() dto: PromotionReviewDto) {
    return this.promotions.review(actor, id, 'reject', dto);
  }

  @UseGuards(MfaStepUpGuard)
  @Post(':campaignId/pause')
  pause(@CurrentUser() actor: AuthenticatedUser, @Param('campaignId') id: string, @Body() dto: PromotionReviewDto) {
    return this.promotions.review(actor, id, 'pause', dto);
  }
}
