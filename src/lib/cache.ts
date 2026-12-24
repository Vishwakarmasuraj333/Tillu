/**
 * Optional Redis REST adapter (Upstash-compatible) with safe in-memory fallback.
 * - Zero mandatory runtime dependencies for local development.
 * - Per-tenant key namespacing prevents cross-tenant cache leakage.
 * - Handles Redis outages gracefully without breaking user requests.
 */

import {
  categorizeError,
  recordIntegrationFailure,
  recordIntegrationSuccess,
} from "@/lib/integrations";

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const memoryCache = new Map<string, MemoryEntry>();
const MAX_MEMORY_KEYS = 2000;

let hits = 0;
let misses = 0;

function getRedisRestConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isDistributedRedisConfigured(): boolean {
  return getRedisRestConfig() !== null;
}

export function getCacheStats() {
  const total = hits + misses;
  return {
    backend: isDistributedRedisConfigured() ? "redis_rest" : "in_memory_fallback",
    hits,
    misses,
    hitRatio: total > 0 ? Number((hits / total).toFixed(3)) : null,
    memoryEntries: memoryCache.size,
  };
}

export function tenantCacheKey(
  organizationId: string,
  namespace: string,
  key: string
): string {
  const safeOrg = organizationId.replace(/[^a-zA-Z0-9_-]/g, "");
  const safeNs = namespace.replace(/[^a-zA-Z0-9_-]/g, "");
  const safeKey = key.replace(/[^a-zA-Z0-9_.:-]/g, "");
  if (!safeOrg || !safeNs || !safeKey) {
    throw new Error("tenantCacheKey requires non-empty organizationId, namespace, and key.");
  }
  return `tillu:v2:org:${safeOrg}:${safeNs}:${safeKey}`;
}

function pruneExpiredOrOldestMemoryEntries(now: number): void {
  if (memoryCache.size < MAX_MEMORY_KEYS) return;
  for (const [k, v] of memoryCache.entries()) {
    if (v.expiresAt <= now) memoryCache.delete(k);
  }
  if (memoryCache.size >= MAX_MEMORY_KEYS) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
}

async function redisCommand(command: (string | number)[]): Promise<unknown> {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) {
      recordIntegrationFailure("redis", categorizeError(null, res.status));
      throw new Error(`Redis REST HTTP ${res.status}`);
    }
    const data = (await res.json()) as { result?: unknown; error?: string };
    if (data.error) {
      recordIntegrationFailure("redis", "redis_error");
      throw new Error(`Redis REST error: ${data.error}`);
    }
    recordIntegrationSuccess("redis");
    return data.result ?? null;
  } catch (err) {
    if (!(err instanceof Error && err.message.startsWith("Redis REST "))) {
      recordIntegrationFailure("redis", categorizeError(err));
    }
    throw err;
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (isDistributedRedisConfigured()) {
    try {
      const raw = await redisCommand(["GET", key]);
      if (typeof raw === "string") {
        hits += 1;
        return JSON.parse(raw) as T;
      }
      misses += 1;
      return null;
    } catch {
      // Graceful fallback to local memory on transient Redis outage
    }
  }

  const entry = memoryCache.get(key);
  if (!entry || entry.expiresAt <= Date.now()) {
    if (entry) memoryCache.delete(key);
    misses += 1;
    return null;
  }
  try {
    const parsed = JSON.parse(entry.value) as T;
    hits += 1;
    return parsed;
  } catch {
    memoryCache.delete(key);
    misses += 1;
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds = 60
): Promise<void> {
  const serialized = JSON.stringify(value);
  const safeTtl = Math.max(1, Math.min(ttlSeconds, 3600));

  if (isDistributedRedisConfigured()) {
    try {
      await redisCommand(["SET", key, serialized, "EX", safeTtl]);
      return;
    } catch {
      // Fallback below
    }
  }

  const now = Date.now();
  pruneExpiredOrOldestMemoryEntries(now);
  memoryCache.set(key, {
    value: serialized,
    expiresAt: now + safeTtl * 1000,
  });
}

export async function cacheDelete(key: string): Promise<void> {
  memoryCache.delete(key);
  if (isDistributedRedisConfigured()) {
    try {
      await redisCommand(["DEL", key]);
    } catch {
      // Best-effort invalidation
    }
  }
}

const ATOMIC_RATE_LIMIT_LUA = `
local c = redis.call('INCR', KEYS[1])
local t = redis.call('TTL', KEYS[1])
if c == 1 or t < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  t = tonumber(ARGV[1])
end
return {c, t}
`.trim();

/**
 * Atomic distributed fixed-window rate limit counter (single-round-trip Lua EVAL).
 * Falls back cleanly to single-instance Map when Redis REST is not configured or unavailable.
 */
export async function checkDistributedRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; retryAfterSec: number; backend: "redis_rest" | "in_memory" }> {
  const fullKey = `tillu:v2:rl:${key}`;
  const safeWindow = Math.max(1, Math.floor(windowSeconds));
  if (isDistributedRedisConfigured()) {
    try {
      const res = await redisCommand(["EVAL", ATOMIC_RATE_LIMIT_LUA, 1, fullKey, safeWindow]);
      if (Array.isArray(res) && res.length >= 2) {
        const count = Number(res[0]) || 1;
        const ttl = Math.max(1, Number(res[1]) || safeWindow);
        if (count > maxRequests) {
          return { allowed: false, retryAfterSec: ttl, backend: "redis_rest" };
        }
        return { allowed: true, retryAfterSec: 0, backend: "redis_rest" };
      }
      throw new Error("Redis REST invalid EVAL response");
    } catch {
      // Fall through safely to in-memory limiter during Redis outage
    }
  }

  const now = Date.now();
  const existing = memoryCache.get(fullKey);
  if (!existing || existing.expiresAt <= now) {
    pruneExpiredOrOldestMemoryEntries(now);
    memoryCache.set(fullKey, {
      value: "1",
      expiresAt: now + safeWindow * 1000,
    });
    return { allowed: true, retryAfterSec: 0, backend: "in_memory" };
  }
  const nextCount = (Number(existing.value) || 0) + 1;
  existing.value = String(nextCount);
  if (nextCount > maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.expiresAt - now) / 1000)),
      backend: "in_memory",
    };
  }
  return { allowed: true, retryAfterSec: 0, backend: "in_memory" };
}
