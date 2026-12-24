import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAuditLog,
  hashPassword,
  makeId,
  mapAdminRoleToWorkspaceRole,
  mutateSaasStore,
} from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";

const inviteMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  password: z.string().min(10, "Password must be at least 10 characters.").max(128),
  role: z.enum(["admin", "member"]).default("member"),
});

const toggleMemberSchema = z.object({
  id: z.string().trim().min(3),
  active: z.boolean(),
});

export async function POST(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  if (auth.user.role !== "owner" && auth.user.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Only organization owners or admins can add team members." },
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

  const parsed = inviteMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please check team member details (password min 10 chars).",
        errors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const mappedRole = parsed.data.role === "admin" ? "event_manager" : "support_staff";

  const result = await mutateSaasStore((store) => {
    if (store.adminUsers.some((u) => u.email.toLowerCase() === email)) {
      return { error: "An account with this email already exists." as const };
    }
    const now = new Date().toISOString();
    const record = {
      id: makeId("usr"),
      name: parsed.data.name,
      email,
      role: mappedRole as "event_manager" | "support_staff",
      passwordHash: hashPassword(parsed.data.password),
      active: true,
      organizationId: auth.user.organizationId,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    store.adminUsers.unshift(record);
    return {
      member: {
        id: record.id,
        name: record.name,
        email: record.email,
        role: mapAdminRoleToWorkspaceRole(record.role),
        active: record.active,
        lastLoginAt: null,
        createdAt: record.createdAt,
      },
    };
  });

  if ("error" in result) {
    return NextResponse.json(
      { ok: false, message: result.error },
      { status: 409 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: `workspace:${auth.user.role}`,
    action: "workspace.member_added",
    entityType: "admin_user",
    entityId: result.member.id,
    metadata: { organizationId: auth.user.organizationId, email },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.member }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  if (auth.user.role !== "owner" && auth.user.role !== "admin") {
    return NextResponse.json(
      { ok: false, message: "Insufficient permissions." },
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

  const parsed = toggleMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid update payload." },
      { status: 400 }
    );
  }

  if (parsed.data.id === auth.user.userId && !parsed.data.active) {
    return NextResponse.json(
      { ok: false, message: "You cannot deactivate your own account." },
      { status: 400 }
    );
  }

  const result = await mutateSaasStore((store) => {
    const member = store.adminUsers.find((u) => u.id === parsed.data.id);
    if (!member) return { error: "not_found" as const };
    if (member.organizationId !== auth.user.organizationId) {
      return { error: "forbidden" as const };
    }
    // Prevent lower-privilege workspace admins from deactivating an organization owner
    if (member.role === "super_admin" && auth.user.role !== "owner") {
      return { error: "forbidden" as const };
    }
    member.active = parsed.data.active;
    member.updatedAt = new Date().toISOString();
    return {
      member: {
        id: member.id,
        name: member.name,
        email: member.email,
        role: mapAdminRoleToWorkspaceRole(member.role),
        active: member.active,
        lastLoginAt: member.lastLoginAt,
        createdAt: member.createdAt,
      },
    };
  });

  if ("error" in result) {
    return NextResponse.json(
      {
        ok: false,
        message: result.error === "forbidden" ? "Forbidden" : "Member not found.",
      },
      { status: result.error === "forbidden" ? 403 : 404 }
    );
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: `workspace:${auth.user.role}`,
    action: "workspace.member_updated",
    entityType: "admin_user",
    entityId: result.member.id,
    metadata: { active: parsed.data.active },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.member });
}
