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
import { MissionCadence, MissionStatus, MissionTrigger } from '@prisma/client';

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

  @IsOptional() @IsString() @Matches(/^[1-9][0-9]{0,29}$/)
  rewardAmount?: string;

  @IsOptional() @IsDateString()
  startsAt?: string;

  @IsOptional() @IsDateString()
  endsAt?: string;

  @IsString() @Length(5, 500)
  reason!: string;
}
