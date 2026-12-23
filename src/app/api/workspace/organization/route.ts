import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditLog, mutateSaasStore } from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";

const orgProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  industry: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  primaryEmail: z.string().trim().email().max(180).optional(),
});

export async function PATCH(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  if (auth.user.role === "member") {
    return NextResponse.json(
      { ok: false, message: "Only organization owners or admins can edit the profile." },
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

  const parsed = orgProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please check organization profile fields." },
      { status: 400 }
    );
  }

  const updated = await mutateSaasStore((store) => {
    const org = store.organizations.find(
      (o) => o.id === auth.user.organizationId
    );
    if (!org) return null;
    Object.assign(org, parsed.data, {
      ...(parsed.data.primaryEmail
        ? { primaryEmail: parsed.data.primaryEmail.toLowerCase() }
        : {}),
      updatedAt: new Date().toISOString(),
    });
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
    actorRole: `workspace:${auth.user.role}`,
    action: "workspace.organization_updated",
    entityType: "organization",
    entityId: updated.id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: updated });
}
