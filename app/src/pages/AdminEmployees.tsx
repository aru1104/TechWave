import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { api, getApiErrorMessage } from "../lib/api";
import type { User } from "../types";

export default function AdminEmployees() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/employees")
      .then(({ data }) => setEmployees(data.employees))
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  const filtered = employees.filter((e) =>
    [e.name, e.employeeId, e.department, e.email].join(" ").toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Layout>
      <p className="eyebrow">Admin</p>
      <h1 className="mt-1 text-2xl font-semibold">Employees</h1>
      <p className="mt-1 text-sm text-ink-300">{employees.length} people at TechWave</p>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, ID, department…"
        className="field-input mt-5 max-w-sm"
      />

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}

      <div className="card mt-5 overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-300">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Employee ID</th>
              <th className="px-4 py-3 font-semibold">Department</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e._id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium text-ink">{e.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-ink-500">{e.employeeId}</td>
                <td className="px-4 py-3 text-ink-500">{e.department || "—"}</td>
                <td className="px-4 py-3 capitalize text-ink-500">{e.role}</td>
                <td className="px-4 py-3 text-right">
                  <Link to={`/admin/employees/${e._id}`} className="text-sm font-semibold text-teal-dark hover:underline">
                    Manage →
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-ink-300">No employees match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
