# Military Asset Management System

A full-stack web application that lets commanders and logistics personnel track the movement, assignment and expenditure of critical assets (vehicles, weapons, ammunition) across multiple bases, with role-based access control and a complete audit trail.

## Live Links

| | URL |
|---|---|
| **Frontend (Vercel)** | https://military-asset-management-system-nu-eight.vercel.app |
| **Backend API (Render)** | https://military-asset-management-system-ozox.onrender.com |


> Note: on the free Render tier the backend sleeps when idle, so the first request can take 30 to 60 seconds.

**Local development URLs**

| | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Prisma Studio (DB viewer) | http://localhost:5555 |

## Login Credentials

| Role | Base | Email | Password |
|---|---|---|---|
| Admin | All bases | `admin@mams.com` | `Admin@123` |
| Base Commander | Bangalore | `commander.blr@mams.com` | `Commander@123` |
| Logistics Officer | Bangalore | `logistics.blr@mams.com` | `Logistics@123` |
| Base Commander | Delhi | `commander.del@mams.com` | `Commander@123` |
| Logistics Officer | Delhi | `logistics.del@mams.com` | `Logistics@123` |

## Features

- **Dashboard** with Opening Balance, Closing Balance, Net Movement, Assigned and Expended, filterable by date, base and equipment type. Clicking **Net Movement** opens a pop-up with the Purchases, Transfers In and Transfers Out behind it.
- **Purchases**: record purchases for a base and view history with date and equipment filters.
- **Transfers**: move assets between bases, with a full history (timestamps, from, to, quantity). Sending more than the available stock is rejected.
- **Assignments & Expenditures**: assign assets to personnel and record expended assets.
- **Role-Based Access Control** enforced by backend middleware, with base-level data isolation.
- **Audit logging**: every transaction (and login) is recorded with user, action, details and IP address.
- Responsive UI for desktop and mobile.

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios | Component-based UI, fast dev server, responsive layout |
| Backend | Node.js, Express | Same language as the frontend; middleware suits RBAC and validation |
| Database | PostgreSQL | Relational data, transactions, strong aggregation (SUM / GROUP BY) |
| ORM | Prisma | Schema in one file, safe queries, migrations |
| Auth | JWT, bcryptjs | Stateless authentication, hashed passwords |
| Validation | Zod | Validates request bodies before business logic |
| Hosting | Vercel (frontend), Render (backend and database) | Free tiers, deploy from GitHub |

## Architecture

```
Browser (React)  --HTTPS + JSON, Bearer JWT-->  Express API  --Prisma-->  PostgreSQL

Request flow in the API:
route -> authenticate (JWT) -> authorize (role) -> validate (Zod) -> controller -> service -> database
```

- **Routes** map URLs to guards and controllers (no logic).
- **Controllers** read the request, call a service, send the response.
- **Services** hold business rules and database queries.
- **Middleware** handles authentication, authorization, validation and errors.

### Key design decision: ledger-based balances

Balances are never stored. Every stock change is saved as a signed row in the `asset_transactions` ledger (purchase +20, transfer out -5, expenditure -1), and balances are calculated with SQL aggregation.

| Metric | Formula |
|---|---|
| Net Movement | Purchases + Transfers In - Transfers Out |
| Closing Balance | Opening Balance + Net Movement - Expended |
| Available stock | Closing Balance - Assigned |

Assigned items are still owned by the base, so assignments do not change Net Movement or Closing Balance. They reduce the available stock.

## Data Model

| Table | Purpose |
|---|---|
| `users` | Accounts, role, and the base a user belongs to |
| `bases` | Military bases |
| `equipment_types` | Catalog (vehicle, weapon, ammunition) |
| `purchases` | Purchase records |
| `transfers` | Base-to-base transfers |
| `assignments` | Assets held by personnel |
| `expenditures` | Assets used up |
| `asset_transactions` | Ledger used for all balance calculations |
| `audit_logs` | Append-only log of who did what and when |

```
bases --< users
bases --< purchases / assignments / expenditures / asset_transactions
bases --< transfers (fromBaseId and toBaseId)
equipment_types --< purchases / transfers / assignments / expenditures / asset_transactions
users --< audit_logs
```

Every write runs inside a database transaction: the main record, the ledger entry and the audit log are saved together or not at all.

## Role-Based Access Control

| Capability | Admin | Base Commander | Logistics Officer |
|---|---|---|---|
| Dashboard | All bases | Own base | Own base |
| View purchases | All | Own base | Own base |
| Record purchases | Any base | No | Own base |
| View / create transfers | Any base | Own base | Own base |
| Assignments | Any base | Own base | No |
| Expenditures | Any base | Own base | No |

**How it is enforced**

1. `authenticate` verifies the JWT and loads the user.
2. `authorize(...roles)` returns 403 if the role is not allowed.
3. **Base isolation:** for non-admin users the base always comes from the verified token, never from the request. A commander sending `baseId=2` still only gets their own base's data.
4. The sidebar and route guards in React are for convenience only; the backend is the real security.

## API Logging

Each create operation writes an `audit_logs` row inside the same database transaction as the data change. Each row stores the user, action (for example `CREATE_PURCHASE`, `CREATE_TRANSFER`), entity and id, a JSON details object, IP address and timestamp. Logins and failed logins are logged as well. Passwords are never logged.

