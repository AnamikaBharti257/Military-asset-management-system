import { Router } from "express";
import * as c from "../controllers/transfer.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createTransferSchema } from "../validators/transfer.validators.js";
import { ROLES } from "../constants/roles.js";

const router = Router();
router.use(authenticate);

const allRoles = [ROLES.ADMIN, ROLES.COMMANDER, ROLES.OFFICER];

router.get("/", authorize(...allRoles), c.list);
router.post("/", authorize(...allRoles), validate(createTransferSchema), c.create);

export default router;