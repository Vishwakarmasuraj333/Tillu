import crypto from "crypto";

export interface DispatchResult {
  emailStatus: "sent" | "not_configured" | "failed";
  crmStatus: "sent" | "not_configured" | "failed";
}

async function sendResendEmail(params: {
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<"sent" | "not_configured" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return "not_configured";

  const from =
    process.env.NOTIFICATION_FROM_EMAIL || "Tillu Platform <no-reply@tillu.co.uk>";
  const to = process.env.NOTIFICATION_TO_EMAIL || "hello@tillu.co.uk";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: params.subject,
        html: params.html,
        reply_to: params.replyTo,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[Tillu Email] Resend API returned HTTP", res.status);
      return "failed";
    }
    return "sent";
  } catch {
    console.error("[Tillu Email] Resend API request failed or timed out");
    return "failed";
  }
}

async function sendCrmWebhook(
  event: string,
  payload: Record<string, unknown>
): Promise<"sent" | "not_configured" | "failed"> {
  const webhookUrl = process.env.CRM_WEBHOOK_URL;
  if (!webhookUrl) return "not_configured";

  const body = JSON.stringify({ event, timestamp: new Date().toISOString(), payload });
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (process.env.CRM_WEBHOOK_SECRET) {
    headers["X-Tillu-Signature"] = crypto
      .createHmac("sha256", process.env.CRM_WEBHOOK_SECRET)
      .update(body)
      .digest("hex");
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[Tillu CRM] Webhook returned HTTP", res.status);
      return "failed";
    }
    return "sent";
  } catch {
    console.error("[Tillu CRM] Webhook request failed or timed out");
    return "failed";
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function dispatchContactNotification(payload: {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
}): Promise<DispatchResult> {
  const [emailStatus, crmStatus] = await Promise.all([
    sendResendEmail({
      subject: `[Tillu Contact] ${payload.subject}`,
      replyTo: payload.email,
      html: `
        <h2>New Tillu Website Enquiry</h2>
        <p><strong>Reference:</strong> ${escapeHtml(payload.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p><strong>Source:</strong> ${escapeHtml(payload.source)}</p>
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(payload.message).replace(/\n/g, "<br/>")}</p>
      `,
    }),
    sendCrmWebhook("contact.created", payload),
  ]);

  return { emailStatus, crmStatus };
}

export async function dispatchDemoNotification(payload: {
  id: string;
  fullName: string;
  businessEmail: string;
  company: string;
  role: string;
  phone: string;
  eventType: string;
  expectedAttendees: string;
  targetTimeline: string;
  preferredContact: string;
  goals: string;
}): Promise<DispatchResult> {
  const [emailStatus, crmStatus] = await Promise.all([
    sendResendEmail({
      subject: `[Tillu Demo Request] ${payload.company} — ${payload.fullName}`,
      replyTo: payload.businessEmail,
      html: `
        <h2>New Tillu Demo Request</h2>
        <p><strong>Reference:</strong> ${escapeHtml(payload.id)}</p>
        <p><strong>Name:</strong> ${escapeHtml(payload.fullName)} (${escapeHtml(payload.role || "N/A")})</p>
        <p><strong>Company:</strong> ${escapeHtml(payload.company)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.businessEmail)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(payload.phone || "N/A")}</p>
        <p><strong>Event Type:</strong> ${escapeHtml(payload.eventType)}</p>
        <p><strong>Attendees:</strong> ${escapeHtml(payload.expectedAttendees)}</p>
        <p><strong>Timeline:</strong> ${escapeHtml(payload.targetTimeline)}</p>
        <p><strong>Preferred Contact:</strong> ${escapeHtml(payload.preferredContact)}</p>
        <p><strong>Goals:</strong> ${escapeHtml(payload.goals || "None provided").replace(/\n/g, "<br/>")}</p>
      `,
    }),
    sendCrmWebhook("demo.requested", payload),
  ]);

  return { emailStatus, crmStatus };
}

export async function dispatchPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<"sent" | "not_configured" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return "not_configured";

  const from =
    process.env.NOTIFICATION_FROM_EMAIL || "Tillu Platform <no-reply@tillu.co.uk>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: "[Tillu Admin] Password Reset Request",
        html: `
          <h2>Tillu Admin Password Reset</h2>
          <p>Hello ${escapeHtml(params.name)},</p>
          <p>A password reset was requested for your Tillu Admin account. This single-use link expires in <strong>30 minutes</strong>.</p>
          <p><a href="${escapeHtml(params.resetUrl)}">Reset Your Password</a></p>
          <p>If you did not request this reset, you can safely ignore this email — your password will remain unchanged.</p>
        `,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[Tillu Email] Password reset Resend API returned HTTP", res.status);
      return "failed";
    }
    return "sent";
  } catch {
    console.error("[Tillu Email] Password reset request failed or timed out");
    return "failed";
  }
}
