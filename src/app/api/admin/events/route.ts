import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  appendAuditLog,
  makeId,
  mutateSaasStore,
  readSaasStore,
} from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { eventCreateSchema } from "@/schemas/admin";
import type { EventRecord } from "@/types/admin";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "events:read");
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const events = store.events.filter((e) =>
    canAccessOrganization(auth.user, e.organizationId)
  );
  return NextResponse.json({
    ok: true,
    hostingEngineConnected: false,
    data: events,
  });
}

export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "events:write");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = eventCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check event fields.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!canAccessOrganization(auth.user, parsed.data.organizationId)) {
    return NextResponse.json(
      { ok: false, message: "Forbidden: cross-tenant access denied." },
      { status: 403 }
    );
  }

  const result = await mutateSaasStore((store) => {
    const orgExists = store.organizations.some(
      (o) => o.id === parsed.data.organizationId
    );
    if (!orgExists) return { error: "Organization not found." as const };
    const now = new Date().toISOString();
    const record: EventRecord = {
      id: makeId("evt"),
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    store.events.unshift(record);
    return { record };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "event.created",
    entityType: "event",
    entityId: result.record.id,
    metadata: {
      name: result.record.name,
      organizationId: result.record.organizationId,
      status: result.record.status,
    },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.record }, { status: 201 });
}
