import type { Response } from "express";
import { User } from "../models/User.js";
import { signAuthToken, signEmailToken, verifyEmailToken } from "../utils/jwt.js";
import { sendVerificationEmail } from "../utils/sendEmail.js";
import type { AuthedRequest, Role } from "../types/index.js";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export async function signUp(req: AuthedRequest, res: Response) {
  const { employeeId, name, email, password, role } = req.body as {
    employeeId: string;
    name: string;
    email: string;
    password: string;
    role: Role;
  };

  if (!employeeId || !name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!PASSWORD_RULE.test(password)) {
    return res.status(400).json({
      message:
        "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a number",
    });
  }

  const existing = await User.findOne({ $or: [{ email }, { employeeId }] });
  if (existing) {
    return res.status(409).json({ message: "Email or Employee ID already registered" });
  }

  const user = await User.create({
    employeeId,
    name,
    email,
    password,
    role: role === "admin" ? "admin" : "employee",
  });

  res.status(201).json({
    message: "Account created. Please check your email to verify your account.",
  });
}

export async function verifyEmail(req: AuthedRequest, res: Response) {
  const { token } = req.body as { token: string };

  if (!token) return res.status(400).json({ message: "Token is required" });

  try {
    const { id } = verifyEmailToken(token);
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isEmailVerified = true;
    await user.save();

    res.json({ message: "Email verified. You can now sign in." });
  } catch {
    res.status(400).json({ message: "Invalid or expired verification link" });
  }
}

export async function signIn(req: AuthedRequest, res: Response) {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const match = await user.comparePassword(password);
  if (!match) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  if (!user.isEmailVerified) {
    return res.status(403).json({ message: "Please verify your email before signing in" });
  }

  const token = signAuthToken(user._id.toString(), user.role);

  res.json({
    token,
    user: {
      id: user._id,
      employeeId: user.employeeId,
      name: user.name,
      email: user.email,
      role: user.role,
      designation: user.designation,
      department: user.department,
      profilePicture: user.profilePicture,
    },
  });
}

export async function getMe(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
}
