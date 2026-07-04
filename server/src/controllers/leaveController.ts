import type { Response } from "express";
import { Leave } from "../models/Leave.js";
import { Attendance } from "../models/Attendance.js";
import type { AuthedRequest } from "../types/index.js";

// Employee: apply for leave
export async function applyLeave(req: AuthedRequest, res: Response) {
  const { leaveType, startDate, endDate, remarks } = req.body as {
    leaveType: "paid" | "sick" | "unpaid";
    startDate: string;
    endDate: string;
    remarks?: string;
  };

  if (!leaveType || !startDate || !endDate) {
    return res.status(400).json({ message: "Leave type and date range are required" });
  }

  if (new Date(startDate) > new Date(endDate)) {
    return res.status(400).json({ message: "Start date must be before end date" });
  }

  const leave = await Leave.create({
    employee: req.user!.id,
    leaveType,
    startDate,
    endDate,
    remarks,
  });

  res.status(201).json({ leave, message: "Leave request submitted" });
}

// Employee: view own leave requests
export async function getMyLeaves(req: AuthedRequest, res: Response) {
  const leaves = await Leave.find({ employee: req.user!.id }).sort({ createdAt: -1 });
  res.json({ leaves });
}

// Admin: view all leave requests, optionally filter by ?status=
export async function getAllLeaves(req: AuthedRequest, res: Response) {
  const { status } = req.query as { status?: string };
  const filter = status ? { status } : {};

  const leaves = await Leave.find(filter)
    .populate("employee", "name employeeId department")
    .sort({ createdAt: -1 });

  res.json({ leaves });
}

// Admin: approve or reject a leave request
export async function reviewLeave(req: AuthedRequest, res: Response) {
  const { status, adminComment } = req.body as {
    status: "approved" | "rejected";
    adminComment?: string;
  };

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
  }

  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found" });

  leave.status = status;
  leave.adminComment = adminComment || "";
  leave.reviewedBy = req.user!.id as any;
  await leave.save();

  // Reflect approved leave immediately in the employee's attendance records
  if (status === "approved") {
    const days: Date[] = [];
    const cursor = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    while (cursor <= end) {
      const day = new Date(cursor);
      day.setHours(0, 0, 0, 0);
      days.push(day);
      cursor.setDate(cursor.getDate() + 1);
    }

    await Promise.all(
      days.map((date) =>
        Attendance.findOneAndUpdate(
          { employee: leave.employee, date },
          { $set: { status: "leave" } },
          { upsert: true }
        )
      )
    );
  }

  res.json({ leave, message: `Leave request ${status}` });
}
