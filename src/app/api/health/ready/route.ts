import { NextResponse } from "next/server";
import { readSaasStore } from "@/lib/admin-store";
import { getCacheStats } from "@/lib/cache";
import { getAllIntegrationSnapshots } from "@/lib/integrations";
import { getOrCreateRequestId } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * Readiness probe — verifies storage readability and auth secret presence
 * without ever exposing credentials, tokens, or personal data.
 */
export async function GET(request: Request) {
  const requestId = getOrCreateRequestId(request);
  const checks: Record<string, "ok" | "degraded" | "fail"> = {
    authSecrets:
      process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_API_TOKEN
        ? "ok"
        : "fail",
    storage: "fail",
  };

  try {
    await readSaasStore();
    checks.storage = "ok";
  } catch {
    checks.storage = "fail";
  }

  const ready = checks.storage === "ok" && checks.authSecrets === "ok";
  const cache = getCacheStats();
  const integrations = getAllIntegrationSnapshots().map((i) => ({
    id: i.id,
    state: i.state,
    circuitOpen: i.circuitOpen,
  }));

  return NextResponse.json(
    {
      status: ready ? "ready" : "not_ready",
      service: "tillu-web",
      timestamp: new Date().toISOString(),
      requestId,
      checks,
      cache: {
        backend: cache.backend,
        hitRatio: cache.hitRatio,
      },
      integrations,
    },
    {
      status: ready ? 200 : 503,
      headers: { "Cache-Control": "no-store", "x-request-id": requestId },
    }
  );
}
