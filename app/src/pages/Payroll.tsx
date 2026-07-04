import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api, getApiErrorMessage } from "../lib/api";
import type { SalaryStructure } from "../types";

export default function Payroll() {
  const [salary, setSalary] = useState<SalaryStructure | null>(null);
  const [net, setNet] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/payroll/me")
      .then(({ data }) => {
        setSalary(data.salary);
        setNet(data.net);
      })
      .catch((err) => setError(getApiErrorMessage(err)));
  }, []);

  return (
    <Layout>
      <p className="eyebrow">Payroll</p>
      <h1 className="mt-1 text-2xl font-semibold">Your salary structure</h1>
      <p className="mt-1 text-sm text-ink-300">Read-only. Contact HR for any corrections.</p>

      {error && <p className="mt-4 text-sm text-rose">{error}</p>}

      {salary && (
        <div className="card mt-6 max-w-md">
          <Row label="Basic" value={salary.basic} />
          <Row label="HRA" value={salary.hra} />
          <Row label="Allowances" value={salary.allowances} />
          <Row label="Deductions" value={-salary.deductions} negative />
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="font-display text-sm font-semibold text-ink">Net pay</span>
            <span className="font-display text-xl font-semibold text-teal-dark">${net.toLocaleString()}</span>
          </div>
        </div>
      )}
    </Layout>
  );
}

function Row({ label, value, negative }: { label: string; value: number; negative?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-line py-2.5 text-sm last:border-0">
      <span className="text-ink-300">{label}</span>
      <span className={`font-mono ${negative ? "text-rose" : "text-ink"}`}>
        {negative ? "-" : ""}${Math.abs(value).toLocaleString()}
      </span>
    </div>
  );
}
