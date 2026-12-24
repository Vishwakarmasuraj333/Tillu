# Tillu — Production Deployment Guide

> **Security Note:** Never commit real API keys, tokens, passwords, or database URLs to Git or paste them into documentation. Store all secrets exclusively in `.env.local` (development) or your hosting provider's encrypted Environment Variables (Vercel / Railway / Fly.io).

---

## 1. Required & Optional Environment Variables

Copy `.env.example` to `.env.local` locally or configure the same keys in Vercel → Project Settings → Environment Variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical site URL (e.g. `https://tillu.co.uk`) for metadata, canonicals, sitemap, robots, and Stripe return URLs |
| `ADMIN_API_TOKEN` | Yes (for `/admin` & `/workspace`) | Root Super Admin sign-in token and fallback signing key. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_SESSION_SECRET` | Recommended | Independent HMAC-SHA256 secret for admin & workspace HTTP-only cookies |
| `DATABASE_URL` | Production | PostgreSQL connection string (e.g. Neon pooled/direct URL with `sslmode=require`) |
| `RESEND_API_KEY` | Optional | Enables outbound email notifications for Contact & Demo forms via Resend |
| `NOTIFICATION_FROM_EMAIL` | Optional | Verified Resend sender (e.g. `Tillu Platform <no-reply@tillu.co.uk>`) |
| `NOTIFICATION_TO_EMAIL` | Optional | Recipient inbox (e.g. `hello@tillu.co.uk`) |
| `CRM_WEBHOOK_URL` | Optional | Outbound HTTPS webhook for HubSpot / Salesforce / Slack / Zapier |
| `CRM_WEBHOOK_SECRET` | Optional | HMAC-SHA256 secret signing `X-Tillu-Signature` header |
| `STRIPE_SECRET_KEY` | Optional | Enables Stripe Checkout & subscription cancel (`sk_test_...` first, then `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Optional | Verifies `stripe-signature` header on `POST /api/billing/webhook` (`whsec_...`) |
| `STRIPE_PRICE_STANDARD` | Optional | Existing Stripe Price ID for Hosted Standard (£99/stand/month) |
| `STRIPE_PRICE_ESSENTIAL` | Optional | Existing Stripe Price ID for Hosted Essential (£199/stand/month) |
| `STRIPE_PRICE_ENTERPRISE` | Optional | Existing Stripe Price ID for Hosted Enterprise (£299/stand/month) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile public site key |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile server-side verification secret |

> **Serverless Persistence Warning:** When deployed to Vercel without `DATABASE_URL`, local `./data/*.json` files are **ephemeral** on serverless functions. Connect PostgreSQL before launching to production.

---

## 2. Provision PostgreSQL (e.g. Neon / Supabase / RDS)

1. Create a production PostgreSQL 16+ database (e.g., via Neon console or CLI).
2. Enable SSL (`?sslmode=require`).
3. Create a separate **staging/dev branch** for non-destructive testing. Never run destructive migrations against production.
4. Set `DATABASE_URL` in `.env.local` (or Vercel).

---

## 3. Install Prisma & Apply Schema Migration

The repository ships with a normalized 14-model schema at `prisma/schema.prisma` (including `WebhookEvent` for Stripe idempotency, unique constraints, indexes, and cascading deletes).

```bash
# 1. Install Prisma runtime and CLI
npm install @prisma/client
npm install -D prisma

# 2. Validate schema and generate client
npx prisma validate
npx prisma generate

# 3. Development / Staging migration
npx prisma migrate dev --name init_tillu_saas

# 4. Production migration (non-interactive)
npx prisma migrate deploy
```

---

## 4. Back Up & Migrate Existing JSON Data (Non-Destructive)

Always preserve `./data/submissions.json` and `./data/saas-admin.json`.

```bash
# 1. Create a manual timestamped backup before doing anything
mkdir -p data/backups
cp data/submissions.json "data/backups/submissions-$(date +%Y%m%d%H%M%S).json"
cp data/saas-admin.json "data/backups/saas-admin-$(date +%Y%m%d%H%M%S).json"

# 2. Pre-flight dry run (checks counts + detects orphan records)
npm run db:migrate:dry

# 3. Execute idempotent upsert migration inside a single transaction
node scripts/migrate-json-to-prisma.mjs --execute

# 4. Verify PostgreSQL row counts match source JSON
node scripts/migrate-json-to-prisma.mjs --verify
```

Re-running `--execute` is safe: every model uses `upsert` on its unique key, preventing duplicates.

---

## 5. Admin Authentication, Super Admin Provisioning & Staff Setup

1. Generate strong signing secrets (store only in `.env.local` or hosting env vars):
   ```bash
   node -e "console.log('ADMIN_SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   node -e "console.log('ADMIN_API_TOKEN=' + require('crypto').randomBytes(32).toString('hex'))"
   ```
   - `ADMIN_SESSION_SECRET` signs HMAC-SHA256 HTTP-only session cookies (`8h` standard, `14d` with Remember Me).
   - `ADMIN_API_TOKEN` is preserved exclusively for automated/emergency API `Bearer` access and is **not** required on the `/admin` login screen.
2. Provision your initial **Super Admin** account via CLI (no default passwords exist):
   ```powershell
   # Windows PowerShell
   $env:SUPER_ADMIN_EMAIL="admin@tillu.co.uk"
   $env:SUPER_ADMIN_NAME="Tillu Owner"
   $env:SUPER_ADMIN_PASSWORD="<strong-unique-password-min-10-chars>"
   node scripts/provision-super-admin.mjs
   ```
   Pass `--update-password` only when intentionally rotating an existing account.
