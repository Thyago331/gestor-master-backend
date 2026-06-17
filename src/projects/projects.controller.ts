import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { CurrentUserDecorator } from "../common/decorators/current-user.decorator";
import { CurrentUser } from "../common/current-user";
import { AdminGlobalGuard } from "../common/guards/admin-global.guard";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CreateProjectDto } from "./dto/create-project.dto";
import { LinkProjectTeamDto } from "./dto/link-project-team.dto";
import { ProjectsService } from "./projects.service";

@Controller("projects")
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  list(@CurrentUserDecorator() currentUser: CurrentUser) {
    return this.projectsService.findVisibleProjects(currentUser);
  }

  @Post()
  @UseGuards(AdminGlobalGuard)
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  @Post(":projectId/teams")
  @UseGuards(AdminGlobalGuard)
  linkTeam(
    @Param("projectId") projectId: string,
    @Body() dto: LinkProjectTeamDto
  ) {
    return this.projectsService.linkTeam(projectId, dto);
  }
}
