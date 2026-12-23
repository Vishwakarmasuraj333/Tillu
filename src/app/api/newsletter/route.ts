import { NextResponse } from "next/server";
import { newsletterSchema } from "@/schemas/forms";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { hashIp, saveNewsletterSubscriber } from "@/lib/storage";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipHash = hashIp(ip);
  const limit = checkRateLimit(`newsletter:${ipHash || "anon"}`, 10, 10 * 60 * 1000);

  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many subscription attempts. Please try again later." },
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

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please enter a valid email address.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const { record, duplicate } = await saveNewsletterSubscriber({
      email: parsed.data.email,
      source: parsed.data.source,
      ipHash,
    });

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        duplicate,
        persisted: true,
        message: duplicate
          ? "This email address is already registered on the Tillu newsletter list."
          : "Subscribed! Your email has been saved to the Tillu updates ledger.",
      },
      { status: duplicate ? 200 : 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "Could not save your subscription right now." },
      { status: 500 }
    );
  }
}
