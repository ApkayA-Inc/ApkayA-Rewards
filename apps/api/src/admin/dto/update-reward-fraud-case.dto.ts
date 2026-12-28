import { IsEnum, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { RewardFraudCaseSeverity, RewardFraudCaseStatus } from '@prisma/client';

export class UpdateRewardFraudCaseDto {
  @IsOptional() @IsEnum(RewardFraudCaseStatus)
  status?: RewardFraudCaseStatus;

  @IsOptional() @IsEnum(RewardFraudCaseSeverity)
  severity?: RewardFraudCaseSeverity;

  @IsOptional() @IsString() @Length(1, 128)
  assignedToUserId?: string | null;

  @IsOptional() @IsString() @MaxLength(2000)
  resolutionNotes?: string;

  @IsString() @Length(5, 500)
  reason!: string;
}
