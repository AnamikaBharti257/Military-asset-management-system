import { Router } from "express";
import * as c from "../controllers/assignment.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createAssignmentSchema } from "../validators/assignment.validators.js";
import { ROLES } from "../constants/roles.js";

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN, ROLES.COMMANDER)); // Officers: no access

router.get("/", c.list);
router.post("/", validate(createAssignmentSchema), c.create);

export default router;