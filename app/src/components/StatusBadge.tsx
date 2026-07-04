const STYLES: Record<string, string> = {
  present: "bg-teal-light text-teal-dark",
  approved: "bg-teal-light text-teal-dark",
  absent: "bg-rose-light text-rose",
  rejected: "bg-rose-light text-rose",
  "half-day": "bg-amber-light text-amber-dark",
  pending: "bg-amber-light text-amber-dark",
  leave: "bg-ink-100 text-ink-500",
};

export default function StatusBadge({ status }: { status: string }) {
  const style = STYLES[status] || "bg-ink-100 text-ink-500";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${style}`}
    >
      {status}
    </span>
  );
}
