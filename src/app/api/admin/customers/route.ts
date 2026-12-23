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
import { customerCreateSchema, customerUpdateSchema } from "@/schemas/admin";
import type { CustomerRecord } from "@/types/admin";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "customers:read");
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const customers = store.customers.filter((c) =>
    canAccessOrganization(auth.user, c.organizationId)
  );
  return NextResponse.json({ ok: true, data: customers });
}

export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "customers:write");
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

  const parsed = customerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid customer details." },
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
    if (!orgExists) return { error: "Organization not found." as const, status: 404 };
    const normalizedEmail = parsed.data.email.toLowerCase();
    const duplicate = store.customers.some(
      (c) =>
        c.organizationId === parsed.data.organizationId &&
        c.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      return {
        error: "A customer with that email already exists in this organization." as const,
        status: 409,
      };
    }
    const now = new Date().toISOString();
    const customer: CustomerRecord = {
      id: makeId("cus"),
      ...parsed.data,
      email: normalizedEmail,
      createdAt: now,
      updatedAt: now,
    };
    store.customers.unshift(customer);
    return { customer };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: result.status }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "customer.created",
    entityType: "customer",
    entityId: result.customer.id,
    metadata: { organizationId: result.customer.organizationId },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.customer }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authenticateAdminRequest(request, "customers:write");
  if (!auth.ok) return auth.response;

  let body: { id?: string; [key: string]: unknown };
  try {
    body = (await request.json()) as { id?: string; [key: string]: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  if (!body.id) {
    return NextResponse.json(
      { ok: false, message: "Customer ID is required." },
      { status: 400 }
    );
  }

  const parsed = customerUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid update payload." },
      { status: 400 }
    );
  }

  const updated = await mutateSaasStore((store) => {
    const cus = store.customers.find((c) => c.id === body.id);
    if (!cus) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, cus.organizationId)) {
      return { error: "forbidden" as const };
    }
    Object.assign(cus, parsed.data, { updatedAt: new Date().toISOString() });
    return { customer: cus };
  });

  if ("error" in updated) {
    return NextResponse.json(
      { ok: false, message: updated.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: updated.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "customer.updated",
    entityType: "customer",
    entityId: updated.customer.id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: updated.customer });
}

export async function DELETE(request: Request) {
  const auth = await authenticateAdminRequest(request, "customers:write");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { ok: false, message: "Customer ID query parameter is required." },
      { status: 400 }
    );
  }

  const removed = await mutateSaasStore((store) => {
    const idx = store.customers.findIndex((c) => c.id === id);
    if (idx === -1) return { error: "not_found" as const };
    if (!canAccessOrganization(auth.user, store.customers[idx].organizationId)) {
      return { error: "forbidden" as const };
    }
    store.customers.splice(idx, 1);
    return { ok: true };
  });

  if ("error" in removed) {
    return NextResponse.json(
      { ok: false, message: removed.error === "forbidden" ? "Forbidden" : "Not found" },
      { status: removed.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "customer.deleted",
    entityType: "customer",
    entityId: id,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true });
}
