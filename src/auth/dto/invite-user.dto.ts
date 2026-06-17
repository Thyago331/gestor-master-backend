import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { GlobalRole } from "@prisma/client";

export class InviteUserDto {
  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsEnum(GlobalRole)
  globalRole?: GlobalRole;
}
