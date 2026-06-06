# EDU Platform — Education Management System

Full-stack education platform with 4 role-based dashboards (Super Admin, Admin, Faculty, Student),
EMI payment tracking with overdue alerts, batch allocation with capacity & notifications,
attendance & assessment analytics with interactive charts, daily logs with Excel day-plan
comparison, faculty skill-up CRUD, and student feedback.

**Stack:** Node.js/Express + MySQL + React (Vite) + Chart.js + Context API + JWT auth + Nodemailer.

## Directory

```
edu-platform/
├── backend/        Node.js + Express API
├── frontend/       React (Vite) SPA
├── database.sql    Full schema + seed data
└── README.md
```

## Setup

### 1. Database
```bash
mysql -u root -p < database.sql
```
This creates `edu_platform` DB, all tables, and seed data with 4 demo users.

### 2. Backend
```bash
cd backend
cp .env.example .env     # edit DB creds, JWT_SECRET, optional SMTP
npm install
npm start                # runs on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev              # runs on http://localhost:5173
```

Vite proxies `/api` → `http://localhost:5000`. Open `http://localhost:5173` in your browser.

## Demo Accounts (password: `password123`)

| Role | Email |
|---|---|
| Super Admin | superadmin@edu.com |
| Admin | admin@edu.com |
| Faculty | faculty@edu.com |
| Student | student@edu.com |

## Features

### Super Admin
- Full Faculty CRUD (incl. skills, attendance windows, performance fields)
- Plots: Payment Outstanding, Attendance Deviation, Batch Availability, Trending Courses
- Faculty performance + Student performance views
- Real-time overdue EMI badge & toast notifications

### Admin
- All Super Admin plots
- Student CRUD (email, mobile, course, start/end dates) with validation
- Payment system: full payment OR EMI plan — auto-generates EMI dates capped at course duration
- Red-flag overdue EMIs, send email reminder via SMTP, popup toast on dashboard
- Overdue counter on dashboard
- Batch CRUD + batch allocation (capacity ≤10) — auto-emails student & faculty
- Batch status badges: active (green), progress (amber), extended (red w/ remarks)

### Faculty
- KPIs: batches, active/extended students, placed
- Charts: Top scorers, top attenders, status breakdown
- Mark attendance (present/absent + hours) — auto-recalculates attendance %
- Daily logs (date, day#, topics)
- Day plan: upload Excel (`day_number`, `topics`) → auto-comparison with actual
- Assessment entry + student performance trend
- Skill-up CRUD (name, dates, level, ready-to-teach, notes/PPT availability)

### Student
- Profile view with attendance %, marks, payment history
- Assessment report with trend chart
- Feedback form (faculty/course/classroom satisfaction 1-5)

## Notes
- JWT auth with role-based route guards (no Redux — Context API)
- All forms validated client-side; server validates required fields
- Toast notifications via react-toastify (overdue EMI alerts visible on Admin & Super Admin)
- Email via Nodemailer SMTP — leave `SMTP_USER` empty to skip sending (logged to console)
- Charts via Chart.js (lighter than Plotly)

## Production
- Set strong `JWT_SECRET`, configure SMTP, run `npm run build` in `frontend/` and serve via reverse proxy
- Add HTTPS, rate limiting, and bcrypt-only login (remove demo plaintext fallback in `routes/auth.js`)
