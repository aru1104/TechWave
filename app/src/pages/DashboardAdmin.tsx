import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import { api, getApiErrorMessage } from "../lib/api";
import type { LeaveRequest, User } from "../types";

export default function DashboardAdmin() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [{ data: emp }, { data: leaves }] = await Promise.all([
          api.get("/employees"),
          api.get("/leaves", { params: { status: "pending" } }),
        ]);
        setEmployees(emp.employees);
        setPendingLeaves(leaves.leaves);
      } catch (err) {
        setError(getApiErrorMessage(err));
      }
    }
    load();
  }, []);

  return (
    <Layout>
      <p className="eyebrow">HR Dashboard</p>
      <h1 className="mt-1 text-2xl font-semibold">Team overview</h1>
      <p className="mt-1 text-sm text-ink-300">
        {employees.length} employee{employees.length === 1 ? "" : "s"} · {pendingLeaves.length} leave
        request{pendingLeaves.length === 1 ? "" : "s"} awaiting review
      </p>

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard to="/admin/employees" label="Employees" value={employees.length} hint="View & manage roster" />
        <StatCard to="/admin/attendance" label="Attendance" hint="Track daily records" />
        <StatCard to="/admin/leave" label="Leave approvals" value={pendingLeaves.length} hint="Pending review" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Employee list</p>
          <div className="card mt-3 divide-y divide-line">
            {employees.slice(0, 6).map((e) => (
              <div key={e._id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-ink">{e.name}</p>
                  <p className="text-xs text-ink-300">{e.employeeId} · {e.department || "Unassigned"}</p>
                </div>
                <span className="font-mono text-xs uppercase text-ink-300">{e.role}</span>
              </div>
            ))}
            {employees.length === 0 && <p className="py-2 text-sm text-ink-300">No employees yet.</p>}
          </div>
        </div>

        <div>
          <p className="eyebrow">Pending leave requests</p>
          <div className="card mt-3 divide-y divide-line">
            {pendingLeaves.slice(0, 6).map((l) => {
              const emp = typeof l.employee === "object" ? l.employee : null;
              return (
                <div key={l._id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{emp?.name || "Employee"}</p>
                    <p className="text-xs capitalize text-ink-300">
                      {l.leaveType} · {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge status={l.status} />
                </div>
              );
            })}
            {pendingLeaves.length === 0 && <p className="py-2 text-sm text-ink-300">Nothing pending review.</p>}
          </div>
        </div>
      </div>
    </Layout>
  );
}
