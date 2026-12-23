# Rydr

Mini fleet booking and tracking platform foundation.

## Stack

- Frontend: Next.js App Router, React, JavaScript
- Backend: Node.js, Express, JavaScript
- Database: PostgreSQL on Supabase via Prisma
- Authentication: email/password with bcrypt and JWT

## Project structure

- `Frontend/`: role-aware Next.js shell and authentication flow
- `Backend/`: Express API, Prisma models, migration, seed data, and auth guards

## Architecture

```text
Next.js frontend
      |
      | HTTP + JWT
      v
Express API
      |
      | validation, auth, services
      v
Prisma data access
      |
      v
PostgreSQL on Supabase
```

## Local setup

1. Create a Supabase PostgreSQL database.
2. In `Backend/`, copy `.env.example` to `.env`, set `DATABASE_URL`, `DIRECT_DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN`.
3. Run `npm install`, `npm run prisma:generate`, `npm run prisma:deploy`, and `npm run prisma:seed`.
4. Start the backend with `npm run dev`.
5. In `Frontend/`, copy `.env.example` to `.env.local`, run `npm install`, and run `npm run dev`.

## Customer, driver, and admin flow scope

This phase includes customer booking creation, my-bookings list, booking detail, customer ownership checks, pre-start cancellation, status history, safe duplicate-submit handling, driver available/assigned ride lists, atomic ride acceptance, lifecycle-only status updates, admin metrics, booking filters, and an admin dashboard table.
