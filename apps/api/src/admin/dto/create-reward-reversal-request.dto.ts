import { IsOptional, IsString, Length } from 'class-validator';
import { IsPositivePostgresBigInt } from '../../common/validators/is-positive-postgres-bigint.validator';

export class CreateRewardReversalRequestDto {
  @IsString() @Length(1, 128)
  sourceEntryId!: string;

  @IsOptional() @IsString() @Length(1, 128)
  caseId?: string;

  @IsString() @IsPositivePostgresBigInt()
  amount!: string;

  @IsString() @Length(5, 500)
  reason!: string;

  @IsString() @Length(16, 128)
  idempotencyKey!: string;
}
