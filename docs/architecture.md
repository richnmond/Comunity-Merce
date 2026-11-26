# Architecture

## Monorepo boundaries

- `frontend/` is a React single-page application served by Vite. Its route definitions live in `src/routes`, shared page chrome is in `src/layouts`, and HTTP requests go through the Axios instance in `src/services/api.js`.

- `backend/` is an ES-module Express API. `src/app.js` configures middleware and mounts the versioned router; `src/server.js` connects to MongoDB when configured and owns process lifecycle.
- `docs/` holds product and engineering decisions that span both applications.

## Backend request flow

`server.js` → `app.js` (security, parsing, CORS, rate limit) → `/api/v1` router → feature-module router → not-found middleware → centralized error handler.

Feature modules follow `model`, `service`, `controller`, `routes`, and `validation` boundaries. Authentication, user roles, community management, community memberships, and business applications have implemented flows; other modules remain scaffolding until their requirements are addressed.

The health endpoint reads Mongoose's live connection state. The API can start without a database URI, but its health response reports `disconnected` until a connection is established.

## Security foundations

Helmet sets common security headers; CORS only grants browser access to configured client origins; rate limiting applies to API routes; request parsers have a size limit; Zod validates route inputs. JWT access tokens, Argon2id password hashing, and HTTP-only refresh cookies support authentication.
