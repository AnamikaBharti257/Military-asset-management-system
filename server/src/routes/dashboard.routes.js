import { Router } from "express";
import * as c from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();
router.use(authenticate); 

router.get("/", c.summary);
router.get("/net-movement", c.netMovement);

export default router;