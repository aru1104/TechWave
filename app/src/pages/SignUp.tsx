import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, getApiErrorMessage } from "../lib/api";
import AuthHero from "../components/AuthHero";
import type { Role } from "../types";

export default function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    email: "",
    password: "",
    role: "employee" as Role,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/sign-up", form);
      setSuccess(data.message);
      setTimeout(() => navigate("/sign-in"), 2500);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <AuthHero />

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="eyebrow">Create account</p>
          <h1 className="mt-2 text-2xl font-semibold">Join TechWave</h1>
          <p className="mt-1 text-sm text-ink-300">Set up your access to the HRMS.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="field-label" htmlFor="employeeId">Employee ID</label>
                <input
                  id="employeeId"
                  required
                  value={form.employeeId}
                  onChange={(e) => update("employeeId", e.target.value)}
                  className="field-input"
                  placeholder="TW-1042"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="role">Role</label>
                <select
                  id="role"
                  value={form.role}
                  onChange={(e) => update("role", e.target.value as Role)}
                  className="field-input"
                >
                  <option value="employee">Employee</option>
                  <option value="admin">HR / Admin</option>
                </select>
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="name">Full name</label>
              <input
                id="name"
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="field-input"
                placeholder="Jordan Rivera"
              />
            </div>

            <div>
              <label className="field-label" htmlFor="email">Work email</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="field-input"
                placeholder="you@techwave.com"
              />
            </div>

            <div>
              <label className="field-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                className="field-input"
                placeholder="••••••••"
              />
              <p className="mt-1 text-xs text-ink-300">
                8+ characters, with an uppercase letter, a lowercase letter, and a number.
              </p>
            </div>

            {error && (
              <p className="rounded-card bg-rose-light px-3 py-2 text-sm text-rose">{error}</p>
            )}
            {success && (
              <p className="rounded-card bg-teal-light px-3 py-2 text-sm text-teal-dark">{success}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-ink-300">
            Already have an account?{" "}
            <Link to="/sign-in" className="font-semibold text-teal-dark hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
