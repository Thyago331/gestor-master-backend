import { Controller, Get, UseGuards } from "@nestjs/common";
import { CurrentUserDecorator } from "../common/decorators/current-user.decorator";
import { CurrentUser } from "../common/current-user";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  me(@CurrentUserDecorator() currentUser: CurrentUser) {
    return this.usersService.findMe(currentUser);
  }

  @Get()
  list(@CurrentUserDecorator() currentUser: CurrentUser) {
    return this.usersService.findVisibleUsers(currentUser);
  }
}
