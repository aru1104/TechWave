import { Router } from "express";
import {
  getMyProfile,
  updateMyProfile,
  listEmployees,
  getEmployeeById,
  updateEmployee,
} from "../controllers/employeeController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);

router.get("/", requireRole("admin"), listEmployees);
router.get("/:id", requireRole("admin"), getEmployeeById);
router.patch("/:id", requireRole("admin"), updateEmployee);

export default router;
