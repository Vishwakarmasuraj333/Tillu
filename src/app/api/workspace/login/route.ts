import { NextResponse } from "next/server";
import {
  appendAuditLog,
  mapAdminRoleToWorkspaceRole,
  mutateSaasStore,
  verifyPassword,
} from "@/lib/admin-store";
import {
  checkRateLimit,
  createWorkspaceSessionCookie,
  getClientIp,
  shouldUseSecureCookie,
  verifySameOriginCsrf,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";

export async function POST(request: Request) {
  if (!process.env.ADMIN_API_TOKEN && !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { ok: false, message: "Workspace authentication is not configured." },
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
  const limit = checkRateLimit(`workspace-login:${ipHash || "anon"}`, 12, 10 * 60 * 1000);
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
  const body = rawBody as { email?: unknown; password?: unknown };

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json(
      { ok: false, message: "Email and password are required." },
      { status: 400 }
    );
  }
  // Guard scrypt against oversized password CPU DoS
  if (password.length > 256) {
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid credentials, inactive account, or no organization assigned.",
      },
      { status: 401 }
    );
  }

  const matched = await mutateSaasStore((store) => {
    const user = store.adminUsers.find(
      (u) => u.email.toLowerCase() === email
    );
    if (!user || !user.active || !user.organizationId) return null;
    if (!store.organizations.some((o) => o.id === user.organizationId)) {
      return null;
    }
    if (!verifyPassword(password, user.passwordHash)) return null;
    user.lastLoginAt = new Date().toISOString();
    user.updatedAt = user.lastLoginAt;
    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      organizationId: user.organizationId,
      role: mapAdminRoleToWorkspaceRole(user.role),
    };
  });

  if (!matched) {
    await appendAuditLog({
      actorId: null,
      actorEmail: email || "unknown",
      actorRole: "workspace_unauthenticated",
      action: "workspace.login_failed",
      entityType: "session",
      ipHash,
    }).catch(() => {});
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid credentials, inactive account, or no organization assigned.",
      },
      { status: 401 }
    );
  }

  const session = createWorkspaceSessionCookie(matched);
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Failed to initialize workspace session." },
      { status: 500 }
    );
  }

  await appendAuditLog({
    actorId: matched.userId,
    actorEmail: matched.email,
    actorRole: `workspace:${matched.role}`,
    action: "workspace.login_succeeded",
    entityType: "organization",
    entityId: matched.organizationId,
    ipHash,
  }).catch(() => {});

  const response = NextResponse.json({ ok: true, user: matched });
  response.cookies.set(WORKSPACE_COOKIE_NAME, session.value, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: session.maxAge,
  });
  return response;
}
