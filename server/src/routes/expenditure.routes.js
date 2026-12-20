import { Router } from "express";
import * as c from "../controllers/expenditure.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createExpenditureSchema } from "../validators/expenditure.validators.js";
import { ROLES } from "../constants/roles.js";

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN, ROLES.COMMANDER));

router.get("/", c.list);
router.post("/", validate(createExpenditureSchema), c.create);

export default router;