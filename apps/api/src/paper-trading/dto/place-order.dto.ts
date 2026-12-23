import { IsEnum, IsString, Length, Matches } from 'class-validator';
import { PaperOrderSide } from '@prisma/client';

export class PlacePaperOrderDto {
  @IsString() @Length(8, 128) @Matches(/^[A-Za-z0-9._:-]+$/)
  idempotencyKey!: string;

  @IsString() @Length(1, 80)
  instrumentId!: string;

  @IsEnum(PaperOrderSide)
  side!: PaperOrderSide;

  @IsString() @Length(1, 32) @Matches(/^(?:0|[1-9][0-9]*)(?:\.[0-9]{1,8})?$/)
  quantity!: string;
}
