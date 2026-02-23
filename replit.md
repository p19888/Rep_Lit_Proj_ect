# Securiport Medical Tracker

A professional aviation-security themed web application for Securiport (SL) Limited to track employee medical expenses against allowance thresholds.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + TailwindCSS + shadcn/ui + wouter (routing) + TanStack Query
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Passport.js (local strategy) + express-session stored in PostgreSQL

## Key Features

- Role-based auth: admin and employee roles
- Forced password change on first login
- Security question-based self-service password reset
- Admin dashboard: CRUD employees, manage medical records, record salary deductions
- Employee portal: view own records, dependants, salary deductions
- Each employee has exactly 3 dependants (auto-created), medical records can belong to employee or a dependant
- Salary deduction tracking when expenses exceed threshold
- All amounts stored in cents (integer), displayed as SLL (Sierra Leone Leone)

## Database Tables

- `users` — employees and admins
- `dependants` — 3 per employee (Dependant 1/2/3, renameable)
- `medical_records` — with nullable `dependant_id` FK; null = employee's own record
- `salary_deductions` — per-month deductions linked to an employee
- `session` — express-session store

## Amount Handling

All currency amounts are stored as **integer cents** (multiply by 100 on save, divide by 100 for display). Currency displayed as SLL.

## Workflows

- `Start application` — runs `npm run dev` (Express + Vite on port 5000)
