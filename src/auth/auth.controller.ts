import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { CurrentUserDecorator } from "../common/decorators/current-user.decorator";
import { AdminGlobalGuard } from "../common/guards/admin-global.guard";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/current-user";
import { ActivateAccountDto } from "./dto/activate-account.dto";
import { CompletePasswordResetDto } from "./dto/complete-password-reset.dto";
import { InviteUserDto } from "./dto/invite-user.dto";
import { LoginDto } from "./dto/login.dto";
import { RequestPasswordResetDto } from "./dto/request-password-reset.dto";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post("invitations")
  @UseGuards(JwtAuthGuard, AdminGlobalGuard)
  invite(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Body() dto: InviteUserDto
  ) {
    return this.authService.invite(currentUser, dto);
  }

  @Post("activate")
  activate(@Body() dto: ActivateAccountDto) {
    return this.authService.activate(dto);
  }

  @Post("password-recovery/request")
  requestPasswordReset(@Body() dto: RequestPasswordResetDto) {
    return this.authService.requestPasswordReset(dto);
  }

  @Post("password-recovery/complete")
  completePasswordReset(@Body() dto: CompletePasswordResetDto) {
    return this.authService.completePasswordReset(dto);
  }
}
