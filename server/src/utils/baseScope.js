import { ROLES } from "../constants/roles.js";
import { AppError } from "./AppError.js";


export const resolveBaseId = (user, requestedBaseId) => {
  if (user.role === ROLES.ADMIN) {
    return requestedBaseId ? Number(requestedBaseId) : undefined;
  }
  if (!user.baseId) throw new AppError("User is not assigned to a base", 403);
  return user.baseId;
};