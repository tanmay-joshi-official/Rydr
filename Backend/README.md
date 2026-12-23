# Rydr Backend Foundation

Node.js/Express API with Prisma and PostgreSQL on Supabase.

## Setup

1. Copy `.env.example` to `.env` and set the Supabase connection string and a JWT secret of at least 32 characters.
2. Run `npm install`.
3. Run `npm run prisma:generate`.
4. Run `npm run prisma:deploy`.
5. Run `npm run prisma:seed`.
6. Run `npm run dev`.

The foundation currently exposes `GET /api/health` and `POST /api/auth/login`.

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

Errors use a centralized `{ "error": { "code", "message", "details" } }` shape. Invalid credentials return `401`, validation errors return `400`, and unknown routes return `404`.
