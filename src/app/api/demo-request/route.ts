import { NextResponse } from "next/server";
import { demoRequestSchema } from "@/schemas/forms";
import {
  checkRateLimit,
  getClientIp,
  verifyHumanChallenge,
} from "@/lib/security";
import {
  hashIp,
  saveDemoRequest,
  updateDemoDeliveryStatus,
} from "@/lib/storage";
import { appendNotification } from "@/lib/admin-store";
import { dispatchDemoNotification } from "@/services/notifications";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = hashIp(ip);
  const limit = checkRateLimit(`demo:${ipHash || "anon"}`, 6, 10 * 60 * 1000);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many demo requests from this connection. Please retry later.",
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

  const parsed = demoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please review the highlighted fields before submitting.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const {
    fullName,
    businessEmail,
    company,
    role,
    phone,
    eventType,
    expectedAttendees,
    targetTimeline,
    preferredContact,
    goals,
    recaptchaToken,
    turnstileToken,
  } = parsed.data;

  const humanVerified = await verifyHumanChallenge({
    recaptchaToken,
    turnstileToken,
    remoteIp: ip,
  });
  if (!humanVerified) {
    return NextResponse.json(
      { ok: false, message: "Spam verification failed. Please retry." },
      { status: 400 }
    );
  }

  try {
    const initial = await saveDemoRequest({
      fullName,
      businessEmail,
      company,
      role,
      phone,
      eventType,
      expectedAttendees,
      targetTimeline,
      preferredContact,
      goals,
      emailStatus: "not_configured",
      crmStatus: "not_configured",
      ipHash,
    });

    await appendNotification({
      category: "demo",
      title: `New Demo Request: ${company}`,
      detail: `${fullName} (${eventType}, ${expectedAttendees} attendees)`,
      entityType: "demo",
      entityId: initial.id,
    }).catch(() => {});

    const dispatch = await dispatchDemoNotification({
      id: initial.id,
      fullName,
      businessEmail,
      company,
      role,
      phone,
      eventType,
      expectedAttendees,
      targetTimeline,
      preferredContact,
      goals,
    });

    await updateDemoDeliveryStatus(initial.id, dispatch).catch(() => {});

    return NextResponse.json(
      {
        ok: true,
        id: initial.id,
        persisted: true,
        emailStatus: dispatch.emailStatus,
        crmStatus: dispatch.crmStatus,
        message:
          dispatch.emailStatus === "sent"
            ? "Demo request received and sent to the Tillu specialists. We will reach out shortly."
            : "Thank you — your demo request has been safely received. Our team will review it shortly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Unable to save your demo request right now. Please contact hello@tillu.co.uk or call +44 (0) 23 8097 0305.",
      },
      { status: 500 }
    );
  }
}
