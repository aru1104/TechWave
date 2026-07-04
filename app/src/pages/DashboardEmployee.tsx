import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import WorkdayRibbon from "../components/WorkdayRibbon";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { api, getApiErrorMessage } from "../lib/api";
import type { AttendanceRecord, LeaveRequest } from "../types";

export default function DashboardEmployee() {
  const { user, signOut } = useAuth();
  const [today, setToday] = useState<AttendanceRecord | null>(null);
  const [recentLeaves, setRecentLeaves] = useState<LeaveRequest[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [{ data: att }, { data: leaves }] = await Promise.all([
        api.get("/attendance/me"),
        api.get("/leaves/me"),
      ]);
      const todayKey = new Date().toISOString().slice(0, 10);
      const record = (att.records as AttendanceRecord[]).find((r) => r.date.slice(0, 10) === todayKey);
      setToday(record || null);
      setRecentLeaves((leaves.leaves as LeaveRequest[]).slice(0, 3));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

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
      <p className="eyebrow">Dashboard</p>
      <h1 className="mt-1 text-2xl font-semibold">Good to see you, {user?.name?.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-ink-300">
        {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
      </p>

      <div className="card mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Today's status</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={today?.status || "absent"} />
              {today?.checkIn && (
                <span className="font-mono text-xs text-ink-300">
                  in {new Date(today.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {today.checkOut && ` · out ${new Date(today.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                </span>
              )}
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

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard to="/profile" label="Profile" hint="View & edit your details" />
        <StatCard to="/attendance" label="Attendance" hint="Daily & weekly view" />
        <StatCard to="/leave" label="Leave requests" hint="Apply & track status" />
        <div className="card flex h-full flex-col justify-between">
          <span className="eyebrow">Logout</span>
          <div>
            <p className="mt-4 text-sm text-ink-300">End your current session</p>
            <button onClick={signOut} className="mt-3 text-sm font-semibold text-rose hover:underline">
              Log out →
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <p className="eyebrow">Recent activity</p>
        <div className="card mt-3 divide-y divide-line">
          {recentLeaves.length === 0 && (
            <p className="py-2 text-sm text-ink-300">No recent leave activity yet.</p>
          )}
          {recentLeaves.map((l) => (
            <div key={l._id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-medium capitalize text-ink">{l.leaveType} leave</p>
                <p className="text-xs text-ink-300">
                  {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={l.status} />
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
