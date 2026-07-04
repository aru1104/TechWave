import { FormEvent, useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api, getApiErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import type { User } from "../types";

export default function Profile() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [form, setForm] = useState({ phone: "", address: "", profilePicture: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/employees/me")
      .then(({ data }) => {
        setProfile(data.user);
        setForm({
          phone: data.user.phone || "",
          address: data.user.address || "",
          profilePicture: data.user.profilePicture || "",
        });
      })
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/employees/me", form);
      setProfile(data.user);
      setMessage("Profile updated");
      refreshUser();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return (
      <Layout>
        <p className="text-sm text-ink-300">Loading profile…</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <p className="eyebrow">Profile</p>
      <h1 className="mt-1 text-2xl font-semibold">{profile.name}</h1>
      <p className="mt-1 text-sm text-ink-300">{profile.designation || "No designation set"} · {profile.department || "Unassigned"}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-1">
          <p className="eyebrow">Job details</p>
          <dl className="mt-3 space-y-3 text-sm">
            <Row label="Employee ID" value={profile.employeeId} />
            <Row label="Email" value={profile.email} />
            <Row label="Department" value={profile.department || "—"} />
            <Row label="Designation" value={profile.designation || "—"} />
            <Row
              label="Date of joining"
              value={profile.dateOfJoining ? new Date(profile.dateOfJoining).toLocaleDateString() : "—"}
            />
          </dl>

          <p className="eyebrow mt-6">Documents</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-500">
            {profile.documents.length === 0 && <li className="text-ink-300">No documents on file.</li>}
            {profile.documents.map((d, i) => (
              <li key={i} className="truncate">{d}</li>
            ))}
          </ul>
        </div>

        <div className="card lg:col-span-2">
          <p className="eyebrow">Editable details</p>
          <p className="mt-1 text-xs text-ink-300">You can update your contact info yourself. Other details are managed by HR.</p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="field-label" htmlFor="phone">Phone</label>
              <input
                id="phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="field-input"
                placeholder="+1 555 000 1234"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="address">Address</label>
              <textarea
                id="address"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="field-input"
                rows={3}
                placeholder="Street, city, state, zip"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="profilePicture">Profile picture URL</label>
              <input
                id="profilePicture"
                value={form.profilePicture}
                onChange={(e) => setForm((f) => ({ ...f, profilePicture: e.target.value }))}
                className="field-input"
                placeholder="https://…"
              />
            </div>

            {error && <p className="rounded-card bg-rose-light px-3 py-2 text-sm text-rose">{error}</p>}
            {message && <p className="rounded-card bg-teal-light px-3 py-2 text-sm text-teal-dark">{message}</p>}

            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-line pb-2 last:border-0 last:pb-0">
      <dt className="text-ink-300">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}
