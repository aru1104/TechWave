import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import MonthCalendar from "../components/MonthCalendar";
import StatusBadge from "../components/StatusBadge";
import WorkdayRibbon from "../components/WorkdayRibbon";
import { api, getApiErrorMessage } from "../lib/api";
import type { AttendanceRecord, AttendanceStatus } from "../types";

type ViewMode = "weekly" | "daily";

export default function Attendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [view, setView] = useState<ViewMode>("weekly");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { data } = await api.get("/attendance/me");
      setRecords(data.records);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const today = records.find((r) => r.date.slice(0, 10) === todayKey) || null;

  const weekly = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay());
    start.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const rec = records.find((r) => r.date.slice(0, 10) === key);
      return { date: d, record: rec };
    });
  }, [records]);

  const markers = useMemo(() => {
    const map: Record<string, AttendanceStatus> = {};
    records.forEach((r) => {
      map[r.date.slice(0, 10)] = r.status;
    });
    return map;
  }, [records]);

  async function handleCheckIn() {
    setBusy(true);
    setError("");
    try {
      await api.post("/attendance/check-in");
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckOut() {
    setBusy(true);
    setError("");
    try {
      await api.post("/attendance/check-out");
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <p className="eyebrow">Attendance</p>
      <h1 className="mt-1 text-2xl font-semibold">Your time on the clock</h1>

      <div className="card mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Today</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={today?.status || "absent"} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCheckIn} disabled={busy || !!today?.checkIn} className="btn-secondary">
              Check in
            </button>
            <button onClick={handleCheckOut} disabled={busy || !today?.checkIn || !!today?.checkOut} className="btn-primary">
              Check out
            </button>
          </div>
        </div>
        <div className="mt-5">
          <WorkdayRibbon checkIn={today?.checkIn} checkOut={today?.checkOut} />
        </div>
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}
      </div>

      <div className="mt-8 flex gap-2">
        <button
          onClick={() => setView("weekly")}
          className={view === "weekly" ? "btn-primary" : "btn-secondary"}
        >
          Weekly view
        </button>
        <button
          onClick={() => setView("daily")}
          className={view === "daily" ? "btn-primary" : "btn-secondary"}
        >
          Monthly view
        </button>
      </div>

      {view === "weekly" ? (
        <div className="card mt-4 overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-300">
                <th className="px-4 py-3 font-semibold">Day</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Check-in</th>
                <th className="px-4 py-3 font-semibold">Check-out</th>
              </tr>
            </thead>
            <tbody>
              {weekly.map(({ date, record }) => (
                <tr key={date.toISOString()} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 text-ink">
                    {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={record?.status || "absent"} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">
                    {record?.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-500">
                    {record?.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 max-w-md">
          <MonthCalendar markers={markers} />
        </div>
      )}
    </Layout>
  );
}
