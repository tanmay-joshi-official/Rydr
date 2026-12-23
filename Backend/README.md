# Rydr Backend Foundation

Node.js/Express API with Prisma and PostgreSQL on Supabase.

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `DIRECT_DATABASE_URL`, and a JWT secret of at least 32 characters.
2. Run `npm install`.
3. Run `npm run prisma:generate`.
4. Run `npm run prisma:deploy`.
5. Run `npm run prisma:seed`.
6. Run `npm run dev`.

`DATABASE_URL` can use Supabase's transaction pooler on port 6543. `DIRECT_DATABASE_URL` should use the session pooler on port 5432 so Prisma migrations do not hang.

The API exposes health, login, and customer-only booking endpoints.

## Seed accounts

- Customer: `customer@rydr.local` / `Customer123!`
- Driver: `driver@rydr.local` / `Driver123!`
- Admin: `admin@rydr.local` / `Admin123!`

## Database model

Prisma models define `User`, `Ride`, and `RideStatusHistory`. The migration creates PostgreSQL enums and tables with indexes for role, ride status, customer, driver, requested time, and history lookup.

## API

### POST /api/auth/login

Request:

```json
{ "email": "customer@rydr.local", "password": "Customer123!" }
```

Response:

```json
{
  "token": "<jwt>",
  "user": {
    "id": "<uuid>",
    "name": "Demo Customer",
    "email": "customer@rydr.local",
    "role": "CUSTOMER"
  }
}
```

Errors use a centralized `{ "error": { "code", "message", "details" } }` shape. Invalid credentials return `401`, validation errors return `400`, forbidden roles return `403`, missing bookings return `404`, and invalid cancellation or idempotency conflicts return `409`.

### Customer booking endpoints

All endpoints require `Authorization: Bearer <jwt>` and a `CUSTOMER` role.

- `POST /api/rides` creates a booking. Request body: `pickup`, `destination`, ISO `requestedAt`, and optional `notes`. Send an `Idempotency-Key` header to make retries return the original booking.
- `GET /api/rides` lists the signed-in customer's bookings.
- `GET /api/rides/:id` returns one owned booking with assigned driver and status history.
- `POST /api/rides/:id/cancel` cancels a booking in `REQUESTED`, `ACCEPTED`, or `DRIVER_ARRIVING`.

The backend generates the UUID booking ID, creation timestamp, initial `REQUESTED` status, mock estimated distance, and fare (`50 + distance * 12`). It writes an initial history record and records cancellation as a status change.

### Driver ride endpoints

All endpoints require `Authorization: Bearer <jwt>` and a `DRIVER` role.

- `GET /api/rides/available` lists `REQUESTED` rides not yet assigned.
- `POST /api/rides/:id/accept` atomically assigns the ride to the driver and changes it to `ACCEPTED`.
- `GET /api/rides/assigned` lists rides assigned to the signed-in driver.
- `PATCH /api/rides/:id/status` updates the status. The body is `{ "status": "DRIVER_ARRIVING" | "STARTED" | "COMPLETED" }`.

Acceptance uses a conditional `updateMany` so concurrent drivers can only assign one ride. Status updates are also conditional on the current status and assigned driver. Every successful change writes a history record.

### Admin metrics endpoint

`GET /api/admin/metrics` requires `Authorization: Bearer <jwt>` and an `ADMIN` role.

Optional query parameters:

- `status`: `REQUESTED`, `ACCEPTED`, `DRIVER_ARRIVING`, `STARTED`, `COMPLETED`, or `CANCELLED`
- `driverId`: UUID of a driver
- `customerId`: UUID of a customer
- `date`: booking creation date in `YYYY-MM-DD` format

The response contains filtered `metrics`, filtered `rides`, and `filterOptions` with available drivers and customers. Metrics include total rides, requested rides, active rides, completed rides, cancelled rides, and completed-ride revenue.

## Tests

Run `npm test` for validation, fare, cancellation-rule, ownership, lifecycle, and revenue tests.
