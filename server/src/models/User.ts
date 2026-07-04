import { Schema, model, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";
import type { Role } from "../types/index.js";

export interface ISalaryStructure {
  basic: number;
  hra: number;
  allowances: number;
  deductions: number;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  employeeId: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  isEmailVerified: boolean;

  // Job details
  designation?: string;
  department?: string;
  dateOfJoining?: Date;

  // Personal details
  phone?: string;
  address?: string;
  profilePicture?: string;

  // Documents (URLs or filenames)
  documents: string[];

  // Payroll
  salary: ISalaryStructure;

  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidate: string): Promise<boolean>;
}

const salarySchema = new Schema<ISalaryStructure>(
  {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    employeeId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["admin", "employee"], default: "employee" },
    isEmailVerified: { type: Boolean, default: true},

    designation: { type: String, default: "" },
    department: { type: String, default: "" },
    dateOfJoining: { type: Date },

    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    profilePicture: { type: String, default: "" },

    documents: { type: [String], default: [] },

    salary: { type: salarySchema, default: () => ({}) },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

export const User = model<IUser>("User", userSchema);
