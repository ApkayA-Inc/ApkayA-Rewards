import { IsString, Length } from 'class-validator';

export class ProcessRewardExpiryDto {
  @IsString() @Length(5, 500)
  reason!: string;
}
