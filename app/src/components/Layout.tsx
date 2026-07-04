import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const employeeLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/profile", label: "Profile" },
  { to: "/attendance", label: "Attendance" },
  { to: "/leave", label: "Leave" },
  { to: "/payroll", label: "Payroll" },
];

const adminLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin/employees", label: "Employees" },
  { to: "/admin/attendance", label: "Attendance" },
  { to: "/admin/leave", label: "Leave approvals" },
  { to: "/admin/payroll", label: "Payroll" },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = user?.role === "admin" ? adminLinks : employeeLinks;

  function handleSignOut() {
    signOut();
    navigate("/sign-in");
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* Mobile topbar */}
      <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 md:hidden">
        <button
          onClick={() => setOpen(true)}
          className="rounded-card border border-line p-2 text-ink"
          aria-label="Open menu"
        >
          <BarsIcon />
        </button>
        <Logo />
        <div className="w-9" />
      </div>

      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-line bg-ink-900 p-5 text-paper transition-transform md:static md:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="mb-8 flex items-center justify-between">
            <Logo light />
            <button
              onClick={() => setOpen(false)}
              className="text-paper/60 md:hidden"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-card px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-paper text-ink"
                      : "text-paper/70 hover:bg-white/5 hover:text-paper"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-10 border-t border-white/10 pt-5">
            <p className="truncate text-sm font-semibold text-paper">{user?.name}</p>
            <p className="truncate text-xs text-paper/50">{user?.designation || (user?.role === "admin" ? "HR Officer" : "Employee")}</p>
            <button onClick={handleSignOut} className="mt-4 text-sm font-semibold text-amber hover:text-amber-dark">
              Log out
            </button>
          </div>
        </aside>

        {open && (
          <div
            className="fixed inset-0 z-30 bg-ink-900/40 md:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="min-h-screen flex-1 px-5 py-8 md:px-10">{children}</main>
      </div>
    </div>
  );
}

function Logo({ light }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="15" fill={light ? "#F3F4F1" : "#16213E"} />
        <path
          d="M16 8v8l6 3"
          stroke={light ? "#16213E" : "#F2A93B"}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span className={`font-display text-lg font-semibold ${light ? "text-paper" : "text-ink"}`}>
        TechWave
      </span>
    </div>
  );
}

function BarsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
    </svg>
  );
}
