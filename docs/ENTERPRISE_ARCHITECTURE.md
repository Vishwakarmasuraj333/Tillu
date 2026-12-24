# Tillu SaaS — Enterprise Architecture, Scaling & Operations Guide

> **Honest status note:** This document distinguishes what is **implemented & verified in this repository** from **target infrastructure** that requires external provisioning (`DATABASE_URL`, Redis, Stripe, Resend, Docker host, load balancer).

---

## 1. Existing Architecture (Current Repository — Modular Monolith)

```mermaid
flowchart TD
    Browser["Web Browser (Desktop / Mobile)"] --> Next["Next.js 15 App Router (SSR + RSC + API Routes)"]
    Next --> Public["Public Site (/, /features, /pricing, /about, /gallery, /blog, /contact)"]
    Next --> Admin["Admin Console (/admin) — 5 RBAC Roles"]
    Next --> Workspace["Customer Workspace (/workspace) — Tenant Isolated"]
    Next --> Health["Observability (/api/health, /api/health/ready)"]

    Admin --> Auth["HMAC-SHA256 HttpOnly Cookies + bcrypt(12) + CSRF + Rate Limiter"]
    Workspace --> Auth
    Auth --> Store["Storage Layer (Atomic JSON Fallback: ./data/*.json)"]
    Next --> Stripe["Stripe REST + HMAC Webhook Adapter (env-gated)"]
    Next --> Resend["Resend Email & CRM Webhook Adapter (env-gated)"]
    Next --> Cache["Redis REST Adapter (src/lib/cache.ts) — In-Memory Fallback"]
```

**Why Modular Monolith first:** Current codebase has clean separation under `src/lib/` (`admin-auth`, `workspace-auth`, `rbac`, `admin-store`, `storage`, `stripe`, `integrations`, `cache`, `logger`, `event-platform`). Extracting microservices prematurely would add distributed transaction complexity, network latency, and deployment overhead with zero current scaling need.

---

## 2. Target Horizontally Scaled Architecture (Multi-Instance Production)

```mermaid
flowchart LR
    Users["Global Users"] --> CDN["CDN / Edge TLS / WAF (Cloudflare / Vercel)"]
    CDN --> LB["Managed Load Balancer / NGINX (/api/health/ready)"]
    LB --> App1["Tillu App Instance 1 (Stateless Node 22)"]
    LB --> App2["Tillu App Instance 2 (Stateless Node 22)"]
    App1 & App2 --> PgPool["PostgreSQL 16 + Connection Pooler (PgBouncer / Neon)"]
    App1 & App2 --> Redis["Redis 7 / Upstash (Rate Limits, Cache, Sessions, Queues)"]
    App1 & App2 --> S3["S3 / Object Storage (Exports & Uploads)"]
    Redis --> Worker["Background Worker (BullMQ: Emails, Webhooks, Exports)"]
    Worker --> Ext["Stripe / Resend / CRM / Live 3D Event Engine"]
```

### Single-Instance vs Multi-Instance Trade-Offs
| Aspect | Single Instance (Local / Small Launch) | Multi-Instance (Enterprise Scale) |
| :--- | :--- | :--- |
| State & Storage | Atomic JSON fallback or single Postgres | **Mandatory PostgreSQL** + shared object storage (no local JSON writes) |
| Rate Limiting | In-memory `Map` (`checkRateLimit`) | **Mandatory Redis** (`checkDistributedRateLimit` / Upstash) |
| Caching | Local bounded `Map` | Shared Redis with tenant namespaces (`tillu:v2:org:<id>:...`) |
| Background Jobs | Inline request dispatch | Dedicated BullMQ / queue worker with DLQ & retries |
| Failure Mode | Restart causes brief downtime | Zero-downtime rolling deploys via `/api/health/ready` |

---

## 3. Authentication, Authorization & Tenant Isolation

- **Individual Email + Password:** `bcryptjs` cost `12` (`src/lib/admin-store.ts`), legacy `scrypt` backward compatible.
- **Sessions:** Domain-separated HMAC-SHA256 `HttpOnly`, `SameSite=Lax`, `Secure` (HTTPS prod) cookies (`8h` default, `14d` Remember Me). Workspace cookies cannot authenticate `/api/admin/*`.
- **Revocation:** Live DB/store check on every request validates `active === true`, organization existence, and `iat >= passwordChangedAt`.
- **Password Reset:** SHA-256-hashed, single-use, 30-minute tokens (`PasswordResetToken` model); consuming a token sets `passwordChangedAt` to invalidate all prior sessions.
- **RBAC (Server-Side Deny-by-Default):** `super_admin`, `admin`, `sales_manager`, `event_manager`, `support_staff` enforced in every `/api/admin/*` route via `authenticateAdminRequest(req, permission)`.
- **Tenant Isolation:** Every `/api/workspace/*` query and mutation binds strictly to the session's verified `organizationId`.

---

## 4. Integration Lifecycle & Resilience (`src/lib/integrations.ts`)

Lifecycle states: `not_configured` → `configured` → `connecting` → `connected` | `degraded` | `failed` | `disabled`.
- **Never claims `connected` merely because an env var is set.**
- **Circuit Breaker:** Opens after 4 consecutive failures with a 30s cooldown before allowing a half-open probe.
- **Idempotent Retry:** `executeIdempotentWithRetry()` applies exponential backoff + full jitter strictly to idempotent calls.
- **Webhook Safety:** Stripe webhooks verify HMAC-SHA256 signature within `300s` replay tolerance and deduplicate `event.id` (`WebhookEvent` / `processedWebhookEvents`).

