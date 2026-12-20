import { ROLES } from "../constants/roles";

const { ADMIN, COMMANDER, OFFICER } = ROLES;

export const navItems = [
  { label: "Dashboard", path: "/dashboard", roles: [ADMIN, COMMANDER, OFFICER] },
  { label: "Purchases", path: "/purchases", roles: [ADMIN, COMMANDER, OFFICER] },
  { label: "Transfers", path: "/transfers", roles: [ADMIN, COMMANDER, OFFICER] },
  { label: "Assignments & Expenditures", path: "/assignments", roles: [ADMIN, COMMANDER] },
];