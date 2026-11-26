# API foundation

Base path: `/api/v1`

## Health

`GET /api/v1/health`

Returns the current API and database state. Example when MongoDB is not configured:

```json
{
  "success": true,
  "message": "Comunity Merce API is healthy.",
  "server": "up",
  "database": "disconnected",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

`database` reflects Mongoose connection state (`connected`, `connecting`, `disconnecting`, or `disconnected`); it is not inferred from server availability.

Additional probes:

- `GET /api/v1/health/live` verifies that the HTTP server is running and does not depend on MongoDB.
- `GET /api/v1/health/ready` returns `200` only when MongoDB is connected and `503` otherwise.

## Reserved route groups

The versioned router also reserves prefixes for stores, products, inventory, cart, orders, payments, deliveries, notifications, reviews, and admin. Workflows for these areas are still pending.

Unknown routes return a JSON 404 through the centralized error handler. Validation middleware reports request-shape errors with HTTP 400.

## Authentication

- `POST /api/v1/auth/register` creates a customer account and starts a refresh session.
- `POST /api/v1/auth/login` verifies an Argon2id password and starts a refresh session.
- `POST /api/v1/auth/refresh` rotates the HTTP-only refresh cookie and returns a new access token.
- `GET /api/v1/auth/me` requires `Authorization: Bearer <access-token>`.
- `POST /api/v1/auth/logout` requires authentication and revokes the current refresh session.

Access tokens are returned in the JSON response. Refresh tokens are stored only as SHA-256 hashes in MongoDB and are delivered to the browser in an HTTP-only cookie.

## Roles and permissions

- `GET /api/v1/users/permissions` returns the authenticated user's role and permissions.
- `GET /api/v1/users` lists users and is restricted to super administrators.
- `PATCH /api/v1/users/:id/role` changes a user's role and is restricted to super administrators.
- `PATCH /api/v1/users/:id/status` activates or deactivates a user and is restricted to super administrators.

`BOOTSTRAP_SUPER_ADMIN_EMAIL` may identify the initial super administrator. This email is promoted only after it authenticates with the configured account.

## Communities

- `GET /api/v1/communities` lists active communities publicly.
- `GET /api/v1/communities/:id` retrieves a community.
- `POST /api/v1/communities` creates a community and is restricted to Super Administrators.
- `PATCH /api/v1/communities/:id` edits a community.
- `PATCH /api/v1/communities/:id/status` activates or deactivates a community.
- `POST /api/v1/communities/:id/administrators` assigns a community administrator.

Editing and status changes are available to Super Administrators or assigned Community Administrators for that community.

## Memberships

- `POST /api/v1/memberships` requests to join an active community.
- `GET /api/v1/memberships/mine` lists the authenticated user's requests and memberships.
- `DELETE /api/v1/memberships/community/:communityId` cancels a pending request or leaves an active membership.
- `GET /api/v1/memberships/community/:communityId?status=pending` lists requests for a community; only that community's administrators and Super Admins can access it.
- `PATCH /api/v1/memberships/:id/decision` approves a request and assigns a community-scoped role, or rejects it with a reason.

Membership roles are scoped to one community and do not change the user's global role. A Community Administrator who leaves is removed from that community's administrator list. Business applications require active membership in the selected community.

## Business applications

- `POST /api/v1/businesses` submits a business profile for review and requires active membership in the selected community. Supported types are `farmer`, `retailer`, `wholesaler`, and `local_business`.
- `GET /api/v1/businesses/mine` lists the authenticated user's business applications.
- `GET /api/v1/businesses/:id` retrieves an owned business profile.
- `PATCH /api/v1/businesses/:id` edits an owned profile while its application is pending.

Applications start with `pending` status. Community Administrators can review applications from their communities; Super Administrators can review all applications. Rejected applicants can edit and resubmit; vendor-owner permissions are granted only after approval.

- `GET /api/v1/businesses/review?status=pending` lists applications in the reviewer’s scope.
- `PATCH /api/v1/businesses/:id/review` approves or rejects a pending application; rejection requires a reason.
