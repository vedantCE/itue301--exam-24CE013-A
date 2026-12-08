# SwiftParcel — Courier Booking & Tracking System

**ITUE301: Advanced Web Development Frameworks**  
**Open-Book Practical Examination — Set A**

A full-stack courier booking and tracking application built using React, Vite, Express.js, and MongoDB. The application supports customer registration, authentication, parcel booking, parcel tracking, hub management, caching, lazy loading, and event-driven background notifications.

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Caching | node-cache |
| Event-driven architecture | Node.js EventEmitter |
| API Testing | Postman |
| Development | npm |

## 2. Project Structure

```text
SwiftParcel/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── models/
│   ├── routes/
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── .env.example
│
├── README.md
└── [RollNo]_SetA_Report.pdf
```

## 3. Prerequisites

Install the following before running the project:

- Node.js 18 or above
- npm
- MongoDB Community Server or MongoDB Atlas
- Git
- Postman (for API testing)

## 4. Environment Configuration

Create separate `.env` files for the backend and frontend.

### Backend — `backend/.env`

```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=change_this_to_a_long_random_secret_string
PORT=5000
```

### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api/v1
```

**Security:** Never commit actual `.env` files or expose JWT secrets. Commit only `.env.example` files.

## 5. Installation and Execution

### Step 1: Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd SwiftParcel
```

### Step 2: Start the backend

```bash
cd backend
npm install
npm run seed
npm start
```

The backend starts at:

`http://localhost:5000`

The backend entry point is `server.js`.

### Step 3: Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend starts at:

`http://localhost:5173`

### Step 4: Production build

```bash
cd frontend
npm run build
```

The production bundle is generated inside `frontend/dist/`.

## 6. Demo Accounts

The seed script creates the following demonstration accounts:

| Role | Email | Password |
|---|---|---|
| Customer | customer@swiftparcel.com | password123 |
| Agent | agent@swiftparcel.com | password123 |

The agent account is created directly through the seed script with `role: 'agent'`.

The public registration API always assigns the `customer` role, regardless of any role supplied by the client.

## 7. MongoDB Database Design

The application uses MongoDB with Mongoose.

### Collections

1. `Customer`
2. `Hub`
3. `Parcel`

All three schemas use:

```javascript
{ timestamps: true }
```

The Parcel collection uses the following compound index:

```javascript
{ customerId: 1, createdAt: -1 }
```

This index improves query performance when retrieving a customer's parcels in descending creation order.

The seed script creates four hubs, including at least one hub with:

```javascript
isOperational: false
```

## 8. REST API Documentation

**Base URL:** `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Authenticate and receive JWT |
| GET | `/hubs` | Public | Retrieve hubs with caching |
| PATCH | `/hubs/:id` | Agent | Toggle hub operational status |
| POST | `/parcels` | Customer | Book a parcel |
| GET | `/parcels/my` | Customer | Retrieve customer's parcels |
| PATCH | `/parcels/:id/cancel` | Owner only | Cancel own parcel |
| PATCH | `/parcels/:id/status` | Agent | Update parcel status |

### Authentication

- Passwords are hashed using bcryptjs.
- JWT is generated after successful login.
- JWT payload contains `id` and `role`.
- Token expiry is one hour.
- Protected routes use authentication and authorization middleware.

### Authorization

- Customers can book parcels and view their own parcels.
- Customers can cancel only their own parcels.
- Agents can update hub operational status and parcel status.
- Public registration cannot create agent accounts.

### Parcel Validation

Parcel booking requests are validated using dedicated middleware.

The server calculates the delivery charge instead of trusting a charge supplied by the frontend.

Invalid requests return meaningful HTTP error responses.

## 9. Richardson Maturity Model

The SwiftParcel API follows **Richardson Maturity Model Level 2 — HTTP Verbs**.

It uses:

- Resource-based URIs such as `/parcels`, `/hubs`, and `/auth`.
- HTTP methods such as GET, POST, and PATCH.
- Appropriate HTTP status codes.
- Separate endpoints for different resources and operations.

Meaningful status codes include:

`200, 201, 400, 401, 403, 404, 409, 500`

The API does not achieve Level 3 because it does not include hypermedia controls (HATEOAS links) in its responses.

## 10. Performance Optimization — Lazy Loading

React lazy loading is implemented for the AgentPanel component.

### Implementation

```javascript
const AgentPanel = React.lazy(
  () => import('./pages/AgentPanel')
);
```

The component is loaded through React Suspense when required.

### Bundle Size Comparison

| Build | Main JS Bundle |
|---|---:|
| Before lazy loading | ~236 kB |
| After lazy loading | 234.49 kB |

### Production Build Evidence

```text
dist/assets/index-*.js
234.49 kB | gzip: 78.83 kB

dist/assets/AgentPanel-*.js
0.56 kB | gzip: 0.34 kB
```

AgentPanel is generated as a separate JavaScript chunk.

This means the AgentPanel code is downloaded only when the `/agent` route is accessed.

### Network Testing

To verify lazy loading:

1. Open browser Developer Tools.
2. Navigate to the Network tab.
3. Select Slow 3G throttling.
4. Open the application.
5. Navigate to `/agent`.
6. Observe the separate `AgentPanel-*.js` request.

## 11. Caching Implementation

The application uses `node-cache` to cache the public hubs API.

### Configuration

- Cache TTL: 60 seconds.
- Cache storage: In-memory.
- Cache header: `X-Cache`.
- Supported values: `MISS` and `HIT`.

### Performance Evidence

The following measurements were recorded using Postman.

| Request | Cache Status | Response Time |
|---|---|---:|
| 1 | MISS | 67 ms |
| 2 | MISS | 133 ms |
| 3 | MISS | 97 ms |
| | **Average MISS** | **99 ms** |
| 4 | HIT | 1 ms |
| 5 | HIT | 2 ms |
| 6 | HIT | 1 ms |
| | **Average HIT** | **1.33 ms** |

### Interpretation

Average MISS response time:

```text
(67 + 133 + 97) / 3 = 99 ms
```

Average HIT response time:

```text
(1 + 2 + 1) / 3 = 1.33 ms
```

Cached requests are significantly faster because the application retrieves hub data from in-memory storage instead of querying MongoDB repeatedly.

When a hub's operational status changes, the cache is invalidated to prevent stale data from being served.

## 12. Event-Driven Architecture

SwiftParcel uses Node.js EventEmitter to perform background notification processing.

### Implementation Files

**Event emitter:**

`backend/events/parcelEvents.js`

- Custom class extends Node.js `EventEmitter`.
- Exports a shared event emitter instance.

**Notification listener:**

`backend/listeners/notificationListener.js`

- Listens for `parcel-booked`.
- Simulates a two-second SMS notification.
- Logs notification start and completion.
- Handles errors to prevent notification failures from crashing the server.

### Workflow

1. Customer submits a parcel booking request.
2. Backend validates the request.
3. Parcel is saved in MongoDB.
4. Backend emits the `parcel-booked` event.
5. API immediately returns HTTP 201.
6. Notification listener processes the event independently.
7. Simulated SMS notification completes after two seconds.

### Expected Console Output

```text
POST /api/v1/parcels 201 12.34ms

[NOTIFY] start tracking=SP... to=... email=... at=...

[NOTIFY] done tracking=SP... (SMS simulated) at=...
```

The API does not wait for the notification to finish.

This improves responsiveness by separating the main request-response cycle from background processing.

