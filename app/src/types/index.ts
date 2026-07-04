export type Role = "admin" | "employee";
export type LeaveType = "paid" | "sick" | "unpaid";
export type LeaveStatus = "pending" | "approved" | "rejected";
export type AttendanceStatus = "present" | "absent" | "half-day" | "leave";

export interface SalaryStructure {
  basic: number;
  hra: number;
  allowances: number;
  deductions: number;
}

export interface User {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  role: Role;
  isEmailVerified: boolean;
  designation?: string;
  department?: string;
  dateOfJoining?: string;
  phone?: string;
  address?: string;
  profilePicture?: string;
  documents: string[];
  salary: SalaryStructure;
  createdAt: string;
}

export interface AttendanceRecord {
  _id: string;
  employee: string | { _id: string; name: string; employeeId: string; department?: string };
  date: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
}

export interface LeaveRequest {
  _id: string;
  employee: string | { _id: string; name: string; employeeId: string; department?: string };
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  remarks?: string;
  status: LeaveStatus;
  adminComment?: string;
  createdAt: string;
}

export interface PayrollEntry {
  employee: { id: string; name: string; employeeId: string; department?: string };
  salary: SalaryStructure;
  net: number;
}
