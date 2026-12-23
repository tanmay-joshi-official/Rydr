# Rydr Frontend Foundation

Next.js App Router frontend with shared authentication context, API client, route guards, and role-aware customer, driver, and admin shells.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Run `npm install`.
3. Run `npm run dev`.

The frontend expects the backend at `NEXT_PUBLIC_API_URL` (default `http://localhost:4000/api`).

## Foundation behavior

- `/login` authenticates with the backend.
- `/dashboard` redirects to the signed-in user's role home.
- `/customer`, `/driver`, and `/admin` are protected by role guards.
- Authentication persists in browser local storage for this foundation phase.
- The role pages are intentionally placeholders; booking and tracking features are not implemented yet.
