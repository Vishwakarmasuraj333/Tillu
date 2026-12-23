import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAuditLog,
  makeId,
  mutateSaasStore,
  readSaasStore,
} from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";
import type { EventRecord } from "@/types/admin";

const workspaceEventCreateSchema = z
  .object({
    name: z.string().trim().min(3).max(160),
    description: z.string().trim().min(5).max(3000),
    eventType: z.enum([
      "virtual",
      "hybrid",
      "in_person",
      "webinar",
      "trade_show",
      "job_fair",
    ]),
    status: z.enum(["draft", "published"]).default("draft"),
    startDate: z.string().trim().min(4),
    endDate: z.string().trim().min(4),
    expectedAttendees: z.number().int().min(0).max(500000),
    registrationInfo: z.string().trim().max(1000).default(""),
  })
  .refine(
    (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
    { message: "End date must be on or after start date.", path: ["endDate"] }
  );

export async function GET(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  const store = await readSaasStore();
  const events = store.events.filter(
    (e) => e.organizationId === auth.user.organizationId
  );
  return NextResponse.json({
    ok: true,
    hostingEngineConnected: false,
    data: events,
  });
}

export async function POST(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
  if (!auth.ok) return auth.response;

  if (auth.user.role === "member") {
    return NextResponse.json(
      { ok: false, message: "Members cannot create events. Ask an org admin." },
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

  const parsed = workspaceEventCreateSchema.safeParse(body);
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

  // Always force organizationId from the authenticated session — never trust client input
  const record = await mutateSaasStore((store) => {
    const now = new Date().toISOString();
    const event: EventRecord = {
      id: makeId("evt"),
      organizationId: auth.user.organizationId,
      ...parsed.data,
      createdAt: now,
      updatedAt: now,
    };
    store.events.unshift(event);
    return event;
  });

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: `workspace:${auth.user.role}`,
    action: "workspace.event_created",
    entityType: "event",
    entityId: record.id,
    metadata: { organizationId: record.organizationId, name: record.name },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: record }, { status: 201 });
}
