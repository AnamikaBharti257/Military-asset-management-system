import { ROLES } from "../constants/roles.js";
import { AppError } from "./AppError.js";

// Admin: may use any baseId (or none = all bases).
// Everyone else: always forced to their own base. Request values are ignored.
export const resolveBaseId = (user, requestedBaseId) => {
  if (user.role === ROLES.ADMIN) {
    return requestedBaseId ? Number(requestedBaseId) : undefined;
  }
  if (!user.baseId) throw new AppError("User is not assigned to a base", 403);
  return user.baseId;
};