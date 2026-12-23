import { NextResponse } from "next/server";
import {
  appendAuditLog,
  mutateSaasStore,
  verifyPassword,
} from "@/lib/admin-store";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  createAdminSessionCookie,
  getClientIp,
  shouldUseSecureCookie,
  timingSafeTokenEqual,
  verifySameOriginCsrf,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";
import type { AdminSessionUser } from "@/types/admin";

export async function POST(request: Request) {
  const configuredToken = process.env.ADMIN_API_TOKEN;
  if (!configuredToken) {
    return NextResponse.json(
      {
        ok: false,
        message: "ADMIN_API_TOKEN is not configured on this server.",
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
  const limit = checkRateLimit(`admin-login:${ipHash || "anon"}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many sign-in attempts. Please wait and retry." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: { token?: string; email?: string; password?: string };
  try {
    body = (await request.json()) as {
      token?: string;
      email?: string;
      password?: string;
    };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  let sessionUser: AdminSessionUser | null = null;

  // Mode A: Root Operator Token Login (Super Admin)
  if (typeof body.token === "string" && body.token.trim().length > 0) {
    const provided = body.token.trim();
    if (!timingSafeTokenEqual(provided, configuredToken)) {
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
        { ok: false, message: "Invalid admin access token." },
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
  } else if (
    typeof body.email === "string" &&
    typeof body.password === "string"
  ) {
    // Mode B: Individual RBAC Staff Account Login (scrypt-verified)
    const emailNormalized = body.email.trim().toLowerCase();
    const matched = await mutateSaasStore((store) => {
      const user = store.adminUsers.find(
        (u) => u.email.toLowerCase() === emailNormalized
      );
      if (!user || !user.active) return null;
      if (!verifyPassword(body.password ?? "", user.passwordHash)) return null;
      user.lastLoginAt = new Date().toISOString();
      user.updatedAt = user.lastLoginAt;
      return user;
    });

    if (!matched) {
      await appendAuditLog({
        actorId: null,
        actorEmail: emailNormalized || "unknown",
        actorRole: "unauthenticated",
        action: "auth.login_failed",
        entityType: "session",
        metadata: { method: "password" },
        ipHash,
      });
      return NextResponse.json(
        { ok: false, message: "Invalid email or password, or account inactive." },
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
  } else {
    return NextResponse.json(
      { ok: false, message: "Provide an operator token or email and password." },
      { status: 400 }
    );
  }

  const session = createAdminSessionCookie(sessionUser);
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
