import crypto from "crypto";
import type { AdminSessionUser, WorkspaceSessionUser } from "@/types/admin";

const bucket = new Map<string, { count: number; resetAt: number }>();
const MAX_RATE_LIMIT_KEYS = 5000;

export const ADMIN_COOKIE_NAME = "tillu_admin_session";
export const WORKSPACE_COOKIE_NAME = "tillu_workspace_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours
const REMEMBER_ME_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

function pruneRateLimitBucket(now: number): void {
  if (bucket.size < MAX_RATE_LIMIT_KEYS) return;
  for (const [k, v] of bucket.entries()) {
    if (v.resetAt <= now) bucket.delete(k);
  }
  // Hard cap if still full under burst attack
  if (bucket.size >= MAX_RATE_LIMIT_KEYS) {
    const oldestKey = bucket.keys().next().value;
    if (oldestKey) bucket.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  maxRequests = 8,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  pruneRateLimitBucket(now);
  const existing = bucket.get(key);

  if (!existing || existing.resetAt <= now) {
    bucket.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  bucket.set(key, existing);
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return request.headers.get("x-real-ip")?.trim() || null;
}

export function shouldUseSecureCookie(request: Request): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (proto === "https") return true;
  try {
    const { hostname } = new URL(request.url);
    return hostname !== "localhost" && hostname !== "127.0.0.1";
  } catch {
    return true;
  }
}

export async function verifyRecaptchaToken(
  token: string | undefined,
  remoteIp: string | null
): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp) formData.append("remoteip", remoteIp);

    const res = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean; score?: number };
    if (!data.success) return false;
    // For reCAPTCHA v3 tokens (score present), require reasonable human score
    if (typeof data.score === "number" && data.score < 0.4) return false;
    return true;
  } catch {
    return false;
  }
}

export async function verifyHumanChallenge(params: {
  recaptchaToken?: string;
  turnstileToken?: string;
  remoteIp: string | null;
}): Promise<boolean> {
  if (process.env.RECAPTCHA_SECRET_KEY) {
    return verifyRecaptchaToken(params.recaptchaToken, params.remoteIp);
  }
  if (process.env.TURNSTILE_SECRET_KEY) {
    return verifyTurnstileToken(params.turnstileToken, params.remoteIp);
  }
  return true;
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string | null
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secret);
    formData.append("response", token);
    if (remoteIp) formData.append("remoteip", remoteIp);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export function timingSafeTokenEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getSigningSecret(scope: "admin" | "workspace"): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_API_TOKEN;
  if (!secret) return null;
  return crypto
    .createHash("sha256")
    .update(`tillu-saas-v2:${scope}:${secret}`)
    .digest("hex");
}

function signPayload(
  payloadObj: Record<string, unknown>,
  scope: "admin" | "workspace",
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS
): {
  value: string;
  maxAge: number;
} | null {
  const secret = getSigningSecret(scope);
  if (!secret) return null;

  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + maxAgeSeconds;
  const nonce = crypto.randomBytes(10).toString("hex");
  const payload = Buffer.from(
    JSON.stringify({ ...payloadObj, scope, iat, exp, nonce })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return { value: `${payload}.${sig}`, maxAge: maxAgeSeconds };
}

function verifyPayload<T>(
  cookieValue: string | undefined,
  scope: "admin" | "workspace"
): (T & { exp: number; iat?: number; scope: string }) | null {
  if (!cookieValue) return null;
  const secret = getSigningSecret(scope);
  if (!secret) return null;

  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!timingSafeTokenEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as T & { exp?: number; scope?: string };
    if (
      parsed.scope !== scope ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed as T & { exp: number; scope: string };
  } catch {
    return null;
  }
}

export function createAdminSessionCookie(
  user?: AdminSessionUser,
  rememberMe = false
): { value: string; maxAge: number } | null {
  const claims: AdminSessionUser = user ?? {
    userId: "root_operator",
    email: "operator@tillu.co.uk",
    name: "Tillu Super Admin",
    role: "super_admin",
    organizationId: null,
  };
  return signPayload(
    { ...claims },
    "admin",
    rememberMe ? REMEMBER_ME_MAX_AGE_SECONDS : SESSION_MAX_AGE_SECONDS
  );
}

export function verifyAdminSessionWithMeta(
  cookieValue: string | undefined
): { user: AdminSessionUser; iat?: number } | null {
  const parsed = verifyPayload<Partial<AdminSessionUser>>(cookieValue, "admin");
  if (!parsed || !parsed.userId || !parsed.email || !parsed.role) return null;
  return {
    user: {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name || parsed.email,
      role: parsed.role,
      organizationId: parsed.organizationId ?? null,
    },
    iat: typeof parsed.iat === "number" ? parsed.iat : undefined,
  };
}

export function verifyAdminSessionPayload(
  cookieValue: string | undefined
): AdminSessionUser | null {
  return verifyAdminSessionWithMeta(cookieValue)?.user ?? null;
}

export function verifyAdminSessionCookie(cookieValue: string | undefined): boolean {
  return verifyAdminSessionPayload(cookieValue) !== null;
}

export function createWorkspaceSessionCookie(
  user: WorkspaceSessionUser
): { value: string; maxAge: number } | null {
  return signPayload({ ...user }, "workspace");
}

export function verifyWorkspaceSessionWithMeta(
  cookieValue: string | undefined
): { user: WorkspaceSessionUser; iat?: number } | null {
  const parsed = verifyPayload<Partial<WorkspaceSessionUser>>(
    cookieValue,
    "workspace"
  );
  if (
    !parsed ||
    !parsed.userId ||
    !parsed.email ||
    !parsed.organizationId ||
    !parsed.role
  ) {
    return null;
  }
  return {
    user: {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name || parsed.email,
      organizationId: parsed.organizationId,
      role: parsed.role,
    },
    iat: typeof parsed.iat === "number" ? parsed.iat : undefined,
  };
}

export function verifyWorkspaceSessionPayload(
  cookieValue: string | undefined
): WorkspaceSessionUser | null {
  return verifyWorkspaceSessionWithMeta(cookieValue)?.user ?? null;
}

export function parseCookieHeader(
  header: string | null,
  name: string
): string | undefined {
  if (!header) return undefined;
  const pairs = header.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(pair.slice(idx + 1).trim());
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

export function verifySameOriginCsrf(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser API clients (curl/tests)

  const rawHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const host = rawHost?.split(",")[0]?.trim();
  if (!host) return false;

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}
