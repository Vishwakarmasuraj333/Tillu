import { NextResponse } from "next/server";
import {
  appendAuditLog,
  hashPassword,
  hashResetToken,
  mutateSaasStore,
} from "@/lib/admin-store";
import { checkDistributedRateLimit } from "@/lib/cache";
import {
  getClientIp,
  verifySameOriginCsrf,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { resetPasswordSchema } from "@/schemas/admin";

export async function POST(request: Request) {
  if (!verifySameOriginCsrf(request)) {
    return NextResponse.json(
      { ok: false, message: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  const ipHash = hashIp(getClientIp(request));
  const limit = await checkDistributedRateLimit(`admin-reset:${ipHash || "anon"}`, 8, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many reset attempts. Please wait and retry." },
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

  const parsed = resetPasswordSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Provide a valid reset token and a password of at least 10 characters.",
      },
      { status: 400 }
    );
  }

  const tokenHash = hashResetToken(parsed.data.token);
  const now = new Date();
  const nowIso = now.toISOString();
  const newPasswordHash = hashPassword(parsed.data.password);

  const result = await mutateSaasStore((store) => {
    const tokenRecord = store.passwordResetTokens.find(
      (t) => t.tokenHash === tokenHash
    );
    if (!tokenRecord || tokenRecord.usedAt) {
      return { error: "This reset link is invalid or has already been used." as const };
    }
    if (new Date(tokenRecord.expiresAt).getTime() <= now.getTime()) {
      return { error: "This reset link has expired. Please request a new one." as const };
    }

    const user = store.adminUsers.find((u) => u.id === tokenRecord.userId);
    if (!user || !user.active) {
      return { error: "This reset link is invalid or has already been used." as const };
    }

    user.passwordHash = newPasswordHash;
    user.passwordChangedAt = nowIso;
    user.updatedAt = nowIso;

    // Mark current token and any other outstanding tokens for this user as used
    for (const t of store.passwordResetTokens) {
      if (t.userId === user.id && !t.usedAt) {
        t.usedAt = nowIso;
      }
    }

    return { userId: user.id, email: user.email, role: user.role };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: 400 }
    );
  }

  await appendAuditLog({
    actorId: result.userId,
    actorEmail: result.email,
    actorRole: result.role,
    action: "auth.password_reset_completed",
    entityType: "admin_user",
    entityId: result.userId,
    ipHash,
  });

  return NextResponse.json({
    ok: true,
    message: "Password updated successfully. You can now sign in with your new password.",
  });
}
