/**
 * Tillu Event Platform — Module Registry & External Engine Integration Contracts
 *
 * Truthful status taxonomy:
 *   - "implemented": Functional in this repository today
 *   - "foundation": Data model & admin/workspace CRUD implemented; live engine pending
 *   - "contract_only": TypeScript interface defined; external service/engine required
 */

export type ModuleImplementationStatus =
  | "implemented"
  | "foundation"
  | "contract_only";

export interface EventPlatformModule {
  id: string;
  name: string;
  status: ModuleImplementationStatus;
  category: "management" | "venues" | "engagement" | "media" | "analytics";
  summary: string;
  requiredIntegration: string;
}

export const EVENT_PLATFORM_MODULES: EventPlatformModule[] = [
  {
    id: "organizer_workspace",
    name: "Organizer Workspace",
    status: "implemented",
    category: "management",
    summary: "Tenant-isolated /workspace portal with org profile, events, team, billing & settings.",
    requiredIntegration: "Built-in",
  },
  {
    id: "event_creation_wizard",
    name: "Event Creation Wizard",
    status: "implemented",
    category: "management",
    summary: "Guided multi-step wizard for event metadata, format, schedule, capacity & notes.",
    requiredIntegration: "Built-in",
  },
  {
    id: "event_configuration",
    name: "Event Configuration",
    status: "foundation",
    category: "management",
    summary: "Stores format, dates, expected attendees, description & registration instructions.",
    requiredIntegration: "Live venue config schema & theme builder API",
  },
  {
    id: "event_publishing",
    name: "Event Publishing Lifecycle",
    status: "foundation",
    category: "management",
    summary: "Draft, published, unpublished & archived state transitions with audit logging.",
    requiredIntegration: "Public event microsite renderer / custom subdomain routing",
  },
  {
    id: "attendee_registration",
    name: "Attendee Registration",
    status: "contract_only",
    category: "management",
    summary: "Ticketing, registration forms, badges & attendee confirmation emails.",
    requiredIntegration: "Registration API + Resend + optional Stripe tickets",
  },
  {
    id: "attendee_profiles",
    name: "Attendee Profiles",
    status: "contract_only",
    category: "management",
    summary: "Directory, interests, matchmaking preferences & privacy controls.",
    requiredIntegration: "Attendee auth + PostgreSQL profile tables",
  },
  {
    id: "virtual_lobby",
    name: "Virtual 3D Lobby",
    status: "contract_only",
    category: "venues",
    summary: "Interactive branded welcome lobby with hotspots linking halls & auditoriums.",
    requiredIntegration: "External 3D Venue Engine / WebGL Scene Asset Pipeline",
  },
  {
    id: "exhibition_halls",
    name: "Exhibition Halls",
    status: "contract_only",
    category: "venues",
    summary: "Navigable halls organizing sponsor tiers and exhibitor booth grids.",
    requiredIntegration: "External 3D Venue Engine + CMS Asset Storage (S3/R2)",
  },
  {
    id: "exhibitor_stands",
    name: "Exhibitor Stands",
    status: "contract_only",
    category: "venues",
    summary: "Branded stands with brochures, videos, booth staff & lead capture.",
    requiredIntegration: "External 3D Venue Engine + File Storage + Lead API",
  },
  {
    id: "networking_rooms",
    name: "Networking Rooms",
    status: "contract_only",
    category: "venues",
    summary: "Topic lounges, breakout rooms & speed networking tables.",
    requiredIntegration: "WebRTC SFU (LiveKit / Daily / Agora)",
  },
  {
    id: "chat",
    name: "Real-Time Chat",
    status: "contract_only",
    category: "engagement",
    summary: "Lobby, booth & 1:1 attendee direct messaging with moderation.",
    requiredIntegration: "Flyzoo / Ably / Pusher / Socket.IO service",
  },
  {
    id: "polls",
    name: "Live Polls",
    status: "contract_only",
    category: "engagement",
    summary: "Real-time audience voting with live percentage updates in auditoriums.",
    requiredIntegration: "WebSocket / Realtime DB (Neon Realtime / Ably)",
  },
  {
    id: "qa",
    name: "Live Q&A",
    status: "contract_only",
    category: "engagement",
    summary: "Moderated attendee questions, upvoting & speaker queue.",
    requiredIntegration: "WebSocket / Realtime DB",
  },
  {
    id: "private_meetings",
    name: "Private Meetings & Matchmaking",
    status: "contract_only",
    category: "engagement",
    summary: "Calendar slot booking & 1:1 meeting room scheduling.",
    requiredIntegration: "Calendly / Cal.com API + Video room provisioning",
  },
  {
    id: "video_audio",
    name: "Video & Audio Calls",
    status: "contract_only",
    category: "media",
    summary: "Multi-party audio/video rooms for exhibitors and attendees.",
    requiredIntegration: "LiveKit / Daily.co / Zoom SDK",
  },
  {
    id: "live_streaming",
    name: "Live Streaming",
    status: "contract_only",
    category: "media",
    summary: "Low-latency keynote broadcast, DVR playback & simulcast.",
    requiredIntegration: "Mux / Cloudflare Stream / Vimeo Live / Zoom Webinar",
  },
  {
    id: "event_analytics",
    name: "Event Telemetry & Analytics",
    status: "contract_only",
    category: "analytics",
    summary: "Session attendance, booth visits, brochure downloads & dwell time.",
    requiredIntegration: "Telemetry ingestion pipeline + ClickHouse/Postgres warehouse",
  },
];

/* ---------------- External Provider Adapter Interfaces ---------------- */

export interface VirtualVenueEngineAdapter {
  provisionVenue(eventId: string, config: { templateId: string; brandPrimaryHex: string }): Promise<{
    venueUrl: string;
    engineRef: string;
  }>;
  publishVenue(engineRef: string): Promise<{ live: boolean; publishedAt: string }>;
  getVenueHealth(engineRef: string): Promise<{ online: boolean; activeUsers: number }>;
}

export interface VideoProviderAdapter {
  createRoom(roomName: string, options: { maxParticipants: number; recording: boolean }): Promise<{
    roomId: string;
    joinUrl: string;
  }>;
  issueParticipantToken(roomId: string, participant: { id: string; name: string; role: "host" | "speaker" | "attendee" }): Promise<string>;
}

export interface LiveStreamAdapter {
  createBroadcast(eventId: string, title: string): Promise<{
    streamId: string;
    ingestUrl: string;
    playbackUrl: string;
  }>;
  endBroadcast(streamId: string): Promise<void>;
}

export interface RealtimeEngagementAdapter {
  publishPoll(channelId: string, poll: { id: string; question: string; options: string[] }): Promise<void>;
  sendChatMessage(channelId: string, message: { senderId: string; body: string }): Promise<void>;
}
