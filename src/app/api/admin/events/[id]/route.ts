import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { appendAuditLog, mutateSaasStore } from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { eventUpdateSchema } from "@/schemas/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAdminRequest(request, "events:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = eventUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid event update fields." },
      { status: 400 }
    );
  }

  const result = await mutateSaasStore((store) => {
    const evt = store.events.find((e) => e.id === id);
    if (!evt) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, evt.organizationId)) {
      return { error: "forbidden" as const };
    }
    const nextStart = parsed.data.startDate ?? evt.startDate;
    const nextEnd = parsed.data.endDate ?? evt.endDate;
    if (new Date(nextEnd).getTime() < new Date(nextStart).getTime()) {
      return { error: "invalid_dates" as const };
    }
    Object.assign(evt, parsed.data, { updatedAt: new Date().toISOString() });
    return { record: evt };
  });

  if ("error" in result) {
    if (result.error === "invalid_dates") {
      return NextResponse.json(
        { ok: false, message: "End date must be on or after start date." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { ok: false, message: result.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: result.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: parsed.data.status ? `event.status_${parsed.data.status}` : "event.updated",
    entityType: "event",
    entityId: id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.record });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAdminRequest(request, "events:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const result = await mutateSaasStore((store) => {
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, store.events[idx].organizationId)) {
      return { error: "forbidden" as const };
    }
    store.events.splice(idx, 1);
    return { ok: true };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: result.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "event.deleted",
    entityType: "event",
    entityId: id,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true });
}
