import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable
} from "@nestjs/common";
import { GlobalRole } from "@prisma/client";
import { AuthenticatedRequest } from "../authenticated-request";

@Injectable()
export class AdminGlobalGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.globalRole !== GlobalRole.ADMINISTRADOR_GLOBAL) {
      throw new ForbiddenException("Acesso restrito ao Administrador Global.");
    }

    return true;
  }
}
