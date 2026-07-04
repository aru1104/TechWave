import type { Response } from "express";
import { User } from "../models/User.js";
import type { AuthedRequest } from "../types/index.js";

// Employee: read-only view of own payroll
export async function getMyPayroll(req: AuthedRequest, res: Response) {
  const user = await User.findById(req.user!.id).select("name employeeId salary");
  if (!user) return res.status(404).json({ message: "User not found" });

  const { basic, hra, allowances, deductions } = user.salary;
  const net = basic + hra + allowances - deductions;

  res.json({ salary: user.salary, net, employee: { name: user.name, employeeId: user.employeeId } });
}

// Admin: view payroll of all employees
export async function getAllPayroll(_req: AuthedRequest, res: Response) {
  const users = await User.find().select("name employeeId department salary");

  const payroll = users.map((u) => {
    const { basic, hra, allowances, deductions } = u.salary;
    return {
      employee: { id: u._id, name: u.name, employeeId: u.employeeId, department: u.department },
      salary: u.salary,
      net: basic + hra + allowances - deductions,
    };
  });

  res.json({ payroll });
}

// Admin: update an employee's salary structure
export async function updateSalary(req: AuthedRequest, res: Response) {
  const { basic, hra, allowances, deductions } = req.body as {
    basic: number;
    hra: number;
    allowances: number;
    deductions: number;
  };

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { salary: { basic, hra, allowances, deductions } } },
    { new: true, runValidators: true }
  );

  if (!user) return res.status(404).json({ message: "Employee not found" });
  res.json({ user, message: "Salary structure updated" });
}
