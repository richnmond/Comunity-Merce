# Phase 1: dashboards, security, and operations

## Included

- JWT authentication with Argon2id password hashing, persisted hashed refresh sessions, refresh rotation, and logout revocation.
- Community membership requests and community-scoped administration.
- Business applications and review; only approved business owners receive vendor management permissions.
- Store creation/editing, branding image upload, operating hours, owner activation, and active-only public listing.
- Super Admin, assigned Community Admin, and owner-scoped Business Owner dashboards.
- User, platform store, and audit-log management screens for Super Admins.
- Responsive dashboard navigation, loading/error/empty states, and a 403 view.

Product catalogs, inventory, carts, orders, payments, delivery management, marketplace notifications, and real-time events are outside this phase. There is no Socket.IO implementation in the repository.

## Local setup

Requirements: Node.js 20.19+ or 22.12+, npm 10+, and MongoDB Atlas for database-backed features.

1. Run `npm run install:all` from the repository root.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Use independently generated secrets of at least 32 characters. Set `BOOTSTRAP_SUPER_ADMIN_EMAIL` to the initial administrator's account email if needed.
4. Set `CLIENT_URL` and optional comma-separated `CORS_ORIGINS` to the deployed frontend origins.
5. Copy `frontend/.env.example` to `frontend/.env` only when the API base URL needs an override. Frontend environment variables must not contain secrets.
6. Run `npm run dev`, or run `npm run dev:backend` and `npm run dev:frontend` in separate terminals.

The backend listens on port 5000 by default and the Vite frontend on port 5173. `/api/v1/health` reports database connectivity. Without a MongoDB connection, server-only health and validation checks work, but dashboards and workflows return service unavailable.

## Dashboard access

| Role | Dashboard | Scope |
| --- | --- | --- |
| Super Admin | `/admin` | Platform statistics, user management, communities, vendor review, stores, audit logs |
| Community Admin | `/community-admin` | Only assigned communities; membership and business metrics |
| Business Owner | `/vendor/dashboard` | Only businesses and stores owned by the signed-in user |
| Customer | `/customer` | Customer workspace |
| Vendor Staff | `/vendor` | Existing registration/workspace route; store management is not granted |

Frontend route checks improve navigation, while every protected API reloads the active user from MongoDB and enforces current role, permission, community assignment, or ownership. Community Admins cannot use Super Admin user/store/audit APIs.

## Authentication and permissions

Access and refresh tokens use separate HS256 secrets. Access tokens default to 15 minutes; refresh tokens default to 7 days and are stored in MongoDB only as SHA-256 hashes. Refresh tokens are delivered in an HttpOnly cookie; production cookies are Secure and SameSite=Lax. The browser holds the short-lived access token in `sessionStorage` and retrieves server-calculated permissions after authentication.

The role-to-permission map is maintained in `backend/src/config/permissions.js`. Community roles remain in membership records; the community administrator list is the source of truth for community administration. A Business Owner's store access is further restricted by the `owner` query filter. See [API documentation](./api.md) for endpoint scopes.

## Storage and database indexes

Store branding images are signature-checked and saved under `backend/storage/store-images/` with unique filenames. The database stores only URL paths. Use persistent storage or move uploads to object storage before deploying multiple instances or ephemeral containers. Mongoose schemas define unique slug and owner/status/query indexes; ensure production index creation is enabled or apply schema indexes through the deployment's database migration process.

`AuditLog` records write attempts on business, community, membership, store, and user resources. Logs exclude request bodies and credentials. Audit persistence is best effort: a failed log write is reported to server logs and does not roll back a completed business action.

## Tests and build

From the repository root:

```bash
npm test
npm run build
```

Backend tests use Node's built-in test runner and Supertest. Frontend policy tests use Node's built-in runner for dashboard routing and role/permission guard decisions; the Vite production build compiles the JSX. No DOM interaction test framework or isolated MongoDB integration-test database is configured yet; rendered browser workflows and database-backed tenant-isolation scenarios require those environments before they can be verified end to end.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development`, `test`, or `production`; production requires strong JWT secrets |
| `PORT` | Backend HTTP port (default 5000) |
| `MONGODB_URI` | Backend-only MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Separate backend-only signing secrets, at least 32 characters |
| `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` | Positive integer plus `s`, `m`, `h`, or `d`; defaults `15m` and `7d` |
| `BOOTSTRAP_SUPER_ADMIN_EMAIL` | Email promoted to Super Admin after authentication |
| `CLIENT_URL`, `CORS_ORIGINS` | Frontend origin and optional comma-separated origin allowlist |
| `VITE_API_URL` | Public frontend API base URL; contains no credentials |

Cloudinary entries in the example environment file are not used by the current local store-image implementation.

## Known limitations

- Business owner profile editing and account profile editing are not included as dedicated dashboard settings forms; existing business application workflows remain in `/vendor`.
- Notifications are not implemented, so the business dashboard has no notification panel.
- Audit log writes are asynchronous and best effort; operational durability/retention policies are not configured.
- Authentication rotation and tenant isolation have code-level protections, but could not be tested against a dedicated MongoDB database in this workspace.
- There is no Socket.IO foundation to preserve and no real-time behavior is introduced.

## Phase 1 verification status

**Partially complete.** Backend and frontend policy tests and the production build pass. End-to-end workflows that require a connected isolated MongoDB database, durable audit-write verification, refresh-token reuse/revocation, and tenant-isolation scenarios remain to be run before Phase 1 can be declared complete.
