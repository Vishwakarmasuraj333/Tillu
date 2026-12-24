import { NextResponse } from "next/server";
import {
  appendAuditLog,
  mutateSaasStore,
  verifyPassword,
} from "@/lib/admin-store";
import { checkDistributedRateLimit } from "@/lib/cache";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionCookie,
  getClientIp,
  shouldUseSecureCookie,
  timingSafeTokenEqual,
  verifySameOriginCsrf,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { adminLoginSchema } from "@/schemas/admin";
import type { AdminSessionUser } from "@/types/admin";

export async function POST(request: Request) {
  const configuredToken = process.env.ADMIN_API_TOKEN;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  if (!configuredToken && !sessionSecret) {
    return NextResponse.json(
      {
        ok: false,
        message: "Admin authentication is not configured on this server.",
      },
      { status: 503 }
    );
  }

  if (!verifySameOriginCsrf(request)) {
    return NextResponse.json(
      { ok: false, message: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  const ipHash = hashIp(getClientIp(request));
  const limit = await checkDistributedRateLimit(`admin-login:${ipHash || "anon"}`, 10, 10 * 60);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many sign-in attempts. Please wait and retry." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON object payload." },
      { status: 400 }
    );
  }
  const body = rawBody as {
    token?: unknown;
    email?: unknown;
    password?: unknown;
    rememberMe?: unknown;
  };

  let sessionUser: AdminSessionUser | null = null;
  let rememberMe = false;

  // Mode A: Individual Email + Password RBAC Account Login (primary method)
  if ("email" in body || "password" in body) {
    const parsed = adminLoginSchema.safeParse({
      email: body.email,
      password: body.password,
      rememberMe: Boolean(body.rememberMe),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    rememberMe = Boolean(parsed.data.rememberMe);
    const emailNormalized = parsed.data.email.toLowerCase();
    const candidatePassword = parsed.data.password;

    const matched = await mutateSaasStore((store) => {
      const user = store.adminUsers.find(
        (u) => u.email.toLowerCase() === emailNormalized
      );
      if (!user || !user.active) return null;
      if (!verifyPassword(candidatePassword, user.passwordHash)) return null;
      user.lastLoginAt = new Date().toISOString();
      user.updatedAt = user.lastLoginAt;
      return user;
    });

    if (!matched) {
      await appendAuditLog({
        actorId: null,
        actorEmail: emailNormalized,
        actorRole: "unauthenticated",
        action: "auth.login_failed",
        entityType: "session",
        metadata: { method: "password" },
        ipHash,
      });
      // Generic message prevents account enumeration
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    sessionUser = {
      userId: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role,
      organizationId: matched.organizationId,
    };
  } else if (
    configuredToken &&
    typeof body.token === "string" &&
    body.token.trim().length > 0
  ) {
    // Mode B: Backward-compatible emergency operator API token access
    const provided = body.token.trim();
    if (provided.length > 512 || !timingSafeTokenEqual(provided, configuredToken)) {
      await appendAuditLog({
        actorId: null,
        actorEmail: "unknown",
        actorRole: "unauthenticated",
        action: "auth.login_failed",
        entityType: "session",
        metadata: { method: "operator_token" },
        ipHash,
      });
      return NextResponse.json(
        { ok: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }
    sessionUser = {
      userId: "root_operator",
      email: "operator@tillu.co.uk",
      name: "Tillu Super Admin",
      role: "super_admin",
      organizationId: null,
    };
  } else {
    return NextResponse.json(
      { ok: false, message: "Email and password are required." },
      { status: 400 }
    );
  }

  const session = createAdminSessionCookie(sessionUser, rememberMe);
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Failed to initialize session." },
      { status: 500 }
    );
  }

  await appendAuditLog({
    actorId: sessionUser.userId,
    actorEmail: sessionUser.email,
    actorRole: sessionUser.role,
    action: "auth.login_succeeded",
    entityType: "session",
    entityId: sessionUser.userId,
    metadata: { rememberMe },
    ipHash,
  });

  const response = NextResponse.json({ ok: true, user: sessionUser });
  response.cookies.set(ADMIN_COOKIE_NAME, session.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}
