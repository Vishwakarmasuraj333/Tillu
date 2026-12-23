# Tillu — Event Platform Architecture & Integration Roadmap

This document honestly distinguishes what is **already implemented** in `tillu-web` from the **external event-hosting services** required to turn Tillu's SaaS data foundation into a live 3D virtual/hybrid event platform.

Source-of-truth registry & TypeScript adapter interfaces live in [`src/lib/event-platform.ts`](../src/lib/event-platform.ts).

## Implementation Status Matrix (17 Core Modules)

| # | Module | Status | Current Implementation | Required External Integration |
| - | --- | --- | --- | --- |
| 1 | Organizer Workspace | `implemented` | `/workspace` tenant-isolated portal | Built-in |
| 2 | Event Creation Wizard | `implemented` | 2-step metadata wizard in `/workspace` | Built-in |
| 3 | Event Configuration | `foundation` | Format, dates, capacity, registration notes | Live venue config schema & theme builder |
| 4 | Event Publishing | `foundation` | `draft` → `published` → `unpublished` → `archived` | Public event microsite renderer / subdomain routing |
| 5 | Attendee Registration | `contract_only` | Interface defined | Registration API + Resend + optional Stripe tickets |
| 6 | Attendee Profiles | `contract_only` | Interface defined | Attendee auth + profile tables |
| 7 | Virtual 3D Lobby | `contract_only` | Marketing preview only (`InteractiveVenueShowcase`) | External 3D Venue Engine / WebGL asset pipeline |
| 8 | Exhibition Halls | `contract_only` | Marketing preview only | External 3D Venue Engine + S3/R2 object storage |
| 9 | Exhibitor Stands | `contract_only` | Marketing preview only | External 3D Venue Engine + asset storage + lead capture API |
| 10 | Networking Rooms | `contract_only` | Interface defined | WebRTC SFU (LiveKit / Daily / Agora) |
| 11 | Real-Time Chat | `contract_only` | Interface defined | Flyzoo / Ably / Pusher / Socket.IO |
| 12 | Live Polls | `contract_only` | Interface defined | WebSocket / Realtime DB (Neon Realtime / Ably) |
| 13 | Live Q&A | `contract_only` | Interface defined | WebSocket / Realtime DB |
| 14 | Private Meetings | `contract_only` | Interface defined | Calendly / Cal.com API + video room provisioning |
| 15 | Video & Audio | `contract_only` | Interface defined | LiveKit / Daily.co / Zoom SDK |
| 16 | Live Streaming | `contract_only` | Interface defined | Mux / Cloudflare Stream / Vimeo Live / Zoom Webinar |
| 17 | Event Analytics | `contract_only` | Interface defined | Telemetry ingestion pipeline + analytics warehouse |

## Adapter Interfaces Defined

`src/lib/event-platform.ts` exports clean contracts ready for provider implementations without modifying core SaaS modules:

- `VirtualVenueEngineAdapter` (`provisionVenue`, `publishVenue`, `getVenueHealth`)
- `VideoProviderAdapter` (`createRoom`, `issueParticipantToken`)
- `LiveStreamAdapter` (`createBroadcast`, `endBroadcast`)
- `RealtimeEngagementAdapter` (`publishPoll`, `sendChatMessage`)

## Recommended Phased Integration Plan

1. **Phase A — Database & Auth Cutover:** Wire `DATABASE_URL` (PostgreSQL), run Prisma migrations, migrate JSON data, and configure Resend + Stripe.
2. **Phase B — Attendee Registration & Microsites:** Add `Attendee`, `Ticket`, and `Registration` models; expose public `/e/[slug]` microsites for `published` events.
3. **Phase C — Realtime Engagement:** Integrate Ably/Neon Realtime for chat, polls, Q&A, and Calendly/Cal.com for 1:1 matchmaking.
4. **Phase D — Media & Live Streaming:** Integrate LiveKit/Daily for networking rooms and Mux/Cloudflare Stream/Zoom for keynotes.
5. **Phase E — 3D Venue Engine:** Connect the external 3D venue provisioning service via `VirtualVenueEngineAdapter`, backed by S3/R2 object storage for exhibitor brochures and branding assets.
