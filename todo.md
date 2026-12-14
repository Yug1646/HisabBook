# HisabBook — Dev Todo

> Private working notes — listed in .gitignore, never commit.

## Infra

- [x] Rate limiter (`middleware/rateLimit.ts`) — `express-rate-limit` installed
  - `apiLimiter` (300 req / 15 min) → applied globally in `app.ts` (`app.use(apiLimiter)`)
  - `authLimiter` (5 req / 15 min) → applied in `router.ts` on the `/api/auth` mount
  - Note: in-memory store — restarting the server resets the counters (fine for MVP)
- [x] `authMiddleware` (`middleware/auth.ts`) — verifies Bearer token, sets `req.user.userId`
  - User type declared globally in `src/types/express.d.ts`
  - Throws `AppError(401)` — clean JSON only after error middleware lands
  - TODO cleanup: import `JWT_SECRET` from `config/env.ts` instead of reading `process.env` directly
- [ ] **Wire `authMiddleware` into `clients.routes.ts`** → `router.use(authMiddleware)` — REQUIRED before first route
- [ ] **Wire `authMiddleware` into `bills.routes.ts`** → `router.use(authMiddleware)` — REQUIRED before first route
- [ ] Error middleware in `app.ts` — ZodError → 400, AppError → its statusCode, unknown → 500
  - (deferred — until then, thrown errors show as HTML 500s)

## Clients module

**schemas (`clients.schemas.ts`)**
- [ ] `createClientSchema` — `{ clientname: string, trim, min 1, max 50 }`

**services (`clients.services.ts`)** — every function takes `userId` FIRST
- [ ] `createClient(userId, clientname)` — duplicate check (unique userId+clientname → 409), insert
- [ ] `getClients(userId, search?)` — user's clients **+ SUM(bills.amount)** per client, GROUP BY (dashboard)
- [ ] `getClientById(userId, id)` — client + its bills (ledger page) — WHERE id AND userId (404 otherwise)
- [ ] `findOrCreateClient(userId, clientname)` — lookup → return, else insert (used by add-bill)

**controllers (`clients.controllers.ts`)**
- [ ] `createClient` — parse → service → 201
- [ ] `getClients` — read `req.query.search` → service → 200
- [ ] `getClientById` — read `req.params.id` → service → 200 / 404

**routes (`clients.routes.ts`)**
- `POST /api/client` → `createClient`
- `GET /api/client?search=ram` → `getClients`
- `GET /api/client/:id` → `getClientById`

## Bills module

**schemas (`bills.schemas.ts`)**
- [ ] `createBillSchema` — `{ clientname, amount (int, ≥ 1, PAISE), billDate (/^\d{4}-\d{2}-\d{2}$/) }`
- [ ] `updateBillSchema` — `{ amount?, billDate? }` (partial)

**services (`bills.services.ts`)**
- [ ] `createBill(userId, clientname, amount, billDate)` — find-or-create client + insert bill, **one transaction**
- [ ] `updateBill(userId, billId, data)` — ownership check via JOIN bills → clients (userId in WHERE)
- [ ] `deleteBill(userId, billId)` — same ownership check

**controllers (`bills.controllers.ts`)**
- [ ] `createBill` — parse → service → 201
- [ ] `updateBill` — parse → service → 200 / 404
- [ ] `deleteBill` — service → 200 / 404

**routes (`bills.routes.ts`)**
- `POST /api/bill` → `createBill`
- `PATCH /api/bill/:id` → `updateBill`
- `DELETE /api/bill/:id` → `deleteBill`

## Notes / reminders

- Controllers get userId via `req.user!.userId` (typed in `src/types/express.d.ts`, guaranteed because `authMiddleware` runs on the route)
- Every service takes `userId` FIRST — the isolation boundary
- `amount` is **paise** (₹1500.50 → 150050). API accepts integer paise only
- `billDate` stored as `YYYY-MM-DD` — UI displays `DD-MM-YYYY` (format at render time, never in DB)
- Integer IDs are guessable → every read/update/delete must include `userId` in its WHERE
- After writing services, test in this order: register → login (copy token) → POST client → GET clients
