import type { Request } from "express";

export type Role = "admin" | "employee";

export type LeaveType = "paid" | "sick" | "unpaid";
export type LeaveStatus = "pending" | "approved" | "rejected";
export type AttendanceStatus = "present" | "absent" | "half-day" | "leave";

export interface JwtPayload {
  id: string;
  role: Role;
}

export interface AuthedRequest extends Request {
  user?: JwtPayload;
}
