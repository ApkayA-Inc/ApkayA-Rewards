import { IsString, Length } from 'class-validator';

export class VerifyEmailDto {
  @IsString()
  @Length(40, 60)
  token!: string;
}
