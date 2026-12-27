import { IsString, Length } from 'class-validator';

export class RewardReversalDecisionDto {
  @IsString() @Length(5, 500)
  reason!: string;
}
