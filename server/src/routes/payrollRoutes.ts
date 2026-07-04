import { Router } from "express";
import {
  getMyPayroll,
  getAllPayroll,
  updateSalary,
} from "../controllers/payrollController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/me", getMyPayroll);
router.get("/", requireRole("admin"), getAllPayroll);
router.patch("/:id", requireRole("admin"), updateSalary);

export default router;
