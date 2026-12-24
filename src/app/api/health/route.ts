import { NextResponse } from "next/server";
import { getOrCreateRequestId } from "@/lib/logger";

export const dynamic = "force-dynamic";

/** Liveness probe — fast, dependency-free, leaks zero secrets. */
export async function GET(request: Request) {
  const requestId = getOrCreateRequestId(request);
  return NextResponse.json(
    {
      status: "ok",
      service: "tillu-web",
      version: "2.0.0",
      uptimeSec: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      requestId,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store", "x-request-id": requestId },
    }
  );
}
