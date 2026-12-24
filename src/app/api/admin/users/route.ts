import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import {
  appendAuditLog,
  hashPassword,
  makeId,
  mutateSaasStore,
  readSaasStore,
} from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@/schemas/admin";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "users:read");
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const safe = store.adminUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    active: u.active,
    organizationId: u.organizationId,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  }));
  return NextResponse.json({ ok: true, data: safe });
}

export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "users:write");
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

  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check staff account fields (password min 10 chars).",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const result = await mutateSaasStore((store) => {
    if (
      store.adminUsers.some((u) => u.email.toLowerCase() === normalizedEmail)
    ) {
      return { error: "An admin user with that email already exists." as const, status: 409 };
    }
    if (
      parsed.data.organizationId &&
      !store.organizations.some((o) => o.id === parsed.data.organizationId)
    ) {
      return { error: "Referenced organization does not exist." as const, status: 404 };
    }
    const now = new Date().toISOString();
    const record = {
      id: makeId("usr"),
      name: parsed.data.name,
      email: normalizedEmail,
      role: parsed.data.role,
      passwordHash: hashPassword(parsed.data.password),
      active: true,
      organizationId: parsed.data.organizationId,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    store.adminUsers.unshift(record);
    return {
      user: {
        id: record.id,
        name: record.name,
        email: record.email,
        role: record.role,
        active: record.active,
        organizationId: record.organizationId,
        lastLoginAt: null,
        createdAt: record.createdAt,
      },
    };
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
    action: "admin_user.created",
    entityType: "admin_user",
    entityId: result.user.id,
    metadata: { email: result.user.email, role: result.user.role },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.user }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authenticateAdminRequest(request, "users:write");
  if (!auth.ok) return auth.response;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON object payload." },
      { status: 400 }
    );
  }
  const body = rawBody as { id?: unknown; [key: string]: unknown };

  if (typeof body.id !== "string" || body.id.trim().length === 0) {
    return NextResponse.json(
      { ok: false, message: "User ID is required." },
      { status: 400 }
    );
  }

  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid user update payload." },
      { status: 400 }
    );
  }

  // Prevent locking out your own active session
  if (body.id === auth.user.userId && parsed.data.active === false) {
    return NextResponse.json(
      { ok: false, message: "You cannot deactivate your own active account." },
      { status: 400 }
    );
  }

  const updated = await mutateSaasStore((store) => {
    const user = store.adminUsers.find((u) => u.id === body.id);
    if (!user) return { error: "not_found" as const };
    if (
      parsed.data.organizationId &&
      !store.organizations.some((o) => o.id === parsed.data.organizationId)
    ) {
      return { error: "org_not_found" as const };
    }
    Object.assign(user, parsed.data, { updatedAt: new Date().toISOString() });
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
        organizationId: user.organizationId,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      },
    };
  });

  if ("error" in updated) {
    return NextResponse.json(
      {
        ok: false,
        message:
          updated.error === "org_not_found"
            ? "Referenced organization not found."
            : "Admin user not found.",
      },
      { status: 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "admin_user.updated",
    entityType: "admin_user",
    entityId: updated.user.id,
    metadata: parsed.data,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: updated.user });
}
