import { ArrayMaxSize, IsArray, IsBoolean, IsISO8601, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreatePromotionCampaignDto {
  @IsString() @Length(3, 120)
  title!: string;

  @IsString() @Length(10, 1000)
  description!: string;

  @IsString() @Length(8, 500)
  destinationUrl!: string;

  @IsString() @Length(2, 100)
  channelName!: string;

  @IsArray() @ArrayMaxSize(20) @IsString({ each: true })
  @Matches(/^[A-Z]{2}$/, { each: true })
  targetCountries!: string[];

  @IsOptional() @IsString() @MaxLength(35)
  language?: string;

  @IsOptional() @IsISO8601()
  startsAt?: string;

  @IsOptional() @IsISO8601()
  endsAt?: string;

  @IsBoolean()
  creatorRightsConfirmed!: boolean;

  @IsBoolean()
  acceptsPromotionPolicy!: boolean;
}
