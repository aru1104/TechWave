import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import { api, getApiErrorMessage } from "../lib/api";
import type { AttendanceRecord, AttendanceStatus, User } from "../types";

export default function AdminAttendance() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [override, setOverride] = useState({ date: new Date().toISOString().slice(0, 10), status: "present" as AttendanceStatus });

  useEffect(() => {
    api.get("/employees").then(({ data }) => setEmployees(data.employees)).catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  async function loadRecords() {
    try {
      const { data } = await api.get("/attendance", {
        params: selectedEmployee ? { employee: selectedEmployee } : {},
      });
      setRecords(data.records);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEmployee]);

  async function handleOverride() {
    if (!selectedEmployee) {
      setError("Select an employee first to set their attendance.");
      return;
    }
    setError("");
    setMessage("");
    try {
      await api.post("/attendance/status", { employee: selectedEmployee, ...override });
      setMessage("Attendance status updated");
      loadRecords();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <Layout>
      <p className="eyebrow">Admin</p>
      <h1 className="mt-1 text-2xl font-semibold">Attendance records</h1>

      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="field-label" htmlFor="employee">Employee</label>
          <select
            id="employee"
            className="field-input"
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
          >
            <option value="">All employees</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>{e.name} · {e.employeeId}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedEmployee && (
        <div className="card mt-5 max-w-lg">
          <p className="eyebrow">Set attendance status</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div>
              <label className="field-label" htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                className="field-input"
                value={override.date}
                onChange={(e) => setOverride((o) => ({ ...o, date: e.target.value }))}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="status">Status</label>
              <select
                id="status"
                className="field-input"
                value={override.status}
                onChange={(e) => setOverride((o) => ({ ...o, status: e.target.value as AttendanceStatus }))}
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="half-day">Half-day</option>
                <option value="leave">Leave</option>
              </select>
            </div>
            <button onClick={handleOverride} className="btn-primary">Update</button>
          </div>
          {message && <p className="mt-3 text-sm text-teal-dark">{message}</p>}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}

      <div className="card mt-5 overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-300">
              <th className="px-4 py-3 font-semibold">Employee</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Check-in</th>
              <th className="px-4 py-3 font-semibold">Check-out</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => {
              const emp = typeof r.employee === "object" ? r.employee : null;
              return (
                <tr key={r._id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-ink">{emp?.name || "—"}</td>
                  <td className="px-4 py-3 text-ink-500">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">
                    {r.checkIn ? new Date(r.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">
                    {r.checkOut ? new Date(r.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                </tr>
              );
            })}
            {records.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-300">No attendance records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
