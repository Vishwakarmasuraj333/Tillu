import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { hashIp, removeNewsletterSubscriber } from "@/lib/storage";

const unsubscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(request: Request) {
  const ipHash = hashIp(getClientIp(request));
  const limit = checkRateLimit(`unsub:${ipHash || "anon"}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many requests. Please try again later." },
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

  const parsed = unsubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  const { removed } = await removeNewsletterSubscriber(parsed.data.email);
  return NextResponse.json({
    ok: true,
    removed,
    message: removed
      ? "You have been unsubscribed from the Tillu newsletter list."
      : "No active subscription matched that email address.",
  });
}
