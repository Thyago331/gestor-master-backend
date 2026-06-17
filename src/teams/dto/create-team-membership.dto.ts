import { IsEnum, IsString } from "class-validator";
import { TeamRole } from "@prisma/client";

export class CreateTeamMembershipDto {
  @IsString()
  userId!: string;

  @IsEnum(TeamRole)
  role!: TeamRole;
}
