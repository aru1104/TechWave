import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import { api, getApiErrorMessage } from "../lib/api";
import type { LeaveRequest, LeaveStatus } from "../types";

export default function AdminLeave() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [filter, setFilter] = useState<LeaveStatus | "all">("pending");
  const [comments, setComments] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/leaves", { params: filter === "all" ? {} : { status: filter } });
      setLeaves(data.leaves);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleReview(id: string, status: "approved" | "rejected") {
    setError("");
    setMessage("");
    try {
      await api.patch(`/leaves/${id}/review`, { status, adminComment: comments[id] || "" });
      setMessage(`Request ${status}`);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <Layout>
      <p className="eyebrow">Admin</p>
      <h1 className="mt-1 text-2xl font-semibold">Leave approvals</h1>

      <div className="mt-5 flex gap-2">
        {(["pending", "approved", "rejected", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={filter === f ? "btn-primary capitalize" : "btn-secondary capitalize"}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}
      {message && <p className="mt-4 text-sm text-teal-dark">{message}</p>}

      <div className="card mt-5 divide-y divide-line">
        {leaves.map((l) => {
          const emp = typeof l.employee === "object" ? l.employee : null;
          return (
            <div key={l._id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-ink">{emp?.name || "Employee"} · <span className="capitalize text-ink-500">{l.leaveType}</span></p>
                <p className="text-xs text-ink-300">
                  {new Date(l.startDate).toLocaleDateString()} – {new Date(l.endDate).toLocaleDateString()}
                  {l.remarks ? ` · ${l.remarks}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={l.status} />
                {l.status === "pending" && (
                  <>
                    <input
                      placeholder="Comment (optional)"
                      className="field-input w-40 py-1.5 text-xs"
                      value={comments[l._id] || ""}
                      onChange={(e) => setComments((c) => ({ ...c, [l._id]: e.target.value }))}
                    />
                    <button onClick={() => handleReview(l._id, "approved")} className="btn-secondary py-1.5 text-xs">
                      Approve
                    </button>
                    <button onClick={() => handleReview(l._id, "rejected")} className="btn-danger py-1.5 text-xs">
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {leaves.length === 0 && <p className="py-2 text-sm text-ink-300">No requests in this view.</p>}
      </div>
    </Layout>
  );
}