---

## 5. Redis Caching & Distributed Rate Limiting (`src/lib/cache.ts`)

- **Keys:** `tillu:v2:org:<orgId>:<namespace>:<key>` (prevents cross-tenant leakage).
- **Never cached:** Passwords, hashes, reset tokens, session cookies, private auth headers.
- **Fallback:** Automatically degrades to bounded in-memory TTL cache/limiter if `UPSTASH_REDIS_REST_*` is unset or Redis experiences a transient outage.
- **Rate Limiting:** Atomic `INCR` + `EXPIRE` + `TTL` with `HTTP 429` and `Retry-After`.

---

## 6. Database Indexing Report (`prisma/schema.prisma`)

| Model | Added / Existing Composite Indexes | Query Pattern Improved |
| :--- | :--- | :--- |
| `AdminUser` | `[role]`, `[active]`, `[organizationId, active]` | Staff listings & workspace active member counts |
| `PasswordResetToken` | `@unique(tokenHash)`, `[userId, usedAt, expiresAt]` | Reset lookup & invalidating prior unused tokens |
| `Customer` | `@@unique([organizationId, email])`, `[organizationId, active]` | Per-org uniqueness & filtered directory |
| `Event` | `[organizationId, status]`, `[organizationId, startDate]`, `[startDate]` | Upcoming tenant event dashboards |
| `Subscription` | `[organizationId, status]`, `[status, renewalDate]`, `[stripeCustomerId]` | Renewal sweeps & Stripe webhook sync |
| `InternalNote` | `[entityType, entityId, createdAt]` | Ordered CRM/entity note timelines |
| `AuditLog` | `[action]`, `[actorId, createdAt]`, `[entityType, entityId]`, `[createdAt]` | Compliance filtering & recent activity feed |
| `WebhookEvent` | `@id(id)`, `[provider, processedAt]` | O(1) webhook deduplication |

**Next step once PostgreSQL is provisioned:** Run `EXPLAIN ANALYZE` on dashboard, event list, and audit log queries under realistic seed volume (>50k rows) and migrate offset pagination to cursor pagination on `AuditLog`.

---

## 7. Microservices Feasibility Assessment

| Candidate Service | Current Status | Extract When |
| :--- | :--- | :--- |
| Identity & Auth | Keep in monolith | >10M auth ops/mo or separate SSO/OIDC fleet needed |
| Org & Workspace | Keep in monolith | Independent compliance/regional data residency |
| Event Management | Keep in monolith | Live 3D engine launches (use external SFU/WebRTC + event gateway) |
| Billing & Stripe | Keep in monolith | High-volume asynchronous invoicing or multi-product billing |
| Notifications | **First extraction candidate** | High-volume email/SMS blasts (>50k/day) via BullMQ worker |
| Integration/Webhook | Keep in monolith + queue | Heavy third-party CRM sync volume |
| Live 3D Event Engine | **Always separate** | Real-time WebRTC/SFU/WebSocket media service (see `docs/EVENT_PLATFORM_ARCHITECTURE.md`) |

---

## 8. Background Worker & Outbox Pattern (Target)

When email/export/webhook volume outgrows inline HTTP requests:
1. Introduce a transactional `OutboxEvent` table in PostgreSQL written inside the same transaction as domain changes.
2. Add a separate Node worker process running **BullMQ** over Redis (`concurrency`, `attempts: 5`, exponential backoff, dead-letter queue).
3. Consumers MUST be idempotent (check `eventId` / `externalRef`) and emit structured logs with `requestId` / `correlationId`.

---

## 9. Observability (`src/lib/logger.ts`, `/api/health*`)

- **Structured JSON Logs:** Timestamp, level, service, event, `requestId`, automatic redaction of `password`, `token`, `secret`, `authorization`, `cookie`, `apiKey`, `signature`.
- **Health Endpoints:**
  - `GET /api/health` — Liveness (`200`, zero deps, uptime/version).
  - `GET /api/health/ready` — Readiness (`200`/`503`, checks storage + auth secrets, exposes safe cache & integration states).
- **Recommended Production Additions:** OpenTelemetry tracing, Sentry error tracking, Prometheus/Grafana alerts on `5xx > 1%`, `p95 > 500ms`, `429` spikes, and circuit-breaker openings.

---

## 10. Deployment, Backup & Rollback Checklist

1. **Secrets:** Provision unique `DATABASE_URL`, `ADMIN_SESSION_SECRET`, `ADMIN_API_TOKEN`, `STRIPE_*`, `RESEND_API_KEY`, `UPSTASH_REDIS_REST_*` in hosting secret manager (never bake into Docker images).
2. **Pre-deploy:** Pass `.github/workflows/ci.yml` (`typecheck`, `lint`, `build`, `db:migrate:dry`).
3. **Database:** Take snapshot/backup, run `npx prisma migrate deploy` (non-destructive forward migrations only).
4. **Cutover:** Route traffic only after `/api/health/ready` returns `200`.
5. **Rollback:** Keep previous container image/deployment tagged; roll back app image immediately on error spike (ensure DB migrations are expand-and-contract backward compatible).
6. **Secret Rotation:** Rotate `ADMIN_SESSION_SECRET` (invalidates all active cookies immediately) and rotate `ADMIN_API_TOKEN` during scheduled window.
