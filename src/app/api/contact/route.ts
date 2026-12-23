import { NextResponse } from "next/server";
import { contactFormSchema } from "@/schemas/forms";
import {
  checkRateLimit,
  getClientIp,
  verifyTurnstileToken,
} from "@/lib/security";
import {
  hashIp,
  saveContactSubmission,
  updateContactDeliveryStatus,
} from "@/lib/storage";
import { appendNotification } from "@/lib/admin-store";
import { dispatchContactNotification } from "@/services/notifications";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = hashIp(ip);
  const limit = checkRateLimit(`contact:${ipHash || "anon"}`, 8, 10 * 60 * 1000);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many enquiries sent recently. Please try again shortly.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = contactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the highlighted fields and try again.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { name, email, phone, subject, message, source, turnstileToken } =
    parsed.data;
  const humanVerified = await verifyTurnstileToken(turnstileToken, ip);
  if (!humanVerified) {
    return NextResponse.json(
      { ok: false, message: "Verification check failed. Please retry." },
      { status: 400 }
    );
  }

  try {
    // Save record first so enquiries are never lost even if email/CRM fails
    const initial = await saveContactSubmission({
      name,
      email,
      phone: phone || "",
      subject,
      message,
      source,
      emailStatus: "not_configured",
      crmStatus: "not_configured",
      ipHash,
    });

    await appendNotification({
      category: "enquiry",
      title: `New Contact Enquiry: ${subject}`,
      detail: `${name} (${email}) submitted via ${source}`,
      entityType: "contact",
      entityId: initial.id,
    }).catch(() => {});

    const dispatch = await dispatchContactNotification({
      id: initial.id,
      name,
      email,
      subject,
      message,
      source,
    });

    await updateContactDeliveryStatus(initial.id, dispatch).catch(() => {});

    return NextResponse.json(
      {
        ok: true,
        id: initial.id,
        persisted: true,
        emailStatus: dispatch.emailStatus,
        crmStatus: dispatch.crmStatus,
        message:
          dispatch.emailStatus === "sent"
            ? "Thank you — your enquiry has been recorded and forwarded to the Tillu team."
            : "Your enquiry has been securely recorded on this server (reference ID attached). External email forwarding is not yet configured in this environment — set RESEND_API_KEY in .env.local to notify hello@tillu.co.uk automatically.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message:
          "We could not save your enquiry right now. Please email hello@tillu.co.uk directly.",
      },
      { status: 500 }
    );
  }
}
