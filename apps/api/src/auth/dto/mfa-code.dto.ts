import { IsString, Matches } from 'class-validator';

export class MfaCodeDto {
  @IsString()
  @Matches(/^(?:\d{6}|[A-Fa-f0-9]{10}|[A-Fa-f0-9]{20})$/, { message: 'Enter a six-digit authenticator code or a valid recovery code.' })
  code!: string;
}

export class MfaLoginDto extends MfaCodeDto {
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{40,64}$/)
  challenge!: string;
}
