import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  appendAuditLog,
  hashResetToken,
  makeId,
  mutateSaasStore,
} from "@/lib/admin-store";
import { checkDistributedRateLimit } from "@/lib/cache";
import {
  getClientIp,
  verifySameOriginCsrf,
} from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { SITE_URL } from "@/lib/utils";
import { forgotPasswordSchema } from "@/schemas/admin";
import { dispatchPasswordResetEmail } from "@/services/notifications";

const GENERIC_MESSAGE =
  "If an active admin account matches that email, a single-use password reset link has been sent (expires in 30 minutes).";

const RESET_TTL_MS = 30 * 60 * 1000;

export async function POST(request: Request) {
  if (!verifySameOriginCsrf(request)) {
    return NextResponse.json(
      { ok: false, message: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  const ipHash = hashIp(getClientIp(request));
  const limit = await checkDistributedRateLimit(`admin-forgot:${ipHash || "anon"}`, 5, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many reset requests. Please wait before retrying." },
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

  const parsed = forgotPasswordSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashResetToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_TTL_MS).toISOString();

  const issued = await mutateSaasStore((store) => {
    const user = store.adminUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.active
    );
    if (!user) return null;

    // Invalidate any prior unused reset tokens for this user
    for (const existing of store.passwordResetTokens) {
      if (existing.userId === user.id && !existing.usedAt) {
        existing.usedAt = now.toISOString();
      }
    }

    store.passwordResetTokens.unshift({
      id: makeId("rst"),
      userId: user.id,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: now.toISOString(),
    });

    // Bound stored reset tokens
    if (store.passwordResetTokens.length > 200) {
      store.passwordResetTokens = store.passwordResetTokens.slice(0, 200);
    }

    return { userId: user.id, name: user.name, email: user.email };
  });

  if (issued) {
    const resetBase =
      process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;
    const resetUrl = `${resetBase.replace(/\/$/, "")}/admin?reset_token=${encodeURIComponent(rawToken)}`;
    const emailStatus = await dispatchPasswordResetEmail({
      to: issued.email,
      name: issued.name,
      resetUrl,
    });

    await appendAuditLog({
      actorId: issued.userId,
      actorEmail: issued.email,
      actorRole: "system",
      action: "auth.password_reset_requested",
      entityType: "admin_user",
      entityId: issued.userId,
      metadata: { emailStatus },
      ipHash,
    });

    return NextResponse.json({
      ok: true,
      emailConfigured: emailStatus !== "not_configured",
      message:
        emailStatus === "not_configured"
          ? `${GENERIC_MESSAGE} (Note: Email delivery is not configured on this server — set RESEND_API_KEY to send reset emails, or ask a Super Admin to rotate your password.)`
          : GENERIC_MESSAGE,
    });
  }

  // Always return identical HTTP 200 structure for unknown emails (prevent enumeration)
  return NextResponse.json({
    ok: true,
    emailConfigured: Boolean(process.env.RESEND_API_KEY),
    message: process.env.RESEND_API_KEY
      ? GENERIC_MESSAGE
      : `${GENERIC_MESSAGE} (Note: Email delivery is not configured on this server — set RESEND_API_KEY to send reset emails, or ask a Super Admin to rotate your password.)`,
  });
}
