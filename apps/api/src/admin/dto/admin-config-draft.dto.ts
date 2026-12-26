import { IsInt, IsObject, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class AdminConfigDraftDto {
  @IsObject()
  config!: Record<string, unknown>;

  @IsInt()
  @Min(0)
  @Max(2_147_483_647)
  baseVersion!: number;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}
