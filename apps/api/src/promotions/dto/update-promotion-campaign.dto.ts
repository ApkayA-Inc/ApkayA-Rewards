import { ArrayMaxSize, IsArray, IsBoolean, IsISO8601, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class UpdatePromotionCampaignDto {
  @IsOptional() @IsString() @Length(3, 120)
  title?: string;

  @IsOptional() @IsString() @Length(10, 1000)
  description?: string;

  @IsOptional() @IsString() @Length(8, 500)
  destinationUrl?: string;

  @IsOptional() @IsString() @Length(2, 100)
  channelName?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsString({ each: true })
  @Matches(/^[A-Z]{2}$/, { each: true })
  targetCountries?: string[];

  @IsOptional() @IsString() @MaxLength(35)
  language?: string;

  @IsOptional() @IsISO8601()
  startsAt?: string | null;

  @IsOptional() @IsISO8601()
  endsAt?: string | null;

  @IsOptional() @IsBoolean()
  creatorRightsConfirmed?: boolean;

  @IsOptional() @IsBoolean()
  acceptsPromotionPolicy?: boolean;
}
