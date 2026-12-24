import { NextResponse } from "next/server";
import { refreshSessionUser } from "@/lib/admin-store";
import { hasPermission } from "@/lib/rbac";
import {
  ADMIN_COOKIE_NAME,
  parseCookieHeader,
  timingSafeTokenEqual,
  verifyAdminSessionWithMeta,
  verifySameOriginCsrf,
} from "@/lib/security";
import type { AdminSessionUser, Permission } from "@/types/admin";

export type AuthResult =
  | { ok: true; user: AdminSessionUser }
  | { ok: false; response: NextResponse };

export async function authenticateAdminRequest(
  request: Request,
  requiredPermission: Permission
): Promise<AuthResult> {
  const configuredToken = process.env.ADMIN_API_TOKEN;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  if (!configuredToken && !sessionSecret) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          message:
            "Admin authentication secret (ADMIN_SESSION_SECRET or ADMIN_API_TOKEN) is not configured.",
        },
        { status: 503 }
      ),
    };
  }

  if (!verifySameOriginCsrf(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Cross-origin request rejected." },
        { status: 403 }
      ),
    };
  }

  // 1. Optional emergency Bearer token (maps to root Super Admin when ADMIN_API_TOKEN is set)
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;

  let user: AdminSessionUser | null = null;

  if (
    configuredToken &&
    bearerToken &&
    timingSafeTokenEqual(bearerToken, configuredToken)
  ) {
    user = {
      userId: "root_operator",
      email: "operator@tillu.co.uk",
      name: "Tillu Super Admin",
      role: "super_admin",
      organizationId: null,
    };
  } else {
    // 2. Signed HTTP-only session cookie with live revocation & passwordChangedAt check
    const cookieValue = parseCookieHeader(
      request.headers.get("cookie"),
      ADMIN_COOKIE_NAME
    );
    const verified = verifyAdminSessionWithMeta(cookieValue);
    if (verified) {
      user = await refreshSessionUser(verified.user, verified.iat);
    }
  }

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Unauthorized. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }

  if (!hasPermission(user.role, requiredPermission)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          message: `Forbidden. Role "${user.role}" lacks permission "${requiredPermission}".`,
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user };
}
