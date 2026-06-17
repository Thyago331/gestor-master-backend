import {
  BadRequestException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { GlobalRole, UserStatus } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { CurrentUser } from "../common/current-user";
import { EmailService } from "../email/email.service";
import { PrismaService } from "../prisma/prisma.service";
import { ActivateAccountDto } from "./dto/activate-account.dto";
import { CompletePasswordResetDto } from "./dto/complete-password-reset.dto";
import { InviteUserDto } from "./dto/invite-user.dto";
import { LoginDto } from "./dto/login.dto";
import { RequestPasswordResetDto } from "./dto/request-password-reset.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService
  ) {}

  async login(dto: LoginDto) {
    const email = this.normalizeEmail(dto.email);
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (
      !user ||
      user.status !== UserStatus.ATIVO ||
      !user.passwordHash ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException("Credenciais invalidas.");
    }

    return {
      accessToken: await this.signUserToken({
        sub: user.id,
        email: user.email,
        globalRole: user.globalRole
      })
    };
  }

  async invite(currentUser: CurrentUser, dto: InviteUserDto) {
    const email = this.normalizeEmail(dto.email);
    const token = this.createPlainToken();
    const expiresAt = this.daysFromNow(7);

    const user = await this.prisma.user.upsert({
      where: { email },
      update: {
        name: dto.name,
        globalRole: dto.globalRole ?? GlobalRole.NENHUM
      },
      create: {
        email,
        name: dto.name,
        globalRole: dto.globalRole ?? GlobalRole.NENHUM
      }
    });

    await this.prisma.userInvitation.create({
      data: {
        email,
        tokenHash: this.hashToken(token),
        expiresAt,
        invitedById: currentUser.sub,
        userId: user.id
      }
    });
    await this.emailService.sendActivationEmail(email, token);

    return {
      email,
      expiresAt
    };
  }

  async activate(dto: ActivateAccountDto) {
    const invitation = await this.prisma.userInvitation.findUnique({
      where: { tokenHash: this.hashToken(dto.token) },
      include: { user: true }
    });

    if (!invitation || invitation.usedAt || invitation.expiresAt < new Date()) {
      throw new BadRequestException("Convite invalido ou expirado.");
    }

    if (!invitation.user) {
      throw new BadRequestException("Convite sem usuario associado.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.update({
      where: { id: invitation.user.id },
      data: {
        passwordHash,
        status: UserStatus.ATIVO,
        activatedAt: new Date(),
        invitations: {
          update: {
            where: { id: invitation.id },
            data: { usedAt: new Date() }
          }
        }
      }
    });

    return {
      accessToken: await this.signUserToken({
        sub: user.id,
        email: user.email,
        globalRole: user.globalRole
      })
    };
  }

  async requestPasswordReset(dto: RequestPasswordResetDto) {
    const email = this.normalizeEmail(dto.email);
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user?.status === UserStatus.ATIVO) {
      const token = this.createPlainToken();
      await this.prisma.passwordResetToken.create({
        data: {
          email,
          tokenHash: this.hashToken(token),
          expiresAt: this.hoursFromNow(2)
        }
      });
      await this.emailService
        .sendPasswordResetEmail(email, token)
        .catch(() => undefined);
    }

    return {
      message: "Se o email existir, enviaremos instrucoes de recuperacao."
    };
  }

  async completePasswordReset(dto: CompletePasswordResetDto) {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: this.hashToken(dto.token) }
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new BadRequestException("Token invalido ou expirado.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { email: resetToken.email },
        data: { passwordHash }
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() }
      })
    ]);

    return { message: "Senha atualizada." };
  }

  private signUserToken(user: CurrentUser) {
    return this.jwtService.signAsync(user);
  }

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private createPlainToken() {
    return randomBytes(32).toString("hex");
  }

  private hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
  }

  private daysFromNow(days: number) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
  }

  private hoursFromNow(hours: number) {
    const date = new Date();
    date.setHours(date.getHours() + hours);
    return date;
  }
}
