import { FormEvent, useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api, getApiErrorMessage } from "../lib/api";
import type { PayrollEntry, SalaryStructure } from "../types";

export default function AdminPayroll() {
  const [payroll, setPayroll] = useState<PayrollEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SalaryStructure>({ basic: 0, hra: 0, allowances: 0, deductions: 0 });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/payroll");
      setPayroll(data.payroll);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(entry: PayrollEntry) {
    setEditingId(entry.employee.id);
    setForm(entry.salary);
    setMessage("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setError("");
    setMessage("");
    try {
      await api.patch(`/payroll/${editingId}`, form);
      setMessage("Salary structure updated");
      setEditingId(null);
      load();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <Layout>
      <p className="eyebrow">Admin</p>
      <h1 className="mt-1 text-2xl font-semibold">Payroll</h1>
      <p className="mt-1 text-sm text-ink-300">Update salary structures and keep payroll accurate.</p>

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}
      {message && <p className="mt-4 text-sm text-teal-dark">{message}</p>}

      <div className="card mt-5 overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-300">
              <th className="px-4 py-3 font-semibold">Employee</th>
              <th className="px-4 py-3 font-semibold">Basic</th>
              <th className="px-4 py-3 font-semibold">HRA</th>
              <th className="px-4 py-3 font-semibold">Allowances</th>
              <th className="px-4 py-3 font-semibold">Deductions</th>
              <th className="px-4 py-3 font-semibold">Net</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {payroll.map((p) => (
              <tr key={p.employee.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium text-ink">{p.employee.name}<br /><span className="font-mono text-xs text-ink-300">{p.employee.employeeId}</span></td>
                <td className="px-4 py-3 font-mono text-ink-500">${p.salary.basic.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-ink-500">${p.salary.hra.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-ink-500">${p.salary.allowances.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono text-ink-500">${p.salary.deductions.toLocaleString()}</td>
                <td className="px-4 py-3 font-mono font-semibold text-teal-dark">${p.net.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => startEdit(p)} className="text-sm font-semibold text-teal-dark hover:underline">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {payroll.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-ink-300">No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editingId && (
        <div className="card mt-5 max-w-md">
          <p className="eyebrow">Update salary structure</p>
          <form onSubmit={handleSubmit} className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Basic" value={form.basic} onChange={(v) => setForm((f) => ({ ...f, basic: v }))} />
            <Field label="HRA" value={form.hra} onChange={(v) => setForm((f) => ({ ...f, hra: v }))} />
            <Field label="Allowances" value={form.allowances} onChange={(v) => setForm((f) => ({ ...f, allowances: v }))} />
            <Field label="Deductions" value={form.deductions} onChange={(v) => setForm((f) => ({ ...f, deductions: v }))} />
            <div className="col-span-2 flex gap-2">
              <button type="submit" className="btn-primary">Save</button>
              <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <input
        type="number"
        min={0}
        className="field-input"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
