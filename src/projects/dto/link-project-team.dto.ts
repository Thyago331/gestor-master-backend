import { IsString } from "class-validator";

export class LinkProjectTeamDto {
  @IsString()
  teamId!: string;
}
