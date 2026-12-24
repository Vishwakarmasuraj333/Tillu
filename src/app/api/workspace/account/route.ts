import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAuditLog,
  hashPassword,
  mutateSaasStore,
  verifyPassword,
} from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp } from "@/lib/storage";
import { authenticateWorkspaceRequest } from "@/lib/workspace-auth";

const accountUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(10, "New password must be at least 10 characters.").max(128).optional(),
});

export async function PATCH(request: Request) {
  const auth = await authenticateWorkspaceRequest(request);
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

  const parsed = accountUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid account settings payload." },
      { status: 400 }
    );
  }

  const result = await mutateSaasStore((store) => {
    const user = store.adminUsers.find((u) => u.id === auth.user.userId);
    if (!user) return { error: "Account not found." as const, status: 404 };

    const now = new Date().toISOString();
    if (parsed.data.newPassword) {
      if (
        !parsed.data.currentPassword ||
        parsed.data.currentPassword.length > 256 ||
        !verifyPassword(parsed.data.currentPassword, user.passwordHash)
      ) {
        return { error: "Current password is incorrect." as const, status: 401 };
      }
      user.passwordHash = hashPassword(parsed.data.newPassword);
      user.passwordChangedAt = now;
    }

    if (parsed.data.name) {
      user.name = parsed.data.name;
    }
    user.updatedAt = now;

    return {
      user: {
        userId: user.id,
        name: user.name,
        email: user.email,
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
    actorRole: `workspace:${auth.user.role}`,
    action: "workspace.account_updated",
    entityType: "admin_user",
    entityId: auth.user.userId,
    metadata: { passwordChanged: Boolean(parsed.data.newPassword) },
    ipHash: hashIp(getClientIp(request)),
  });

  return NextResponse.json({ ok: true, data: result.user });
}
