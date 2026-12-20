import { Router } from "express";
import authRoutes from "./auth.routes.js";
import masterDataRoutes from "./masterData.routes.js";
import purchaseRoutes from "./purchase.routes.js";
import transferRoutes from "./transfer.routes.js";
import assignmentRoutes from "./assignment.routes.js";
import expenditureRoutes from "./expenditure.routes.js";
import dashboardRoutes from "./dashboard.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/", masterDataRoutes); // /api/bases and /api/equipment-types
router.use("/purchases", purchaseRoutes);
router.use("/transfers", transferRoutes);
router.use("/assignments", assignmentRoutes);
router.use("/expenditures", expenditureRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;