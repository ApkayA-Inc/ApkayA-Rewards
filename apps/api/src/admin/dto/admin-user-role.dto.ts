import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';

export class AdminUserRoleDto {
  @IsEnum(UserRole)
  role!: UserRole;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}