## API Endpoints

Base path: `/api`. All endpoints except login and health need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/health` | Health check | Public |
| POST | `/auth/login` | Login, returns JWT and user | Public |
| GET | `/auth/me` | Current user profile | All |
| GET | `/bases` | List bases | All |
| GET | `/equipment-types` | List equipment types | All |
| GET | `/purchases` | List purchases (filters: `from`, `to`, `baseId`, `equipmentTypeId`) | All |
| POST | `/purchases` | Record a purchase | Admin, Logistics Officer |
| GET | `/transfers` | List transfers (same filters) | All |
| POST | `/transfers` | Transfer assets between bases | All |
| GET | `/assignments` | List assignments | Admin, Commander |
| POST | `/assignments` | Assign assets to personnel | Admin, Commander |
| GET | `/expenditures` | List expenditures | Admin, Commander |
| POST | `/expenditures` | Record an expenditure | Admin, Commander |
| GET | `/dashboard` | Balances and metrics (filters: `from`, `to`, `baseId`, `equipmentTypeId`) | All |
| GET | `/dashboard/net-movement` | Rows behind Net Movement (purchases, transfers in and out) | All |

**Sample: login**

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@mams.com", "password": "Admin@123" }
```
```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "System Admin", "role": "ADMIN", "baseId": null, "baseName": null }
}
```

**Sample: record a purchase**

```http
POST /api/purchases
Authorization: Bearer <token>
Content-Type: application/json

{ "equipmentTypeId": 1, "quantity": 20, "purchaseDate": "2026-12-01" }
```

**Sample: transfer**

```http
POST /api/transfers
Authorization: Bearer <token>
Content-Type: application/json

{ "toBaseId": 2, "equipmentTypeId": 1, "quantity": 5, "transferDate": "2026-12-05" }
```

Errors are returned as `{ "message": "..." }` with status 400 (validation or insufficient stock), 401 (not authenticated), 403 (not allowed) or 404.

## Setup Instructions

### Prerequisites

- Node.js 18 or newer
- PostgreSQL 14 or newer

### 1. Clone and create the database

```bash
git clone <your-repo-url>
cd military-asset-management
```

In PostgreSQL:

```sql
CREATE DATABASE mams;
```

### 2. Backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/mams?schema=public"
JWT_SECRET="replace-with-a-long-random-string"
JWT_EXPIRES_IN="8h"
CLIENT_URL="http://localhost:5173"
PORT=5000
```

Create the tables, load the starter data and run:

```bash
npx prisma migrate deploy
npx prisma generate
npm run seed
npm run dev
```

The API runs at http://localhost:5000/api (check `/api/health`).

### 3. Frontend

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173 and log in with any account from the credentials table.

### Useful commands (inside `server/`)

| Need | Command |
|---|---|
| View the database | `npx prisma studio` (http://localhost:5555) |
| Reset database and re-seed | `npx prisma migrate reset` |
| Re-run the seed only | `npm run seed` |
| Apply a schema change | `npx prisma migrate dev --name your_change` |

## Deployment

- **Database:** PostgreSQL on Render. Copy its connection string into `DATABASE_URL`.
- **Backend (Render Web Service):** root directory `server`, build command `npm install && npx prisma generate && npx prisma migrate deploy`, start command `npm start`. Set `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` and `CLIENT_URL` (the Vercel URL) as environment variables. Run `npm run seed` once against the live database.
- **Frontend (Vercel):** root directory `client`, framework Vite. Set `VITE_API_URL` to the Render API URL ending in `/api`. Add a rewrite so every route serves `index.html` (see `vercel.json` below).

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
```

## Project Structure

```
military-asset-management/
├── server/
│   ├── prisma/            schema.prisma, seed.js, migrations/
│   └── src/
│       ├── server.js, app.js
│       ├── config/        env, prisma client
│       ├── constants/     role names
│       ├── routes/        URL -> guards -> controller
│       ├── controllers/   request in, response out
│       ├── services/      business logic and database access
│       ├── middleware/    authenticate, authorize, validate, errors
│       ├── validators/    Zod schemas
│       └── utils/         AppError, baseScope, dateRange
└── client/
    └── src/
        ├── main.jsx, App.jsx
        ├── context/       AuthContext
        ├── services/      Axios instance and API calls
        ├── routes/        ProtectedRoute, RoleRoute
        ├── layouts/       AppLayout
        ├── components/    Sidebar, Navbar, FilterBar, DataTable, Modal, MetricCard
        ├── hooks/         useMasterData, useModalForm
        ├── pages/         Login, Dashboard, Purchases, Transfers, Assignments
        └── utils/         formatters
```

## Assumptions and Limitations

**Assumptions**

- Assigned items are still owned by the base, so they do not reduce the Closing Balance. They reduce available stock.
- Transfers complete in one step: the sender's stock decreases and the receiver's increases immediately.
- Logistics Officers and Base Commanders each belong to exactly one base. Admins are not tied to a base.
- Only an Admin-seeded set of users exists; there is no public sign-up.

**Limitations**

- Two users sending the same stock at the exact same moment could both pass the stock check (stricter database locking would fix this).
- Personnel are stored as text (name and service ID) on the assignment, not in a separate table.
- The JWT is kept in `localStorage`; a production system would use httpOnly cookies.
- No pagination, CSV export or automated tests yet.
