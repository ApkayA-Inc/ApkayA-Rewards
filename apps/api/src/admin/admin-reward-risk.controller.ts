import {
  Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MfaStepUpGuard } from '../auth/mfa-step-up.guard';
import { UserRole, RewardFraudCaseStatus, RewardReversalRequestStatus } from '@prisma/client';
import { Throttle } from '@nestjs/throttler';
import { AuthenticatedUser, CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminRewardRiskService } from './admin-reward-risk.service';
import { CreateRewardFraudCaseDto } from './dto/create-reward-fraud-case.dto';
import { UpdateRewardFraudCaseDto } from './dto/update-reward-fraud-case.dto';
import { CreateRewardReversalRequestDto } from './dto/create-reward-reversal-request.dto';
import { RewardReversalDecisionDto } from './dto/reward-reversal-decision.dto';
import { ProcessRewardExpiryDto } from './dto/process-reward-expiry.dto';

@Controller('admin/reward-cases')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminRewardCasesController {
  constructor(private readonly risk: AdminRewardRiskService) {}

  @Get()
  list(
    @Query('limit', new DefaultValuePipe(25), ParseIntPipe) limit: number,
    @Query('cursor') cursor?: string,
    @Query('status') status?: RewardFraudCaseStatus,
  ) {
    return this.risk.listCases(limit, cursor, status);
  }

  @Post()
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  create(@CurrentUser() actor: AuthenticatedUser, @Body() dto: CreateRewardFraudCaseDto) {
    return this.risk.createCase(actor, dto);
  }

  @Get(':caseId')
  get(@Param('caseId') caseId: string) {
    return this.risk.getCase(caseId);
  }

  @Patch(':caseId')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  update(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('caseId') caseId: string,
    @Body() dto: UpdateRewardFraudCaseDto,
  ) {
    return this.risk.updateCase(actor, caseId, dto);
  }
}

@Controller('admin/reward-reversals')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminRewardReversalsController {
  constructor(private readonly risk: AdminRewardRiskService) {}

  @Get()
  list(
    @Query('limit', new DefaultValuePipe(25), ParseIntPipe) limit: number,
    @Query('cursor') cursor?: string,
    @Query('status') status?: RewardReversalRequestStatus,
  ) {
    return this.risk.listReversalRequests(limit, cursor, status);
  }

  @Post()
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  request(@CurrentUser() actor: AuthenticatedUser, @Body() dto: CreateRewardReversalRequestDto) {
    return this.risk.createReversalRequest(actor, dto);
  }

  @Post(':requestId/approve')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  approve(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('requestId') requestId: string,
    @Body() dto: RewardReversalDecisionDto,
  ) {
    return this.risk.approveReversal(actor, requestId, dto);
  }

  @Post(':requestId/reject')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  reject(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('requestId') requestId: string,
    @Body() dto: RewardReversalDecisionDto,
  ) {
    return this.risk.rejectReversal(actor, requestId, dto);
  }
}

@Controller('admin/reward-expiry')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class AdminRewardExpiryController {
  constructor(private readonly risk: AdminRewardRiskService) {}

  @Post('process')
  @UseGuards(MfaStepUpGuard)
  @Throttle({ default: { limit: 2, ttl: 60_000 } })
  process(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: ProcessRewardExpiryDto,
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit: number,
    @Query('cursor') cursor?: string,
  ) {
    return this.risk.processExpiredRewards(actor, dto.reason, limit, cursor);
  }
}
