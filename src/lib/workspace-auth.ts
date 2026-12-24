import { NextResponse } from "next/server";
import { mapAdminRoleToWorkspaceRole, readSaasStore } from "@/lib/admin-store";
import {
  parseCookieHeader,
  verifySameOriginCsrf,
  verifyWorkspaceSessionWithMeta,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/security";
import type { WorkspaceSessionUser } from "@/types/admin";

export type WorkspaceAuthResult =
  | { ok: true; user: WorkspaceSessionUser }
  | { ok: false; response: NextResponse };

export async function authenticateWorkspaceRequest(
  request: Request
): Promise<WorkspaceAuthResult> {
  if (!process.env.ADMIN_API_TOKEN && !process.env.ADMIN_SESSION_SECRET) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          message:
            "Session signing secret (ADMIN_API_TOKEN or ADMIN_SESSION_SECRET) is not configured.",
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

  const cookieVal = parseCookieHeader(
    request.headers.get("cookie"),
    WORKSPACE_COOKIE_NAME
  );
  const verified = verifyWorkspaceSessionWithMeta(cookieVal);
  if (!verified) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Unauthorized. Please sign in to your workspace." },
        { status: 401 }
      ),
    };
  }
  const decoded = verified.user;

  // Live DB/store check ensures deactivated users, password resets, or deleted orgs lose access immediately
  const store = await readSaasStore();
  const record = store.adminUsers.find((u) => u.id === decoded.userId);
  if (!record || !record.active || !record.organizationId) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Account inactive or not assigned to an organization." },
        { status: 401 }
      ),
    };
  }

  if (record.passwordChangedAt && typeof verified.iat === "number") {
    const changedSec = Math.floor(new Date(record.passwordChangedAt).getTime() / 1000);
    if (verified.iat < changedSec) {
      return {
        ok: false,
        response: NextResponse.json(
          { ok: false, message: "Session expired after password change. Please sign in again." },
          { status: 401 }
        ),
      };
    }
  }

  const orgExists = store.organizations.some((o) => o.id === record.organizationId);
  if (!orgExists) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, message: "Organization no longer exists." },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    user: {
      userId: record.id,
      email: record.email,
      name: record.name,
      organizationId: record.organizationId,
      role: mapAdminRoleToWorkspaceRole(record.role),
    },
  };
}
