import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
export class RegisterDto {
 @IsEmail() @MaxLength(254) email!:string;
 @IsString() @Length(12,128) password!:string;
 @IsString() @Length(2,60) displayName!:string;
}