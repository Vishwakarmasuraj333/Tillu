import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { appendAuditLog, readSaasStore } from "@/lib/admin-store";
import { getClientIp } from "@/lib/security";
import { hashIp, readAllSubmissions } from "@/lib/storage";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "enquiries:export");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "demos";

  const [submissions, saas] = await Promise.all([
    readAllSubmissions(),
    readSaasStore(),
  ]);

  const metaByKey = new Map(
    saas.leadMeta.map((m) => [`${m.entityType}:${m.entityId}`, m])
  );

  let csv = "";
  let filename = "tillu-export.csv";

  if (type === "contacts") {
    filename = "tillu-contact-enquiries.csv";
    csv += [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Subject",
      "Message",
      "Source",
      "Status",
      "Assigned To",
      "Created At",
    ].join(",") + "\n";
    for (const c of submissions.contacts) {
      const m = metaByKey.get(`contact:${c.id}`);
      csv +=
        [
          c.id,
          c.name,
          c.email,
          c.phone ?? "",
          c.subject,
          c.message,
          c.source,
          m?.status ?? "new",
          m?.assignedTo ?? "",
          c.createdAt,
        ]
          .map(csvCell)
          .join(",") + "\n";
    }
  } else if (type === "newsletter") {
    filename = "tillu-newsletter-subscribers.csv";
    csv += ["ID", "Email", "Source", "Subscribed At"].join(",") + "\n";
    for (const n of submissions.newsletter) {
      csv += [n.id, n.email, n.source, n.createdAt].map(csvCell).join(",") + "\n";
    }
  } else {
    filename = "tillu-demo-requests.csv";
    csv += [
      "ID",
      "Full Name",
      "Business Email",
      "Company",
      "Role",
      "Phone",
      "Event Type",
      "Expected Attendees",
      "Target Timeline",
      "Preferred Contact",
      "Status",
      "Assigned To",
      "Goals",
      "Created At",
    ].join(",") + "\n";
    for (const d of submissions.demoRequests) {
      const m = metaByKey.get(`demo:${d.id}`);
      csv +=
        [
          d.id,
          d.fullName,
          d.businessEmail,
          d.company,
          d.role,
          d.phone,
          d.eventType,
          d.expectedAttendees,
          d.targetTimeline,
          d.preferredContact,
          m?.status ?? "new",
          m?.assignedTo ?? "",
          d.goals,
          d.createdAt,
        ]
          .map(csvCell)
          .join(",") + "\n";
    }
  }

  await appendAuditLog({
    actorId: auth.user.userId,
    actorEmail: auth.user.email,
    actorRole: auth.user.role,
    action: "enquiries.exported_csv",
    entityType: type,
    ipHash: hashIp(getClientIp(request)),
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
