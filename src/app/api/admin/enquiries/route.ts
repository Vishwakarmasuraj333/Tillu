import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { appendAuditLog, makeId, mutateSaasStore } from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { leadMetaUpdateSchema, noteCreateSchema } from "@/schemas/admin";

// Update lead status & assignment
export async function PATCH(request: Request) {
  const auth = await authenticateAdminRequest(request, "enquiries:write");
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

  const parsed = leadMetaUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid lead status payload." },
      { status: 400 }
    );
  }

  const record = await mutateSaasStore((store) => {
    const existing = store.leadMeta.find(
      (m) =>
        m.entityType === parsed.data.entityType &&
        m.entityId === parsed.data.entityId
    );
    const now = new Date().toISOString();
    if (existing) {
      existing.status = parsed.data.status;
      existing.assignedTo = parsed.data.assignedTo;
      existing.updatedAt = now;
      return existing;
    }
    const created = {
      ...parsed.data,
      updatedAt: now,
    };
    store.leadMeta.push(created);
    return created;
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "enquiry.status_updated",
    entityType: parsed.data.entityType,
    entityId: parsed.data.entityId,
    metadata: { status: parsed.data.status, assignedTo: parsed.data.assignedTo },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: record });
}

// Add internal note
export async function POST(request: Request) {
  const auth = await authenticateAdminRequest(request, "enquiries:write");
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

  const parsed = noteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid internal note." },
      { status: 400 }
    );
  }

  const note = await mutateSaasStore((store) => {
    const created = {
      id: makeId("nte"),
      entityType: parsed.data.entityType,
      entityId: parsed.data.entityId,
      authorId: auth.user.userId,
      authorName: auth.user.name,
      body: parsed.data.body,
      createdAt: new Date().toISOString(),
    };
    store.notes.unshift(created);
    return created;
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "note.created",
    entityType: parsed.data.entityType,
    entityId: parsed.data.entityId,
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: note }, { status: 201 });
}
