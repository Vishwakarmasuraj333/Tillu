# Tillu — Hybrid, In-Person & Virtual Event Platform

Production-ready Next.js 15 (App Router + TypeScript + Tailwind CSS v4) marketing website, Enterprise SaaS Admin Console, tenant-isolated Customer Workspace, Prisma PostgreSQL schema, Stripe webhook/checkout integration, and automated QA suites for **Tillu** (`tillu.co.uk`).

## Highlights

- **Public Website:** Home, Features (7-tab tour + official YouTube walkthrough `-qXNG-DwYjI`), Pricing (Hosted by Tillu: £99 / £199 / £299 per stand/month + Self Managed V1.0: £10,000 / £20,000 / £30,000 one-time), About Us, Gallery (5-tab showcase + 8-photo official bento collage & lightbox), Blog (search, filter, pagination, detail pages), Contact, Request Demo, Privacy, Terms, `robots.txt`, and `sitemap.xml`.
- **Visual & Motion System:** Deep navy / electric blue / bright cyan palette, Three.js / React Three Fiber 3D hero with WebGL fallback, 8 reusable `AnimatedBackground` variants, top-down word drop animations, cursor spotlight cards, glossy hover sheen, and full `prefers-reduced-motion` support.
- **Enterprise SaaS Admin Console (`/admin`):** 5 RBAC roles, HMAC-signed `HttpOnly` sessions with live revocation, organizations, customers, events, subscriptions, CRM enquiries with internal notes, safe formula-escaped CSV export, notifications, and audit logs.
- **Customer Workspace (`/workspace`):** Strictly tenant-isolated portal with organization profile, 2-step event creation wizard, team roles, subscription/billing view, 17-module event platform readiness matrix, and account settings.
- **Billing & Email Adapters (env-gated):** Stripe Checkout, cancellation, and HMAC-SHA256 webhook sync (`POST /api/billing/webhook`); Resend email delivery and CRM webhooks with honest `not_configured` status persistence until credentials are provided.
- **PostgreSQL Schema & Safe Migration:** Normalized 15-model schema in `prisma/schema.prisma` and idempotent transactional migration helper in `scripts/migrate-json-to-prisma.mjs` (supports `--dry-run`, `--execute`, `--verify`).

## Local Development

```bash
cp .env.example .env.local
# Set ADMIN_API_TOKEN and ADMIN_SESSION_SECRET to enable /admin and /workspace

npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
npm run typecheck      # TypeScript strict check
npm run lint           # ESLint
npm run build          # Production build (44 routes)
npm run db:migrate:dry # Non-destructive migration dry run
npm test               # Public routes, SEO & form API tests
npm run test:admin     # Admin auth, CRUD, RBAC & audit log tests
npm run test:saas      # Multi-tenant isolation, Stripe webhook & security tests
```

## Documentation

- [Production Deployment Guide](docs/PRODUCTION_DEPLOYMENT.md)
- [Event Platform Architecture & Integration Roadmap](docs/EVENT_PLATFORM_ARCHITECTURE.md)
- [Environment Configuration Template](.env.example)

> **Security Note:** Never commit `.env.local`, API keys, tokens, or runtime data files. Set secrets exclusively in your hosting environment.
