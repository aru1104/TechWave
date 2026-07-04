import { useMemo, useState } from "react";
import type { AttendanceStatus } from "../types";

const DOT_COLOR: Record<AttendanceStatus, string> = {
  present: "bg-teal",
  absent: "bg-rose",
  "half-day": "bg-amber",
  leave: "bg-ink-300",
};

function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

interface MonthCalendarProps {
  markers?: Record<string, AttendanceStatus>;
  selectable?: boolean;
  selectedRange?: { start: string; end: string } | null;
  onRangeChange?: (range: { start: string; end: string }) => void;
}

export default function MonthCalendar({
  markers = {},
  selectable = false,
  selectedRange = null,
  onRangeChange,
}: MonthCalendarProps) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [pendingStart, setPendingStart] = useState<string | null>(null);

  const days = useMemo(() => buildMonthGrid(cursor), [cursor]);

  function handleClick(dateStr: string) {
    if (!selectable || !onRangeChange) return;

    if (!pendingStart) {
      setPendingStart(dateStr);
      onRangeChange({ start: dateStr, end: dateStr });
      return;
    }

    const start = pendingStart < dateStr ? pendingStart : dateStr;
    const end = pendingStart < dateStr ? dateStr : pendingStart;
    onRangeChange({ start, end });
    setPendingStart(null);
  }

  function isInRange(dateStr: string): boolean {
    if (!selectedRange) return false;
    return dateStr >= selectedRange.start && dateStr <= selectedRange.end;
  }

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(shiftMonth(cursor, -1))}
          className="rounded-card border border-line px-2.5 py-1.5 text-sm text-ink-500 hover:border-ink-300"
          aria-label="Previous month"
        >
          ←
        </button>
        <p className="font-display text-sm font-semibold text-ink">
          {cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </p>
        <button
          type="button"
          onClick={() => setCursor(shiftMonth(cursor, 1))}
          className="rounded-card border border-line px-2.5 py-1.5 text-sm text-ink-500 hover:border-ink-300"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-300">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map(({ date, inMonth }) => {
          const key = toKey(date);
          const marker = markers[key];
          const selected = isInRange(key);
          const isPendingStart = pendingStart === key;

          return (
            <button
              key={key}
              type="button"
              disabled={!selectable}
              onClick={() => handleClick(key)}
              className={[
                "relative flex h-10 flex-col items-center justify-center rounded-card text-sm transition",
                inMonth ? "text-ink" : "text-ink-100",
                selectable ? "cursor-pointer hover:bg-paper-dim" : "cursor-default",
                selected ? "bg-amber-light" : "",
                isPendingStart ? "ring-2 ring-amber" : "",
              ].join(" ")}
            >
              {date.getDate()}
              {marker && (
                <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${DOT_COLOR[marker]}`} />
              )}
            </button>
          );
        })}
      </div>

      {!selectable && (
        <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-4 text-xs text-ink-300">
          <Legend color="bg-teal" label="Present" />
          <Legend color="bg-rose" label="Absent" />
          <Legend color="bg-amber" label="Half-day" />
          <Legend color="bg-ink-300" label="Leave" />
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function shiftMonth(d: Date, delta: number): Date {
  const copy = new Date(d);
  copy.setMonth(copy.getMonth() + delta);
  return copy;
}

function buildMonthGrid(monthStart: Date): { date: Date; inMonth: boolean }[] {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  return Array.from({ length: 42 }).map((_, i) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + i);
    return { date, inMonth: date.getMonth() === month };
  });
}
