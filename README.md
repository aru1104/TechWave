# TechWave HRMS

**Every workday, perfectly aligned.**

A Human Resource Management System covering authentication, role-based
dashboards, employee profiles, attendance tracking, leave/time-off management,
and payroll visibility.

## Stack

- **app/** — Frontend: React + Vite + TypeScript + Tailwind CSS + React Router
- **server/** — Backend: Bun + TypeScript + Express + Mongoose (MongoDB)

## Project structure

```
techwave/
├── app/        # frontend (React + Vite + TS + Tailwind)
│   ├── .env.sample
│   └── src/
│       ├── components/   # Layout, calendar, ribbon, badges, guards
│       ├── context/      # AuthContext (session state)
│       ├── lib/          # axios API client
│       ├── pages/        # route-level screens
│       └── types/
├── server/     # backend (Bun + TS + Express + Mongoose)
│   ├── .env.sample
│   └── src/
│       ├── config/       # database connection
│       ├── controllers/  # request handlers
│       ├── middleware/   # auth guard, error handler
│       ├── models/       # User, Attendance, Leave
│       ├── routes/       # /api/* route definitions
│       └── utils/        # JWT + email helpers
└── .gitignore
```

## Getting started

### 1. Backend (`server/`)

```bash
cd server
cp .env.sample .env   # already pre-filled with dev defaults; add your own MongoDB URI
bun install
bun run dev            # starts on http://localhost:5000
```

Requires a running MongoDB instance. Update `MONGODB_URI` in `.env` to point
to your database (local or Atlas). If `SMTP_*` values are left blank, the
verification link is printed to the server console instead of emailed.

### 2. Frontend (`app/`)

```bash
cd app
cp .env.sample .env    # already pre-filled to point at http://localhost:5000/api
npm install
npm run dev             # starts on http://localhost:5173
```

## Environment variables

**server/.env**

| Key | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Frontend origin, used for CORS and email links |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Session token signing |
| `EMAIL_VERIFICATION_SECRET` / `EMAIL_VERIFICATION_EXPIRES_IN` | Sign-up verification token signing |
| `SMTP_*` | Outbound mail for verification emails (optional in dev) |

**app/.env**

| Key | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

## Feature overview

- **Authentication** — sign up (Employee ID, email, password, role), password
  rules, email verification, sign in with JWT session, role-based routing.
- **Dashboards** — employee quick-access cards (profile, attendance, leave,
  logout) with recent activity; admin overview of employees, attendance, and
  pending leave approvals.
- **Profile management** — employees view job/personal details and edit
  contact info; admins edit any employee's full record.
- **Attendance** — check-in/check-out, daily/weekly table view, monthly
  calendar with status markers; admins view/set attendance for anyone.
- **Leave & time-off** — apply by selecting a date range directly on a
  calendar, track pending/approved/rejected status; admins approve or reject
  with comments, which immediately reflects in the employee's attendance.
- **Payroll** — read-only salary breakdown for employees; admins view all
  payroll and update salary structures.

## Notes

- The frontend uses `localStorage` only to persist the JWT auth token — no
  business data is cached client-side.
- `.env` files are committed here for convenience in this sandbox; in a real
  project keep them out of version control (see `.gitignore`) and only commit
  `.env.sample`.
