import { IsString, Length } from 'class-validator';

export class AdminMissionDecisionDto {
  @IsString() @Length(5, 500)
  reason!: string;
}
