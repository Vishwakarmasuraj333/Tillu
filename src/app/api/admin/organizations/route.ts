import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  appendAuditLog,
  makeId,
  mutateSaasStore,
  readSaasStore,
  slugify,
} from "@/lib/admin-store";
import { canAccessOrganization } from "@/lib/rbac";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { organizationCreateSchema } from "@/schemas/admin";
import type { OrganizationRecord } from "@/types/admin";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "organizations:read");
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const orgs = store.organizations.filter((o) =>
    canAccessOrganization(auth.user, o.id)
  );
  return NextResponse.json({ ok: true, data: orgs });
}

export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "organizations:write");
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

  const parsed = organizationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check organization details.",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const record = await mutateSaasStore((store) => {
    const baseSlug = slugify(parsed.data.name) || "org";
    const exists = store.organizations.some((o) => o.slug === baseSlug);
    const now = new Date().toISOString();
    const org: OrganizationRecord = {
      id: makeId("org"),
      name: parsed.data.name,
      slug: exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug,
      industry: parsed.data.industry,
      country: parsed.data.country,
      status: parsed.data.status,
      primaryEmail: parsed.data.primaryEmail.toLowerCase(),
      createdAt: now,
      updatedAt: now,
    };
    store.organizations.unshift(org);
    return org;
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "organization.created",
    entityType: "organization",
    entityId: record.id,
    metadata: { name: record.name, status: record.status },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: record }, { status: 201 });
}
