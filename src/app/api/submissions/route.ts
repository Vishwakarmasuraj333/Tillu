import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { readAllSubmissions } from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "enquiries:read");
  if (!auth.ok) return auth.response;

  const data = await readAllSubmissions();
  return NextResponse.json({ ok: true, data });
}
