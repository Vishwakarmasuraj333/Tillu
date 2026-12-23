import { NextResponse } from "next/server";
import { appendAuditLog } from "@/lib/admin-store";
import {
  ADMIN_COOKIE_NAME,
  getClientIp,
  parseCookieHeader,
  shouldUseSecureCookie,
  verifyAdminSessionPayload,
  verifySameOriginCsrf,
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
    ADMIN_COOKIE_NAME
  );
  const user = verifyAdminSessionPayload(cookieVal);

  if (user) {
    await appendAuditLog({
      actorId: user.userId,
      actorEmail: user.email,
      actorRole: user.role,
      action: "auth.logout",
      entityType: "session",
      entityId: user.userId,
      ipHash: hashIp(getClientIp(request)),
    }).catch(() => {});
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 0,
  });
  return response;
}
