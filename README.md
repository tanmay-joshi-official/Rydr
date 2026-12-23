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
2. In `Backend/`, copy `.env.example` to `.env`, set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGIN`.
3. Run `npm install`, `npm run prisma:generate`, `npm run prisma:deploy`, and `npm run prisma:seed`.
4. Start the backend with `npm run dev`.
5. In `Frontend/`, copy `.env.example` to `.env.local`, run `npm install`, and run `npm run dev`.

## Foundation scope

This phase includes the database foundation, JWT login API, role guards, validation, centralized errors, seed users, frontend auth flow, route protection, and role-aware shell. Ride creation, acceptance, status transitions, and admin metrics remain for later phases.
