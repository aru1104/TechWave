import { Router } from "express";
import { signUp, signIn, verifyEmail, getMe } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/sign-up", signUp);
router.post("/sign-in", signIn);
router.post("/verify-email", verifyEmail);
router.get("/me", requireAuth, getMe);

export default router;
