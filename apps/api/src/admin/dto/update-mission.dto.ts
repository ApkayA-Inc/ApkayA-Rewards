import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MissionCadence, MissionStatus, MissionTrigger } from '@prisma/client';
import { IsPositivePostgresBigInt } from '../../common/validators/is-positive-postgres-bigint.validator';

export class UpdateMissionDto {
  @IsOptional() @IsString() @Length(2, 120)
  title?: string;

  @IsOptional() @IsString() @MaxLength(500)
  description?: string;

  @IsOptional() @IsEnum(MissionStatus)
  status?: MissionStatus;

  @IsOptional() @IsEnum(MissionCadence)
  cadence?: MissionCadence;

  @IsOptional() @IsEnum(MissionTrigger)
  trigger?: MissionTrigger;

  @IsOptional() @IsInt() @Min(1) @Max(100000)
  targetCount?: number;

  @IsOptional() @IsString() @IsPositivePostgresBigInt()
  rewardAmount?: string;

  @IsOptional() @IsString() @IsPositivePostgresBigInt()
  budgetPoints?: string;

  @IsOptional() @IsDateString()
  startsAt?: string;

  @IsOptional() @IsDateString()
  endsAt?: string;

  @IsOptional() @IsDateString()
  rewardExpiresAt?: string | null;

  @IsString() @Length(5, 500)
  reason!: string;
}
