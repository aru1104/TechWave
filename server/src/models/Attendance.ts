import { Schema, model, Document, Types } from "mongoose";
import type { AttendanceStatus } from "../types/index.js";

export interface IAttendance extends Document {
  employee: Types.ObjectId;
  date: Date; // stored at midnight UTC, one record per employee per day
  status: AttendanceStatus;
  checkIn?: Date;
  checkOut?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    employee: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["present", "absent", "half-day", "leave"],
      default: "absent",
    },
    checkIn: { type: Date },
    checkOut: { type: Date },
  },
  { timestamps: true }
);

attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

export const Attendance = model<IAttendance>("Attendance", attendanceSchema);
