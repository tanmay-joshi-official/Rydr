# Rydr Frontend Customer Flow

Next.js App Router frontend with shared authentication context, API client, route guards, and role-aware customer, driver, and admin shells.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Run `npm install`.
3. Run `npm run dev`.

The frontend expects the backend at `NEXT_PUBLIC_API_URL` (default `http://localhost:4000/api`).

## Customer behavior

- `/login` authenticates with the backend.
- `/dashboard` redirects to the signed-in user's role home.
- `/customer`, `/driver`, and `/admin` are protected by role guards.
- Authentication persists in browser local storage for this foundation phase.
- `/customer` provides the booking form and current customer's booking list.
- `/customer/rides/:id` shows current status, assigned driver, fare, details, status history, and cancellation controls.
- The detail page polls every 10 seconds until a ride is completed or cancelled.
- Duplicate form submits are blocked in the UI, and retries reuse an idempotency key.
- `/driver` shows available requested rides and assigned rides.
- Drivers can accept one available ride and advance it through `DRIVER_ARRIVING`, `STARTED`, and `COMPLETED`.
- Driver actions display loading, success, error, and empty states.
- `/admin` shows summary cards, status/driver/customer/date filters, a bookings table, and expandable booking/driver details.
