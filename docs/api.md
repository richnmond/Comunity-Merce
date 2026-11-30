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

## Store management

- `GET /api/v1/stores/public?search=&state=&city=&limit=` lists active stores only; results are public and capped at 50.
- `GET /api/v1/stores/mine` lists stores owned by the authenticated user.
- `POST /api/v1/stores` creates a draft store. Requires `stores.manage` and an approved business profile owned by the caller. The payload includes `businessId`, `name`, globally unique `slug`, `email`, `phone`, `street`, `state`, `city`, `area`, and all seven `hours` entries. `description`, `country`, and `timezone` have defaults.
- `GET /api/v1/stores/:id` retrieves an owned store; another user's store is returned as 404.
- `PATCH /api/v1/stores/:id` updates supplied profile, address, contact, slug, timezone, and/or complete weekly hours fields.
- `POST /api/v1/stores/:id/images` replaces `logo` or `cover` using `{ "kind": "logo|cover", "contentType": "image/jpeg|image/png|image/webp|image/gif", "image": "<base64 or data URL>" }`. Images are limited to 5 MB and verified against their file signature.
- `PATCH /api/v1/stores/:id/status` accepts `{ "status": "draft|active|inactive" }`. Only the owner with store-management permission can change it.

Only active stores appear in public results. Store status is separate from the owner's account status. Business owners gain `stores.manage` after business application approval; vendor staff do not receive this permission. Store image assets are served from `/uploads/stores/`.

## Dashboards and platform administration

- `GET /api/v1/admin/overview` — Super Admin only (`platform.dashboard`); returns database counts, recent audit events, and recent business registrations.
- `GET /api/v1/admin/community/:communityId/overview` — assigned Community Admin only (`communities.manage`); returns scoped membership/business counts and activity.
- `GET /api/v1/admin/business/overview` — authenticated Business Owner (`business.manage`); returns only that owner's businesses and stores.
- `GET /api/v1/admin/stores` — Super Admin (`stores.manage`); lists platform stores and owner summaries.
- `GET /api/v1/admin/audit-logs?page=1&limit=30&resourceType=` — Super Admin (`platform.audit_logs`); paginated audit events, with a maximum page size of 100.

Administrative user management uses `GET /api/v1/users`, `PATCH /api/v1/users/:id/role`, and `PATCH /api/v1/users/:id/status`; these endpoints require Super Admin authorization. Community membership and vendor application review endpoints are documented in their sections below and always scope Community Admin actions to assigned communities.

The versioned router also reserves prefixes for products, inventory, cart, orders, payments, deliveries, notifications, and reviews; those marketplace workflows remain outside this implementation phase.

Unknown routes return a JSON 404 through the centralized error handler. Validation middleware reports request-shape errors with HTTP 400.

## Authentication

- `POST /api/v1/auth/register` creates a customer account and starts a refresh session.
- `POST /api/v1/auth/login` verifies an Argon2id password and starts a refresh session.
- `POST /api/v1/auth/refresh` rotates the HTTP-only refresh cookie and returns a new access token.
- `GET /api/v1/auth/me` requires `Authorization: Bearer <access-token>`.
- `POST /api/v1/auth/logout` requires authentication and revokes the current refresh session.

Access tokens are returned in the JSON response. Refresh tokens are stored only as SHA-256 hashes in MongoDB and are delivered to the browser in an HTTP-only cookie.

Access and refresh JWTs use separate environment secrets and HS256. Access tokens default to 15 minutes. Production refresh cookies are `HttpOnly`, `Secure`, `SameSite=Lax`, and scoped to `/api/v1/auth`. The browser keeps the short-lived access token in `sessionStorage`; the API reloads the user's current database role on each authenticated request.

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
