# Comunity Merce

Comunity Merce is a community-based marketplace foundation for discovering nearby Nigerian businesses. Phase 1 includes authentication, community memberships, business verification, store management, and role-scoped dashboards. Product catalogs, checkout, orders, payments, and delivery workflows are not part of this phase.

## Technology

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, Axios, React Hot Toast, Lucide React
- **Backend:** Node.js, Express, MongoDB Atlas with Mongoose, Zod, JWT foundation, Argon2id, Helmet, CORS, rate limiting, cookie-parser, dotenv
- **Tooling:** npm workspaces, concurrently, Node's built-in test runner

## Project structure

```text
comunity-merce/
├── frontend/               # Vite single-page application
├── backend/                # Express API and modular feature foundations
├── docs/                   # Architecture, API, database, and roadmap
├── package.json            # npm workspace and development scripts
└── README.md
```

See [docs/architecture.md](./docs/architecture.md) for module boundaries and [docs/phase-1-implementation.md](./docs/phase-1-implementation.md) for Phase 1 features, dashboards, environment setup, tests, and known limitations.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+
- MongoDB Atlas URI for database-backed features (optional for starting the API)

## Install

From the project root:

```bash
npm run install:all
```

This installs dependencies for both npm workspaces and the root development tools.

## Environment configuration

Copy `backend/.env.example` to `backend/.env`; configure `MONGODB_URI` and distinct JWT secrets of at least 32 characters. Production startup requires both JWT secrets. Copy `frontend/.env.example` to `frontend/.env` if you need to override the local API URL.

Only public `VITE_` variables belong in the frontend environment. Never put database credentials, signing keys, or other server secrets in frontend variables.

## Run locally

Run both applications:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:frontend
npm run dev:backend
```

The frontend is served at `http://localhost:5173`; the API listens on `http://localhost:5000` by default. The API starts even when `MONGODB_URI` is unset, and health responses report the database as disconnected rather than implying it is available.

## Health check

With the backend running, visit `http://localhost:5000/api/v1/health` or run:

```bash
curl http://localhost:5000/api/v1/health
```

The JSON response includes API success, a server status, the current database connection status, and a timestamp.

For deployment probes, use `/api/v1/health/live` for liveness and `/api/v1/health/ready` for MongoDB readiness. Readiness returns HTTP `503` while the database is not connected.

## Dashboards

After signing in, users are routed by their current role: Super Admin `/admin`, Community Admin `/community-admin`, Business Owner `/vendor/dashboard`, delivery agent `/delivery`, and customer `/customer`. Super Admin management pages are linked from the dashboard; the existing business registration and store workspaces are available at `/vendor` and `/vendor/stores`.

## Validation

```bash
npm run build
npm test
```

## Development roadmap

1. Define domain requirements, roles, and community membership rules.
2. Design and validate user, community, business, and store data models.
3. Implement secure authentication and authorization.
4. Add catalog, inventory, cart, and multi-vendor order flows.
5. Integrate payment providers and delivery coordination.
6. Add notifications, reviews, operational monitoring, and production hardening.

Detailed milestones are in [docs/implementation-roadmap.md](./docs/implementation-roadmap.md).
