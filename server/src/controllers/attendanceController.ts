import type { Response } from "express";
import { Attendance } from "../models/Attendance.js";
import type { AuthedRequest } from "../types/index.js";

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

// Employee: check in for today
export async function checkIn(req: AuthedRequest, res: Response) {
  const today = startOfDay(new Date());

  let record = await Attendance.findOne({ employee: req.user!.id, date: today });

  if (record?.checkIn) {
    return res.status(409).json({ message: "Already checked in today" });
  }

  if (!record) {
    record = new Attendance({ employee: req.user!.id, date: today });
  }

  record.checkIn = new Date();
  record.status = "present";
  await record.save();

  res.json({ record, message: "Checked in" });
}

// Employee: check out for today
export async function checkOut(req: AuthedRequest, res: Response) {
  const today = startOfDay(new Date());
  const record = await Attendance.findOne({ employee: req.user!.id, date: today });

  if (!record || !record.checkIn) {
    return res.status(400).json({ message: "You must check in before checking out" });
  }
  if (record.checkOut) {
    return res.status(409).json({ message: "Already checked out today" });
  }

  record.checkOut = new Date();
  await record.save();

  res.json({ record, message: "Checked out" });
}

// Employee: view own attendance, optionally within a date range (?from&to)
export async function getMyAttendance(req: AuthedRequest, res: Response) {
  const { from, to } = req.query as { from?: string; to?: string };
  const filter: Record<string, unknown> = { employee: req.user!.id };

  if (from || to) {
    filter.date = {
      ...(from ? { $gte: new Date(from) } : {}),
      ...(to ? { $lte: new Date(to) } : {}),
    };
  }

  const records = await Attendance.find(filter).sort({ date: -1 });
  res.json({ records });
}

// Admin: view attendance for all employees, or a specific employee via ?employee=
export async function getAllAttendance(req: AuthedRequest, res: Response) {
  const { employee, from, to } = req.query as {
    employee?: string;
    from?: string;
    to?: string;
  };

  const filter: Record<string, unknown> = {};
  if (employee) filter.employee = employee;
  if (from || to) {
    filter.date = {
      ...(from ? { $gte: new Date(from) } : {}),
      ...(to ? { $lte: new Date(to) } : {}),
    };
  }

  const records = await Attendance.find(filter)
    .populate("employee", "name employeeId department")
    .sort({ date: -1 });

  res.json({ records });
}

// Admin: manually set/override an attendance status for an employee on a date
export async function setAttendanceStatus(req: AuthedRequest, res: Response) {
  const { employee, date, status } = req.body as {
    employee: string;
    date: string;
    status: "present" | "absent" | "half-day" | "leave";
  };

  const day = startOfDay(new Date(date));

  const record = await Attendance.findOneAndUpdate(
    { employee, date: day },
    { $set: { status } },
    { new: true, upsert: true }
  );

  res.json({ record, message: "Attendance updated" });
}
