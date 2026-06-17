import { Request } from "express";
import { CurrentUser } from "./current-user";

export interface AuthenticatedRequest extends Request {
  user: CurrentUser;
}
