import { Router } from "express";
import * as c from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();
router.use(authenticate); // all three roles may view; base scope is applied in the service

router.get("/", c.summary);
router.get("/net-movement", c.netMovement);

export default router;