3. Visit `/admin` and sign in using **Email Address + Password**.
4. Under **Team & Roles** (Super Admin only):
   - Leave **Scope = Global Tillu Staff** to create individual `super_admin`, `admin`, `sales_manager`, `event_manager`, or `support_staff` accounts.
   - Select **Scope = Org: `<Organization>`** to provision Customer Workspace accounts that sign in at `/workspace`.
5. Password security:
   - All new and reset passwords are hashed with **bcrypt (`cost 12`)** (`bcryptjs`). Legacy `scrypt` hashes remain transparently verifiable for backward compatibility.
   - Password reset (`/api/admin/forgot-password` → `/api/admin/reset-password`) uses SHA-256-hashed, single-use, 30-minute expiring tokens delivered via **Resend** (`RESEND_API_KEY`) and immediately revokes all older sessions (`passwordChangedAt`).
   - Deactivating an account immediately revokes active sessions.

---

## 6. Resend Email Configuration

1. Verify your sending domain (e.g. `tillu.co.uk`) in Resend (add SPF, DKIM, and DMARC DNS records).
2. Create a Resend API key with sending permission.
3. Set `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, and `NOTIFICATION_TO_EMAIL`.
4. Submit a test enquiry on `/contact` and `/request-demo`.
5. Verify in `/admin` → **Enquiries & CRM** that the badge reads `Email: sent` (not `not configured` or `failed`).

---

## 7. Stripe Billing Configuration (Test Mode First)

1. In Stripe Dashboard (**Test Mode**), copy your secret key (`sk_test_...`) to `STRIPE_SECRET_KEY`.
2. (Recommended) Create recurring GBP monthly prices matching verified Tillu pricing:
   - Standard: `£99` / stand / month → `STRIPE_PRICE_STANDARD`
   - Essential: `£199` / stand / month → `STRIPE_PRICE_ESSENTIAL`
   - Enterprise: `£299` / stand / month → `STRIPE_PRICE_ENTERPRISE`
   *(If omitted, Checkout sends verified inline GBP `price_data` automatically.)*
3. Configure a webhook endpoint pointing to:
   ```
   https://<your-domain>/api/billing/webhook
   ```
   Subscribe to these events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy the webhook signing secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET`.
5. For local webhook testing with Stripe CLI:
   ```bash
   stripe listen --forward-to http://localhost:3000/api/billing/webhook
   stripe trigger checkout.session.completed
   stripe trigger invoice.payment_succeeded
   stripe trigger invoice.payment_failed
   ```
6. Repeat steps 1–4 in **Live Mode** only after end-to-end Test Mode checkout and webhook syncing pass.

---

## 8. Vercel Deployment & Domain Setup

1. Connect the Git repository to Vercel (Framework Preset: **Next.js**).
2. Build Command: `npm run build` (Output: `.next`).
3. Add all required Environment Variables for **Production** (and separate test/staging values for **Preview**).
4. Deploy and confirm build succeeds with zero errors.
5. In Vercel → Domains, attach `tillu.co.uk` and `www.tillu.co.uk`, configure DNS records (`A` / `CNAME`), and confirm automatic TLS certificate issuance.
6. Set `NEXT_PUBLIC_SITE_URL=https://tillu.co.uk` so canonical tags, sitemap, robots, and Stripe redirect URLs match production.

---

## 9. Production Security Checklist

- [ ] `ADMIN_API_TOKEN` and `ADMIN_SESSION_SECRET` are 32+ random bytes and unique per environment.
- [ ] HTTPS enforced (HSTS header is enabled in `next.config.ts`).
- [ ] Security headers confirmed (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- [ ] Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` over HTTPS.
- [ ] Admin & Workspace sessions use domain-separated HMAC signing secrets (a workspace cookie cannot authenticate `/api/admin/*`).
- [ ] Rate limiting: the built-in in-memory limiter protects single instances. For multi-region/serverless production at scale, replace `checkRateLimit()` in `src/lib/security.ts` with Redis / Upstash Rate Limit.
- [ ] `robots.txt` disallows `/api/`, `/admin`, and `/workspace`.
- [ ] `/api/submissions` and `/api/admin/*` return `401` when unauthenticated.
- [ ] `/api/billing/webhook` returns `400` on missing/invalid/expired `stripe-signature`.
- [ ] No real secrets exist in Git history or client bundles (`NEXT_PUBLIC_*` contains only public values).

---

## 10. Backup & Disaster Recovery

- **Automated Database Backups:** Enable point-in-time recovery (PITR) / daily snapshots in Neon or your managed Postgres provider (retain ≥ 7–30 days).
- **Pre-Migration Backups:** `scripts/migrate-json-to-prisma.mjs --execute` writes immutable JSON snapshots into `data/backups/`.
- **Manual Logical Dump:**
  ```bash
  pg_dump "$DATABASE_URL" --format=custom --no-owner --file="tillu-backup-$(date +%Y%m%d).dump"
  ```
- **Restore Test (never onto live production directly):**
  ```bash
  pg_restore --clean --if-exists --no-owner --dbname="$STAGING_DATABASE_URL" tillu-backup-YYYYMMDD.dump
  ```
- **Recovery Verification:** Run `node scripts/migrate-json-to-prisma.mjs --verify` or inspect row counts across `Organization`, `Customer`, `Event`, `Subscription`, `Invoice`, `PaymentRecord`, `ContactSubmission`, `DemoRequest`, and `AuditLog`.
