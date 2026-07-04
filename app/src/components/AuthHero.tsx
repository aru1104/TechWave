import WorkdayRibbon from "./WorkdayRibbon";

export default function AuthHero() {
  const today = new Date();
  const checkIn = new Date(today);
  checkIn.setHours(9, 2, 0, 0);
  const checkOut = new Date(today);
  checkOut.setHours(18, 14, 0, 0);

  return (
    <div className="hidden flex-col justify-between bg-ink-900 p-12 text-paper md:flex">
      <div className="flex items-center gap-2">
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" fill="#F3F4F1" />
          <path d="M16 8v8l6 3" stroke="#16213E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        <span className="font-display text-lg font-semibold">TechWave</span>
      </div>

      <div>
        <p className="eyebrow text-teal-light">Human Resource Management</p>
        <h2 className="mt-3 max-w-md font-display text-4xl font-semibold leading-tight">
          Every workday,
          <br /> perfectly aligned.
        </h2>
        <p className="mt-4 max-w-sm text-sm text-paper/60">
          One place to clock in, request time off, and see payroll — for every
          employee and the HR team keeping it all on schedule.
        </p>

        <div className="mt-10">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-paper/40">
            Today · 9:02a – 6:14p
          </p>
          <WorkdayRibbon checkIn={checkIn.toISOString()} checkOut={checkOut.toISOString()} />
        </div>
      </div>

      <p className="font-mono text-xs text-paper/30">TechWave HRMS © {today.getFullYear()}</p>
    </div>
  );
}
