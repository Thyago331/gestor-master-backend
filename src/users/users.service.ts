import { Injectable } from "@nestjs/common";
import { GlobalRole, TeamRole } from "@prisma/client";
import { CurrentUser } from "../common/current-user";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findMe(currentUser: CurrentUser) {
    return this.prisma.user.findUnique({
      where: { id: currentUser.sub },
      select: this.userSelect()
    });
  }

  async findVisibleUsers(currentUser: CurrentUser) {
    if (currentUser.globalRole === GlobalRole.ADMINISTRADOR_GLOBAL) {
      return this.prisma.user.findMany({
        orderBy: { email: "asc" },
        select: this.userSelect()
      });
    }

    const managedTeamIds = await this.findManagedTeamIds(currentUser.sub);

    if (managedTeamIds.length === 0) {
      return this.prisma.user.findMany({
        where: { id: currentUser.sub },
        select: this.userSelect()
      });
    }

    return this.prisma.user.findMany({
      where: {
        memberships: {
          some: {
            teamId: { in: managedTeamIds }
          }
        }
      },
      orderBy: { email: "asc" },
      select: this.userSelect()
    });
  }

  private async findManagedTeamIds(userId: string) {
    const memberships = await this.prisma.teamMembership.findMany({
      where: {
        userId,
        role: TeamRole.GESTOR_DE_EQUIPE
      },
      select: { teamId: true }
    });

    return memberships.map((membership) => membership.teamId);
  }

  private userSelect() {
    return {
      id: true,
      email: true,
      name: true,
      status: true,
      globalRole: true,
      activatedAt: true,
      createdAt: true,
      updatedAt: true,
      memberships: {
        select: {
          id: true,
          role: true,
          team: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }
    };
  }
}
