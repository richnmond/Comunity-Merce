# Database foundation

The backend uses Mongoose to connect to MongoDB Atlas through `MONGODB_URI`. The value is read only by the backend and must never be copied into a `VITE_` variable. Set Atlas network access and a least-privilege database user before connecting a development or production environment.

The connection helper distinguishes disconnected, connecting, connected, and disconnecting states. An unset URI or failed connection does not prevent the HTTP server from starting; health responses continue to report the real connection state.

## Authentication collections

- `users` stores identity, Argon2id password hashes, account state, and the initial customer role.
- `refreshsessions` stores only a SHA-256 hash of each refresh token, expiry, revocation state, and replacement-session linkage. Raw refresh tokens are not persisted.
- Passwords and refresh tokens are never written to application logs.

## Community collection

- `communities` stores names, unique slugs, descriptions, locations, active state, creator/updater references, and assigned administrator references.
- Text and active-state indexes support discovery and status filtering.

## Membership collection

- `memberships` binds a user to a community with `pending`, `active`, `rejected`, or `left` status.
- Approved roles are stored on the membership, not on the global user, so a user's role can differ by community.
- A unique user/community index prevents duplicate active requests; status indexes support scoped administration.

## Business collection

- `businesses` stores the owning user, community, business type, business profile, contact details, address, product/service categories, optional registration number, and submission status/timestamp.
- Business name slugs are unique per owner.
- Applications use `pending`, `approved`, and `rejected` states, with reviewer, review time, rejection feedback, and an append-only status history. Approval promotes eligible customer accounts to `business_owner`.

## Planned domain areas

- Identity and access: users, memberships, communities
- Commerce ownership: businesses and stores
- Catalog and availability: products and inventory
- Transactions: cart, orders, payments
- Fulfilment and trust: deliveries, notifications, reviews
- Operations: admin

Future domain schemas should document ownership, tenancy boundaries, retention, indexing, and references in line with the relevant product requirements.
