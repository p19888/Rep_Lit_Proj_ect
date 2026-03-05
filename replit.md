# Securiport Medical Tracker

A professional aviation-security themed web application for Securiport (SL) Limited to track employee medical expenses against allowance thresholds.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + TailwindCSS + shadcn/ui + wouter (routing) + TanStack Query
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Passport.js (local strategy) + express-session stored in PostgreSQL
- **Email**: Nodemailer (SMTP-based, env vars: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, SMTP_SECURE)

## Key Features

- Role-based auth: admin and employee roles
- Forced password change on first login
- Security question-based self-service password reset
- Admin dashboard: CRUD employees, manage medical records, record salary deductions
- Admin report page: medical utilization overview with threshold status, deduction tracking, date range period filter, PDF/print export
- Employee report page: personal medical report with date range filter and PDF/print export
- Email notifications: automatic email when employee medical spending reaches threshold (only for current/future records, not historical)
- Historical data entry: medical records can be created with dates back to 2012; past records do not trigger email notifications
- Employee email management: admin can set/update employee email addresses
- Employee portal: view own records, dependants, salary deductions
- Each employee has exactly 5 dependants (auto-created), medical records can belong to employee or a dependant
- Salary deduction tracking when expenses exceed threshold
- All amounts stored in cents (integer), displayed as SLL (Sierra Leone Leone)
- CSV export of medical utilization report

## Database Tables

- `users` — employees and admins (includes `email` and `threshold_notified` fields)
- `dependants` — 5 per employee (Dependant 1-5, renameable)
- `medical_records` — with nullable `dependant_id` FK; null = employee's own record
- `salary_deductions` — per-month deductions linked to an employee
- `session` — express-session store

## Default Credentials

- Admin: username `admin`, password `SecuriportAdmin@123`
- Employee default: `Securiport@123` (forced change on first login)

## Amount Handling

All currency amounts are stored as **integer cents** (multiply by 100 on save, divide by 100 for display). Currency displayed as SLL.

## API Routes

- `GET /api/admin/report?from=YYYY-MM-DD&to=YYYY-MM-DD` — Admin report with medical utilization and deduction status per employee (optional date range filter)
- `GET /api/employee/report?from=YYYY-MM-DD&to=YYYY-MM-DD` — Employee self-service report with records and deductions (optional date range filter)
- `PATCH /api/employees/:id` — Update employee details (now includes email field)
- Medical record creation triggers threshold check and email notification

## Email Notification

When a medical record is created and the employee's effective spending reaches/exceeds their threshold:
1. System marks employee as `thresholdNotified = true`
2. If SMTP is configured, sends email warning about threshold being reached
3. If SMTP is not configured, logs the notification to console

## Workflows

- `Start application` — runs `npm run dev` (Express + Vite on port 5000)
