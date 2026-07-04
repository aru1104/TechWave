import { FormEvent, useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import MonthCalendar from "../components/MonthCalendar";
import StatusBadge from "../components/StatusBadge";
import { api, getApiErrorMessage } from "../lib/api";
import type { AttendanceRecord, AttendanceStatus, LeaveRequest, LeaveType } from "../types";

export default function Leave() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveType, setLeaveType] = useState<LeaveType>("paid");
  const [range, setRange] = useState<{ start: string; end: string } | null>(null);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    try {
      const [{ data: l }, { data: a }] = await Promise.all([
        api.get("/leaves/me"),
        api.get("/attendance/me"),
      ]);
      setLeaves(l.leaves);
      setAttendance(a.records);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  const markers = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    attendance.forEach((r) => {
      map[r.date.slice(0, 10)] = r.status;
    });
    return map;
  }, [attendance]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!range) {
      setError("Select a date range on the calendar first.");
      return;
    }
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await api.post("/leaves", {
        leaveType,
        startDate: range.start,
        endDate: range.end,
        remarks,
      });
      setMessage("Leave request submitted");
      setRange(null);
      setRemarks("");
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <p className="eyebrow">Leave & time-off</p>
      <h1 className="mt-1 text-2xl font-semibold">Apply for leave</h1>
      <p className="mt-1 text-sm text-ink-300">Tap a start date, then an end date on the calendar to select a range.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <MonthCalendar markers={markers} selectable selectedRange={range} onRangeChange={setRange} />

        <form onSubmit={handleSubmit} className="card h-fit space-y-4">
          <div>
            <label className="field-label" htmlFor="leaveType">Leave type</label>
            <select id="leaveType" className="field-input" value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)}>
              <option value="paid">Paid</option>
              <option value="sick">Sick</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          <div>
            <label className="field-label">Selected dates</label>
            <p className="field-input bg-paper-dim text-ink-500">
              {range ? `${new Date(range.start).toLocaleDateString()} – ${new Date(range.end).toLocaleDateString()}` : "None selected yet"}
            </p>
          </div>

          <div>
            <label className="field-label" htmlFor="remarks">Remarks</label>
            <textarea
              id="remarks"
              rows={3}
              className="field-input"
              placeholder="Reason for leave (optional)"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>

          {error && <p className="rounded-card bg-rose-light px-3 py-2 text-sm text-rose">{error}</p>}
          {message && <p className="rounded-card bg-teal-light px-3 py-2 text-sm text-teal-dark">{message}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Submitting…" : "Submit request"}
          </button>
        </form>
      </div>

      <div className="mt-8">
        <p className="eyebrow">Your requests</p>
        <div className="card mt-3 divide-y divide-line">
          {leaves.map((l) => (
            <div key={l._id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium capitalize text-ink">{l.leaveType} leave</p>
                <p className="text-xs text-ink-300">
                  {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                  {l.remarks ? ` · ${l.remarks}` : ""}
                </p>
                {l.adminComment && <p className="mt-1 text-xs text-ink-300">HR note: {l.adminComment}</p>}
              </div>
              <StatusBadge status={l.status} />
            </div>
          ))}
          {leaves.length === 0 && <p className="py-2 text-sm text-ink-300">No leave requests yet.</p>}
        </div>
      </div>
    </Layout>
  );
}
