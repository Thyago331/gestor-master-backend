import { Injectable } from "@nestjs/common";
import { GlobalRole } from "@prisma/client";
import { CurrentUser } from "../common/current-user";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTeamDto } from "./dto/create-team.dto";
import { CreateTeamMembershipDto } from "./dto/create-team-membership.dto";

@Injectable()
export class TeamsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateTeamDto) {
    return this.prisma.team.create({
      data: dto
    });
  }

  createMembership(teamId: string, dto: CreateTeamMembershipDto) {
    return this.prisma.teamMembership.upsert({
      where: {
        userId_teamId: {
          userId: dto.userId,
          teamId
        }
      },
      update: { role: dto.role },
      create: {
        userId: dto.userId,
        teamId,
        role: dto.role
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        team: true
      }
    });
  }

  findVisibleTeams(currentUser: CurrentUser) {
    if (currentUser.globalRole === GlobalRole.ADMINISTRADOR_GLOBAL) {
      return this.prisma.team.findMany({
        orderBy: { name: "asc" },
        include: this.teamInclude()
      });
    }

    return this.prisma.team.findMany({
      where: {
        memberships: {
          some: {
            userId: currentUser.sub
          }
        }
      },
      orderBy: { name: "asc" },
      include: this.teamInclude()
    });
  }

  private teamInclude() {
    return {
      memberships: {
        select: {
          id: true,
          role: true,
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              status: true
            }
          }
        }
      }
    };
  }
}
