import { Link } from "react-router-dom";
import type { ReactNode } from "react";

export default function StatCard({
  to,
  label,
  value,
  hint,
  icon,
}: {
  to?: string;
  label: string;
  value?: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  const content = (
    <div className="card flex h-full flex-col justify-between transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        {icon && <span className="text-teal-dark">{icon}</span>}
      </div>
      {value !== undefined && (
        <div className="mt-4 font-display text-3xl font-semibold text-ink">{value}</div>
      )}
      {hint && <p className="mt-1 text-sm text-ink-300">{hint}</p>}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block h-full">
        {content}
      </Link>
    );
  }
  return content;
}
