import { Router } from "express";
import authRoutes from "./auth.routes.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);

// TEMPORARY: to test authorize(). Delete after testing.
router.get("/test/admin-only", authenticate, authorize(ROLES.ADMIN), (req, res) => {
  res.json({ message: `Hello admin ${req.user.name}` });
});

export default router;