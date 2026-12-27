import { IsArray, IsEnum, IsObject, IsOptional, IsString, Length, MaxLength, ArrayMaxSize } from 'class-validator';
import { RewardFraudCaseCategory, RewardFraudCaseSeverity } from '@prisma/client';

export class CreateRewardFraudCaseDto {
  @IsString() @Length(1, 128)
  userId!: string;

  @IsEnum(RewardFraudCaseSeverity)
  severity!: RewardFraudCaseSeverity;

  @IsEnum(RewardFraudCaseCategory)
  category!: RewardFraudCaseCategory;

  @IsString() @Length(5, 500)
  summary!: string;

  @IsOptional() @IsObject()
  evidence?: Record<string, unknown>;

  @IsOptional() @IsArray() @ArrayMaxSize(50) 
  @IsString({ each: true })
  ledgerEntryIds?: string[];

  @IsString() @Length(5, 500)
  reason!: string;
}
