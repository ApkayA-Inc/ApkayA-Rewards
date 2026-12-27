import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MissionCadence, MissionTrigger } from '@prisma/client';
import { IsPositivePostgresBigInt } from '../../common/validators/is-positive-postgres-bigint.validator';

export class CreateMissionDto {
  @IsString() @Length(2, 80) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsString() @Length(2, 120)
  title!: string;

  @IsOptional() @IsString() @MaxLength(500)
  description?: string;

  @IsEnum(MissionCadence)
  cadence!: MissionCadence;

  @IsEnum(MissionTrigger)
  trigger!: MissionTrigger;

  @IsInt() @Min(1) @Max(100000)
  targetCount!: number;

  @IsString() @IsPositivePostgresBigInt()
  rewardAmount!: string;

  @IsString() @IsPositivePostgresBigInt()
  budgetPoints!: string;

  @IsOptional() @IsDateString()
  startsAt?: string;

  @IsOptional() @IsDateString()
  endsAt?: string;

  @IsOptional() @IsDateString()
  rewardExpiresAt?: string;

  @IsString() @Length(5, 500)
  reason!: string;
}
