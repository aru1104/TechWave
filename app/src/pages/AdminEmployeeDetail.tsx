import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { api, getApiErrorMessage } from "../lib/api";
import type { User } from "../types";

export default function AdminEmployeeDetail() {
  const { id } = useParams();
  const [employee, setEmployee] = useState<User | null>(null);
  const [form, setForm] = useState({
    name: "",
    designation: "",
    department: "",
    dateOfJoining: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/employees/${id}`)
      .then(({ data }) => {
        const u: User = data.user;
        setEmployee(u);
        setForm({
          name: u.name,
          designation: u.designation || "",
          department: u.department || "",
          dateOfJoining: u.dateOfJoining ? u.dateOfJoining.slice(0, 10) : "",
          phone: u.phone || "",
          address: u.address || "",
        });
      })
      .catch((err) => setError(getApiErrorMessage(err)));
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch(`/employees/${id}`, form);
      setEmployee(data.user);
      setMessage("Employee record updated");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!employee) {
    return (
      <Layout>
        <p className="text-sm text-ink-300">Loading employee…</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <Link to="/admin/employees" className="text-sm font-semibold text-teal-dark hover:underline">
        ← All employees
      </Link>
      <p className="eyebrow mt-3">Manage employee</p>
      <h1 className="mt-1 text-2xl font-semibold">{employee.name}</h1>
      <p className="mt-1 text-sm text-ink-300">{employee.employeeId} · {employee.email}</p>

      <div className="card mt-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="name">Full name</label>
            <input id="name" className="field-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="field-label" htmlFor="designation">Designation</label>
            <input id="designation" className="field-input" value={form.designation} onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))} placeholder="Software Engineer" />
          </div>
          <div>
            <label className="field-label" htmlFor="department">Department</label>
            <input id="department" className="field-input" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} placeholder="Engineering" />
          </div>
          <div>
            <label className="field-label" htmlFor="dateOfJoining">Date of joining</label>
            <input id="dateOfJoining" type="date" className="field-input" value={form.dateOfJoining} onChange={(e) => setForm((f) => ({ ...f, dateOfJoining: e.target.value }))} />
          </div>
          <div>
            <label className="field-label" htmlFor="phone">Phone</label>
            <input id="phone" className="field-input" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="address">Address</label>
            <textarea id="address" rows={2} className="field-input" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>

          {error && <p className="sm:col-span-2 rounded-card bg-rose-light px-3 py-2 text-sm text-rose">{error}</p>}
          {message && <p className="sm:col-span-2 rounded-card bg-teal-light px-3 py-2 text-sm text-teal-dark">{message}</p>}

          <div className="sm:col-span-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </div>

      <p className="mt-4 text-sm text-ink-300">
        To update salary structure, use <Link to="/admin/payroll" className="font-semibold text-teal-dark hover:underline">Payroll</Link>.
      </p>
    </Layout>
  );
}
