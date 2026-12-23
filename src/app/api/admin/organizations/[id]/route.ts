import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  appendAuditLog,
  cascadeDeleteOrganization,
  mutateSaasStore,
} from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { organizationUpdateSchema } from "@/schemas/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAdminRequest(request, "organizations:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!canAccessOrganization(auth.user, id)) {
    return NextResponse.json(
      { ok: false, message: "Forbidden: cross-tenant access denied." },
      { status: 403 }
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

  const parsed = organizationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid update payload." },
      { status: 400 }
    );
  }

  const updated = await mutateSaasStore((store) => {
    const org = store.organizations.find((o) => o.id === id);
    if (!org) return null;
    Object.assign(org, parsed.data, { updatedAt: new Date().toISOString() });
    return org;
  });

  if (!updated) {
    return NextResponse.json(
      { ok: false, message: "Organization not found." },
      { status: 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "organization.updated",
    entityType: "organization",
    entityId: id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAdminRequest(request, "organizations:write");
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (auth.user.role !== "super_admin") {
    return NextResponse.json(
      { ok: false, message: "Only Super Admin can delete organizations." },
      { status: 403 }
    );
  }

  const removed = await mutateSaasStore((store) =>
    cascadeDeleteOrganization(store, id)
  );

  if (!removed) {
    return NextResponse.json(
      { ok: false, message: "Organization not found." },
      { status: 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "organization.deleted",
    entityType: "organization",
    entityId: id,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true });
}
