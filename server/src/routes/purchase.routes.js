import { Router } from "express";
import * as c from "../controllers/purchase.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createPurchaseSchema } from "../validators/purchase.validators.js";
import { ROLES } from "../constants/roles.js";

const router = Router();
router.use(authenticate);

router.get("/", authorize(ROLES.ADMIN, ROLES.COMMANDER, ROLES.OFFICER), c.list);
router.post("/", authorize(ROLES.ADMIN, ROLES.OFFICER), validate(createPurchaseSchema), c.create);

export default router;