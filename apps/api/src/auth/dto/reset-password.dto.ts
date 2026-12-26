import { IsString, Length } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @Length(40, 60)
  token!: string;

  @IsString()
  @Length(12, 128)
  password!: string;
}
