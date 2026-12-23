import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { mutateSaasStore } from "@/lib/admin-store";

export async function PATCH(request: Request) {
  const auth = await authenticateAdminRequest(request, "notifications:read");
  if (!auth.ok) return auth.response;

  let body: { id?: string; markAll?: boolean };
  try {
    body = (await request.json()) as { id?: string; markAll?: boolean };
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  await mutateSaasStore((store) => {
    if (body.markAll) {
      store.notifications.forEach((n) => {
        n.read = true;
      });
    } else if (body.id) {
      const target = store.notifications.find((n) => n.id === body.id);
      if (target) target.read = true;
    }
  });

  return NextResponse.json({ ok: true });
}
