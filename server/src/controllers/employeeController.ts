import type { Response } from "express";
import { User } from "../models/User.js";
import type { AuthedRequest } from "../types/index.js";

// Employee: view own profile
export async function getMyProfile(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.user!.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
}

// Employee: edit limited fields (address, phone, profile picture)
export async function updateMyProfile(req: AuthedRequest, res: Response) {
  const { phone, address, profilePicture } = req.body as {
    phone?: string;
    address?: string;
    profilePicture?: string;
  };

  const user = await User.findByIdAndUpdate(
    req.user!.id,
    { $set: { phone, address, profilePicture } },
    { new: true, runValidators: true }
  );

  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user, message: "Profile updated" });
}

// Admin: list all employees
export async function listEmployees(_req: AuthedRequest, res: Response) {
  const employees = await User.find().sort({ createdAt: -1 });
  res.json({ employees });
}

// Admin: view a single employee's full record
export async function getEmployeeById(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Employee not found" });
  res.json({ user });
}

// Admin: edit any employee's details
export async function updateEmployee(req: AuthedRequest, res: Response) {
  const {
    name,
    designation,
    department,
    dateOfJoining,
    phone,
    address,
    profilePicture,
    documents,
  } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        name,
        designation,
        department,
        dateOfJoining,
        phone,
        address,
        profilePicture,
        documents,
      },
    },
    { new: true, runValidators: true }
  );

  if (!user) return res.status(404).json({ message: "Employee not found" });
  res.json({ user, message: "Employee updated" });
}
