# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set A).
Tech stack: **React (Vite) + Express.js + MongoDB (Mongoose)**, with `jsonwebtoken`, `bcryptjs`, `node-cache` and a custom Node.js `EventEmitter`.

Repository layout:

```
.
├── backend/     Express REST API (port 5000)
├── frontend/    React + Vite SPA (port 5173)
└── README.md
```

---

## 1. Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## 2. Environment setup

Both apps read credentials from a `.env` file. Commit `.env.example`, **never** the real `.env`.

**backend/.env**

```
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=change_this_to_a_long_random_secret_string
PORT=5000
```

**frontend/.env**

```
VITE_API_URL=http://localhost:5000/api/v1
```

## 3. Run the backend

```bash
cd backend
npm install
npm run seed      # optional: seeds hubs + demo accounts
npm start         # starts the API (node server.js)
```

Backend start command is `node server.js` (also `npm start`). It listens on `PORT` (default `5000`).

## 4. Run the frontend

```bash
cd frontend
npm install
npm run dev       # dev server on http://localhost:5173
npm run build     # production build (used for the bundle-size evidence)
```

Demo accounts created by the seed script:

| Role     | Email                      | Password      |
|----------|----------------------------|---------------|
| Customer | customer@swiftparcel.com   | password123   |
| Agent    | agent@swiftparcel.com      | password123   |

> The agent account is created by `seed.js` with `role: 'agent'` directly in the DB. The `POST /auth/register` endpoint always forces `role: 'customer'` and ignores any role sent by the client.

## 5. MongoDB setup

- Collections (exact names): `Customer`, `Hub`, `Parcel`.
- All three schemas use `{ timestamps: true }`.
- `Parcel` has a compound index `{ customerId: 1, createdAt: -1 }`.
- Seed at least 3 hubs (one with `isOperational: false`) — the seed script creates 4.

---

## API (base path `/api/v1`)

| Method | Endpoint                  | Access        | Purpose |
|--------|---------------------------|---------------|---------|
| POST   | `/auth/register`          | Public        | Register a customer (bcrypt hash, role always `customer`) |
| POST   | `/auth/login`             | Public        | Verify password, issue JWT (`id`, `role`, 1h expiry) |
| GET    | `/hubs`                   | Public        | List hubs (cached 60s, `X-Cache: MISS/HIT`) |
| PATCH  | `/hubs/:id`               | Agent         | Toggle `isOperational` + invalidate cache |
| POST   | `/parcels`                | Customer      | Book a parcel (server computes charge) |
| GET    | `/parcels/my`             | Customer      | List the logged-in customer's parcels |
| PATCH  | `/parcels/:id/cancel`     | Owner only    | Cancel own parcel (403 if not owner) |
| PATCH  | `/parcels/:id/status`     | Agent         | Move parcel to the next status (forward-only) |

Middleware files under `backend/middleware/`: `requestLogger.js`, `authGuard.js`, `authorize.js`, `validateParcel.js`, `notFound.js`, `errorHandler.js`.

Middleware order: `requestLogger` → `express.json()` → routers → 404 handler → global error handler.

## Richardson Maturity Model

**Level 2 (HTTP Verbs).** The API exposes distinct resources (`/parcels`, `/hubs`, `/auth`) addressed by URIs and uses HTTP verbs correctly (GET/POST/PATCH) with meaningful status codes (200/201/400/401/403/404/409/500). It does not reach Level 3 because responses do not include hypermedia controls (HATEOAS links).

---

## Task 2 — Performance evidence

### (a) Bundle size: before vs after lazy loading

Measured with `npm run build` in `frontend/`.

| Build                       | Main JS bundle |
|-----------------------------|----------------|
| Before lazy loading         | ~236 kB        |
| After adding `React.lazy`   | 234.49 kB      |

Adding `React.lazy` splits `AgentPanel` into its own chunk, so the main bundle no longer carries it and the panel code is only downloaded when `/agent` is opened.

### (b) Separate chunk for AgentPanel

Build output shows a dedicated chunk:

```
dist/assets/index-*.js       234.49 kB │ gzip: 78.83 kB
dist/assets/AgentPanel-*.js    0.56 kB │ gzip:  0.34 kB   <-- separate lazy chunk
```

> Screenshot the `npm run build` output showing the `AgentPanel-*.js` chunk.

### (c) Network tab (Slow 3G)

> Screenshot DevTools → Network (throttling: Slow 3G) showing that `AgentPanel-*.js` is requested only after navigating to `/agent`.

---

## Task 5 — Caching & event-driven evidence

### (b) `GET /hubs` response times (3 MISS, 3 HIT)

Recorded in Postman. Cache TTL = 60s; `X-Cache` header shows MISS/HIT.

| # | Type | Response time (ms) |
|---|------|--------------------|
| 1 | MISS |                    |
| 2 | MISS |                    |
| 3 | MISS |                    |
|   | **Avg MISS** |        |
| 4 | HIT  |       1ms             |
| 5 | HIT  |       2ms            |
| 6 | HIT  |       1ms            |
|   | **Avg HIT**  |        |

*Interpretation:* HIT responses are faster than MISS responses because they are served from in-memory `node-cache` and skip the MongoDB round-trip.

### (c) Event-driven background work

- `backend/events/parcelEvents.js` — custom class extending `EventEmitter`, single shared instance.
- `backend/listeners/notificationListener.js` — handles `parcel-booked`, simulates a 2-second SMS, logs `[NOTIFY] start` / `[NOTIFY] done`, catches errors so the server never crashes.
- `POST /parcels` emits `parcel-booked` and returns **201 immediately** without awaiting the notification.

Expected console order (response is logged before the notification finishes):

```
POST /api/v1/parcels 201 12.34ms
[NOTIFY] start  tracking=SP... to=... email=... at=...
[NOTIFY] done   tracking=SP... (SMS simulated) at=...
```

### (d) Scaling analysis (3 instances behind a load balancer)

With 3 backend instances behind a load balancer, both the `node-cache` store and the in-process `EventEmitter` break the stateless-service model. An in-memory `node-cache` is per-instance: a `PATCH /hubs/:id` handled by instance A only invalidates A's cache, so instances B and C keep serving stale hub data, and cache HITs/MISSes become inconsistent. It should be replaced with a shared external cache such as **Redis**. Likewise, the in-process `EventEmitter` only reaches listeners in the same process: a `parcel-booked` event emitted on instance A never reaches a listener registered on instance B, so notifications are lost. It should be replaced with a shared message broker such as **Redis Pub/Sub, RabbitMQ or Kafka**. Keeping the service stateless (no per-instance session/state) is what allows the load balancer to route any request to any instance safely.

---

## Submission checklist

- [ ] Public repo named `itue301-exam-[roll-number]-[batch]` with `/frontend`, `/backend`, `README.md`, `.env.example`
- [ ] `[RollNo]_SetA_Report.pdf` with the required screenshots (MyParcels cards + filter, Postman 201, Postman 400/409, build chunk + Slow 3G Network, X-Cache MISS/HIT, notify log ordering, Compass Parcel document)
