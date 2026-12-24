export type IntegrationState =
  | "not_configured"
  | "configured"
  | "connecting"
  | "connected"
  | "degraded"
  | "failed"
  | "disabled";

export interface IntegrationSnapshot {
  id: string;
  label: string;
  state: IntegrationState;
  lastCheckedAt: string | null;
  lastErrorCategory: string | null;
  circuitOpen: boolean;
  requiredEnv: string[];
}

interface CircuitRecord {
  failures: number;
  openedAt: number | null;
  lastErrorCategory: string | null;
  lastCheckedAt: string | null;
  lastState: IntegrationState | null;
}

const CIRCUIT_FAILURE_THRESHOLD = 4;
const CIRCUIT_COOLDOWN_MS = 30_000;
const circuits = new Map<string, CircuitRecord>();

function getCircuit(id: string): CircuitRecord {
  let rec = circuits.get(id);
  if (!rec) {
    rec = {
      failures: 0,
      openedAt: null,
      lastErrorCategory: null,
      lastCheckedAt: null,
      lastState: null,
    };
    circuits.set(id, rec);
  }
  return rec;
}

export function isCircuitOpen(id: string): boolean {
  const rec = getCircuit(id);
  if (!rec.openedAt) return false;
  if (Date.now() - rec.openedAt >= CIRCUIT_COOLDOWN_MS) {
    // Allow half-open trial call
    rec.openedAt = null;
    rec.failures = Math.max(0, CIRCUIT_FAILURE_THRESHOLD - 1);
    return false;
  }
  return true;
}

export function recordIntegrationSuccess(id: string): void {
  const rec = getCircuit(id);
  rec.failures = 0;
  rec.openedAt = null;
  rec.lastErrorCategory = null;
  rec.lastState = "connected";
  rec.lastCheckedAt = new Date().toISOString();
}

export function recordIntegrationFailure(id: string, category: string): void {
  const rec = getCircuit(id);
  rec.failures += 1;
  rec.lastErrorCategory = category;
  rec.lastCheckedAt = new Date().toISOString();
  if (rec.failures >= CIRCUIT_FAILURE_THRESHOLD) {
    rec.openedAt = Date.now();
    rec.lastState = "failed";
  } else {
    rec.lastState = "degraded";
  }
}

export function categorizeError(err: unknown, httpStatus?: number): string {
  if (httpStatus === 401 || httpStatus === 403) return "auth_error";
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus && httpStatus >= 500) return "upstream_5xx";
  if (httpStatus && httpStatus >= 400) return "client_4xx";
  const name = err instanceof Error ? err.name : "";
  if (name === "TimeoutError" || name === "AbortError") return "timeout";
  return "network_error";
}

/**
 * Retry wrapper strictly for IDEMPOTENT operations only.
 * Uses exponential backoff with full jitter and respects the circuit breaker.
 */
export async function executeIdempotentWithRetry<T>(
  integrationId: string,
  fn: () => Promise<T>,
  opts: { maxAttempts?: number; baseDelayMs?: number } = {}
): Promise<T> {
  if (isCircuitOpen(integrationId)) {
    throw new Error(`Circuit breaker open for integration "${integrationId}"`);
  }
  const maxAttempts = Math.min(Math.max(opts.maxAttempts ?? 3, 1), 5);
  const baseDelayMs = opts.baseDelayMs ?? 150;
  let lastErr: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const value = await fn();
      recordIntegrationSuccess(integrationId);
      return value;
    } catch (err) {
      lastErr = err;
      recordIntegrationFailure(integrationId, categorizeError(err));
      if (attempt < maxAttempts && !isCircuitOpen(integrationId)) {
        const cap = baseDelayMs * 2 ** (attempt - 1);
        const jitterMs = Math.floor(Math.random() * cap);
        await new Promise((r) => setTimeout(r, jitterMs));
      } else {
        break;
      }
    }
  }
  throw lastErr;
}

/**
 * Never reports an integration as "connected" merely because an API key exists.
 * Unverified keys report "configured" until an actual health/request succeeds.
 */
export function getAllIntegrationSnapshots(): IntegrationSnapshot[] {
  const defs: { id: string; label: string; requiredEnv: string[]; configured: boolean }[] = [
    {
      id: "postgresql",
      label: "PostgreSQL (Prisma)",
      requiredEnv: ["DATABASE_URL"],
      configured: Boolean(process.env.DATABASE_URL),
    },
    {
      id: "redis",
      label: "Redis Distributed Cache / Rate Limit",
      requiredEnv: ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"],
      configured: Boolean(
        process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
      ),
    },
    {
      id: "stripe",
      label: "Stripe Billing & Webhooks",
      requiredEnv: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"],
      configured: Boolean(
        process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET
      ),
    },
    {
      id: "resend",
      label: "Resend Transactional Email",
      requiredEnv: ["RESEND_API_KEY"],
      configured: Boolean(process.env.RESEND_API_KEY),
    },
    {
      id: "recaptcha",
      label: "Google reCAPTCHA v2",
      requiredEnv: ["NEXT_PUBLIC_RECAPTCHA_SITE_KEY", "RECAPTCHA_SECRET_KEY"],
      configured: Boolean(
        process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY &&
          process.env.RECAPTCHA_SECRET_KEY
      ),
    },
    {
      id: "turnstile",
      label: "Cloudflare Turnstile",
      requiredEnv: ["NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"],
      configured: Boolean(
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
          process.env.TURNSTILE_SECRET_KEY
      ),
    },
    {
      id: "crm_webhook",
      label: "CRM Webhook",
      requiredEnv: ["CRM_WEBHOOK_URL"],
      configured: Boolean(process.env.CRM_WEBHOOK_URL),
    },
    {
      id: "event_engine",
      label: "Live 3D Event-Hosting Engine",
      requiredEnv: [],
      configured: false,
    },
  ];

  return defs.map((def) => {
    const rec = getCircuit(def.id);
    const open = isCircuitOpen(def.id);
    let state: IntegrationState = "not_configured";
    if (def.configured) {
      state = open ? "failed" : rec.lastState || "configured";
    }
    return {
      id: def.id,
      label: def.label,
      state,
      lastCheckedAt: rec.lastCheckedAt,
      lastErrorCategory: rec.lastErrorCategory,
      circuitOpen: open,
      requiredEnv: def.requiredEnv,
    };
  });
}
