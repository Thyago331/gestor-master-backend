import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUserDecorator } from "../common/decorators/current-user.decorator";
import { CurrentUser } from "../common/current-user";
import { AdminGlobalGuard } from "../common/guards/admin-global.guard";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CreateTeamDto } from "./dto/create-team.dto";
import { CreateTeamMembershipDto } from "./dto/create-team-membership.dto";
import { TeamsService } from "./teams.service";

@Controller("teams")
@UseGuards(JwtAuthGuard)
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  list(@CurrentUserDecorator() currentUser: CurrentUser) {
    return this.teamsService.findVisibleTeams(currentUser);
  }

  @Post()
  @UseGuards(AdminGlobalGuard)
  create(@Body() dto: CreateTeamDto) {
    return this.teamsService.create(dto);
  }

  @Post(":teamId/memberships")
  @UseGuards(AdminGlobalGuard)
  createMembership(
    @Param("teamId") teamId: string,
    @Body() dto: CreateTeamMembershipDto
  ) {
    return this.teamsService.createMembership(teamId, dto);
  }
}
