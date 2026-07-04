import { Router } from "express";
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  reviewLeave,
} from "../controllers/leaveController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.post("/", applyLeave);
router.get("/me", getMyLeaves);

router.get("/", requireRole("admin"), getAllLeaves);
router.patch("/:id/review", requireRole("admin"), reviewLeave);

export default router;
