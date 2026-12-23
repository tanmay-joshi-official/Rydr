# Rydr - Mini Fleet Booking and Tracking Platform

Rydr is a full-stack mini fleet platform. Customers create and track ride requests, drivers accept and advance rides, and administrators monitor filtered operational data.

## Technology stack

- Frontend: Next.js App Router, React, JavaScript, CSS
- Backend: Node.js, Express, JavaScript
- Database: PostgreSQL on Supabase through Prisma
- Authentication: bcrypt password hashes and signed JWTs
- Validation: Zod
- Testing: Node.js built-in test runner
- Deployment: Docker and Docker Compose

## Project structure

```text
Rydr/
├── Backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   └── test/
├── Frontend/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── context/
│       └── lib/
└── docker-compose.yml
```

## Architecture

```text
Browser
  |
  | Login, booking, driver, admin requests
  v
Next.js frontend
  |
  | HTTP + Bearer JWT
  v
Express API
  |
  | Authentication, role guards, validation,
  | services, lifecycle rules
  v
Prisma data access
  |
  v
PostgreSQL on Supabase
```

The frontend stores the JWT in browser local storage for this assignment. The backend verifies the JWT and role on every protected request.

## Environment variables

### Backend (`Backend/.env`)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase runtime connection. Use the transaction pooler on port 6543 if available. |
| `DIRECT_DATABASE_URL` | Migration connection. Use the Supabase session pooler on port 5432. |
| `JWT_SECRET` | Secret of at least 32 characters used to sign JWTs. |
| `JWT_EXPIRES_IN` | JWT lifetime, for example `1h`. |
| `PORT` | API port. Default: `4000`. |
| `CORS_ORIGIN` | Allowed frontend origin, for example `http://localhost:3000`. |

### Frontend (`Frontend/.env.local`)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | API base URL, for example `http://localhost:4000/api`. |

Never commit real credentials or secret keys.

## Local setup

### 1. Create the Supabase database

Create a PostgreSQL project in Supabase. Copy the database connection details.

- `DATABASE_URL`: runtime URL, normally the transaction pooler.
- `DIRECT_DATABASE_URL`: migration URL, normally the session pooler on port 5432.

The project migrations create the PostgreSQL enums, tables, foreign keys, and indexes programmatically. Do not create tables manually in Supabase.

### 2. Configure and start the backend

```powershell
cd Backend
Copy-Item .env.example .env
npm install
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run dev
```

The API runs at `http://localhost:4000`.

### 3. Configure and start the frontend

In a second terminal:

```powershell
cd Frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`.

## Docker deployment

The repository includes Dockerfiles and a Compose file. Configure `Backend/.env`, then run:

```powershell
docker compose up --build
```

The backend container runs migrations before starting. The frontend container uses a standalone Next.js build. The browser-facing API URL is `http://localhost:4000/api` in the Compose configuration.

For a hosted deployment, set the frontend build argument to the public API URL and configure `CORS_ORIGIN` to the public frontend origin.

## Test credentials

The seed command creates these accounts:

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@rydr.local` | `Customer123!` |
| Driver | `driver@rydr.local` | `Driver123!` |
| Admin | `admin@rydr.local` | `Admin123!` |

The login page also provides clickable demo-account cards.

## Tests

Run:

```powershell
cd Backend
npm test
```

The test suite covers:

- Valid and invalid booking validation
- Booking creation and initial history
- Role restrictions
- Customer ownership/access control
- Duplicate acceptance prevention
- Supported and invalid lifecycle transitions
- Pre-start cancellation rules
- Completed-ride revenue calculation

## API documentation

All protected endpoints require `Authorization: Bearer <jwt>`.

### Authentication

`POST /api/auth/login`

Request:

```json
{
  "email": "customer@rydr.local",
  "password": "Customer123!"
}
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

### Customer APIs

- `POST /api/rides`: create a booking. Body: `pickup`, `destination`, ISO `requestedAt`, optional `notes`. Optional `Idempotency-Key` header.
- `GET /api/rides`: list the signed-in customer's bookings.
- `GET /api/rides/:id`: get an owned booking, assigned driver, and status history.
- `POST /api/rides/:id/cancel`: cancel before the ride starts.

Successful create/list/detail responses use `{ "ride": {...} }` or `{ "rides": [...] }`. Ride objects include `id`, `customerId`, `driverId`, `pickup`, `destination`, `notes`, `estimatedDistance`, `estimatedFare`, `status`, `requestedAt`, `createdAt`, `updatedAt`, and optional `driver`/`statusHistory`.

### Driver APIs

- `GET /api/rides/available`: list `REQUESTED` rides.
- `POST /api/rides/:id/accept`: atomically accept a requested ride.
- `GET /api/rides/assigned`: list assigned rides.
- `PATCH /api/rides/:id/status`: body `{ "status": "DRIVER_ARRIVING" | "STARTED" | "COMPLETED" }`.

Accept and status responses use `{ "ride": {...} }`. Available and assigned list responses use `{ "rides": [...] }`.

### Admin APIs

- `GET /api/admin/metrics`: metrics and filtered rides.
- Optional query parameters: `status`, `driverId`, `customerId`, `date` (`YYYY-MM-DD`).

The response shape is:

```json
{
  "metrics": {
    "totalRides": 0,
    "requestedRides": 0,
    "activeRides": 0,
    "completedRides": 0,
    "cancelledRides": 0,
    "completedRevenue": 0
  },
  "rides": [],
  "filterOptions": {
    "drivers": [],
    "customers": []
  }
}
```

Metrics are global. The `rides` array reflects the requested filters.

### Error responses

Errors use:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Readable message",
    "details": {}
  }
}
```

Typical statuses:

- `400`: validation failure
- `401`: missing, invalid, or expired token
- `403`: role not allowed
- `404`: booking or route not found
- `409`: duplicate acceptance, invalid transition, or cancellation conflict
- `500`: unexpected server error

## Database design and indexes

Prisma models:

- `User`: ID, name, email, password hash, role
- `Ride`: customer, optional driver, route, distance/fare, status, requested time, timestamps, notes, idempotency key
- `RideStatusHistory`: ride, previous/new status, changed-by user, timestamp

Indexes support:

- User role filtering
- Ride status and requested-time queries
- Customer and driver ride lookup
- Status-history lookup by ride and timestamp
- Unique email and idempotency key enforcement

Duplicate acceptance is prevented by a conditional transaction update requiring `status = REQUESTED` and `driverId = null`. Status updates are conditional on the existing status and assigned driver.

## Assumptions

- Estimated distance is deterministic mock data derived from pickup/destination text.
- Fare is `50 + estimated distance * 12` in INR.
- Requested pickup time is supplied by the customer and stored as an ISO date.
- JWTs are stored in browser local storage for this assignment.
- Supabase is external PostgreSQL; no local database container is required.
- The customer can cancel in `REQUESTED`, `ACCEPTED`, or `DRIVER_ARRIVING`.

## Known limitations

- No real map, geocoding, or live driver location.
- No payment processing, notifications, OTP, or WebSocket updates.
- Customer status updates use polling every 10 seconds.
- No pagination or server-side table pagination.
- JWT logout is local-only; tokens are not revoked.
- Runtime frontend auth is browser-local and not server-side session validation.
- Docker Compose uses localhost API URLs for browser requests.
