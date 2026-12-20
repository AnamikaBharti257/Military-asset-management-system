import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import { loginSchema } from "../validators/auth.validators.js";

const router = Router();

router.post("/login", validate(loginSchema), controller.login);
router.get("/me", authenticate, controller.me);

export default router;