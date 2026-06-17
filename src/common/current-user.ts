import { GlobalRole } from "@prisma/client";

export interface CurrentUser {
  sub: string;
  email: string;
  globalRole: GlobalRole;
}
