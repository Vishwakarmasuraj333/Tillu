import { NextResponse } from "next/server";
import { appendAuditLog } from "@/lib/admin-store";
import {
  getClientIp,
  parseCookieHeader,
  shouldUseSecureCookie,
  verifySameOriginCsrf,
  verifyWorkspaceSessionPayload,
  WORKSPACE_COOKIE_NAME,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";

export async function POST(request: Request) {
  if (!verifySameOriginCsrf(request)) {
    return NextResponse.json(
      { ok: false, message: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  const cookieVal = parseCookieHeader(
    request.headers.get("cookie"),
    WORKSPACE_COOKIE_NAME
  );
  const user = verifyWorkspaceSessionPayload(cookieVal);

  if (user) {
    await appendAuditLog({
      actorId: user.userId,
      actorEmail: user.email,
      actorRole: `workspace:${user.role}`,
      action: "workspace.logout",
      entityType: "organization",
      entityId: user.organizationId,
      ipHash: hashIp(getClientIp(request)),
    }).catch(() => {});
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(WORKSPACE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
