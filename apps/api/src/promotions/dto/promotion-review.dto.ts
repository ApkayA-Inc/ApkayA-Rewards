import { IsString, Length } from 'class-validator';

export class PromotionReviewDto {
  @IsString() @Length(5, 1000)
  reason!: string;
}
