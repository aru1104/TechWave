import { Router } from "express";
import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAllAttendance,
  setAttendanceStatus,
} from "../controllers/attendanceController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);
router.get("/me", getMyAttendance);

router.get("/", requireRole("admin"), getAllAttendance);
router.post("/status", requireRole("admin"), setAttendanceStatus);

export default router;
