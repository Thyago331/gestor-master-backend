import { Injectable } from "@nestjs/common";
import { GlobalRole } from "@prisma/client";
import { CurrentUser } from "../common/current-user";
import { PrismaService } from "../prisma/prisma.service";
import { CreateProjectDto } from "./dto/create-project.dto";
import { LinkProjectTeamDto } from "./dto/link-project-team.dto";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProjectDto) {
    return this.prisma.project.create({
      data: dto
    });
  }

  linkTeam(projectId: string, dto: LinkProjectTeamDto) {
    return this.prisma.projectTeam.upsert({
      where: {
        projectId_teamId: {
          projectId,
          teamId: dto.teamId
        }
      },
      update: {},
      create: {
        projectId,
        teamId: dto.teamId
      },
      include: {
        project: true,
        team: true
      }
    });
  }

  findVisibleProjects(currentUser: CurrentUser) {
    if (currentUser.globalRole === GlobalRole.ADMINISTRADOR_GLOBAL) {
      return this.prisma.project.findMany({
        orderBy: { name: "asc" },
        include: this.projectInclude()
      });
    }

    return this.prisma.project.findMany({
      where: {
        teams: {
          some: {
            team: {
              memberships: {
                some: {
                  userId: currentUser.sub
                }
              }
            }
          }
        }
      },
      orderBy: { name: "asc" },
      include: this.projectInclude()
    });
  }

  private projectInclude() {
    return {
      teams: {
        include: {
          team: true
        }
      }
    };
  }
}
