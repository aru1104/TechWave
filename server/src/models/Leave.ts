import { Schema, model, Document, Types } from "mongoose";
import type { LeaveType, LeaveStatus } from "../types/index.js";

export interface ILeave extends Document {
  employee: Types.ObjectId;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  remarks?: string;
  status: LeaveStatus;
  reviewedBy?: Types.ObjectId;
  adminComment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const leaveSchema = new Schema<ILeave>(
  {
    employee: { type: Schema.Types.ObjectId, ref: "User", required: true },
    leaveType: {
      type: String,
      enum: ["paid", "sick", "unpaid"],
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    adminComment: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Leave = model<ILeave>("Leave", leaveSchema);
