interface WorkdayRibbonProps {
  checkIn?: string | null;
  checkOut?: string | null;
  compact?: boolean;
}

function hoursFromMidnight(iso: string): number {
  const d = new Date(iso);
  return d.getHours() + d.getMinutes() / 60;
}

export default function WorkdayRibbon({ checkIn, checkOut, compact }: WorkdayRibbonProps) {
  const start = checkIn ? hoursFromMidnight(checkIn) : null;
  const end = checkOut ? hoursFromMidnight(checkOut) : start !== null ? Math.min(start + 8, 24) : null;

  const ticks = [0, 3, 6, 9, 12, 15, 18, 21, 24];

  return (
    <div className={compact ? "w-full" : "w-full max-w-xl"}>
      <div className="relative h-8 w-full overflow-hidden rounded-full bg-ink-900/95">
        {/* hour ticks */}
        <div className="absolute inset-0 flex">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="flex-1 border-r border-white/5 last:border-r-0" />
          ))}
        </div>

        {/* active band: time on the clock */}
        {start !== null && end !== null && (
          <div
            className="absolute top-0 h-full rounded-full bg-amber"
            style={{
              left: `${(start / 24) * 100}%`,
              width: `${Math.max(((end - start) / 24) * 100, 1.5)}%`,
            }}
          />
        )}

        {/* now marker */}
        <NowMarker />
      </div>
      {!compact && (
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-ink-300">
          {ticks.map((h) => (
            <span key={h}>{h === 0 || h === 24 ? "12a" : h === 12 ? "12p" : h > 12 ? `${h - 12}p` : `${h}a`}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function NowMarker() {
  const now = new Date();
  const pos = ((now.getHours() + now.getMinutes() / 60) / 24) * 100;
  return (
    <div
      className="absolute top-0 h-full w-px bg-teal-light/80"
      style={{ left: `${pos}%` }}
      title="Now"
    />
  );
}
