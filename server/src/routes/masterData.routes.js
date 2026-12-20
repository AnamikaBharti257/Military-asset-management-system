import { Router } from "express";
import * as c from "../controllers/masterData.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();
router.use(authenticate);

router.get("/bases", c.bases);
router.get("/equipment-types", c.equipmentTypes);

export default router;