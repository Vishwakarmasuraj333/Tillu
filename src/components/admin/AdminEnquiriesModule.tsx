"use client";

import { useMemo, useState } from "react";
import { Download, MessageSquarePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardResponse } from "./AdminTypes";
import type { LeadStatus } from "@/types/admin";

interface Props {
  dashboard: DashboardResponse;
  dark: boolean;
  globalQuery: string;
  onRefresh: () => Promise<void>;
  notify: (msg: string, kind?: "ok" | "err") => void;
}

const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In Progress" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "closed", label: "Closed" },
];

export function EnquiriesModule({
  dashboard,
  dark,
  globalQuery,
  onRefresh,
  notify,
}: Props) {
  const [tab, setTab] = useState<"demos" | "contacts" | "newsletter">("demos");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [activeNoteTarget, setActiveNoteTarget] = useState<{
    type: "contact" | "demo";
    id: string;
    title: string;
  } | null>(null);
  const [noteBody, setNoteBody] = useState("");

  const canWrite = ["super_admin", "admin", "sales_manager", "support_staff"].includes(
    dashboard.user.role
  );
  const canExport = ["super_admin", "admin", "sales_manager"].includes(
    dashboard.user.role
  );

  const metaMap = useMemo(
    () =>
      new Map(
        dashboard.data.leadMeta.map((m) => [`${m.entityType}:${m.entityId}`, m])
      ),
    [dashboard.data.leadMeta]
  );

  // Duplicate email frequency counter across demos + contacts
  const emailCounts = useMemo(() => {
    const counts = new Map<string, number>();
    dashboard.data.demoRequests.forEach((d) => {
      const k = d.businessEmail.toLowerCase();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    dashboard.data.contacts.forEach((c) => {
      const k = c.email.toLowerCase();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    return counts;
  }, [dashboard.data.demoRequests, dashboard.data.contacts]);

  const q = globalQuery.trim().toLowerCase();
  const minTime = dateFrom ? new Date(dateFrom).getTime() : 0;

  const demos = dashboard.data.demoRequests.filter((d) => {
    const st = metaMap.get(`demo:${d.id}`)?.status ?? "new";
    if (statusFilter !== "all" && st !== statusFilter) return false;
    if (minTime && new Date(d.createdAt).getTime() < minTime) return false;
    if (!q) return true;
    return (
      d.fullName.toLowerCase().includes(q) ||
      d.company.toLowerCase().includes(q) ||
      d.businessEmail.toLowerCase().includes(q)
    );
  });

  const contacts = dashboard.data.contacts.filter((c) => {
    const st = metaMap.get(`contact:${c.id}`)?.status ?? "new";
    if (statusFilter !== "all" && st !== statusFilter) return false;
    if (minTime && new Date(c.createdAt).getTime() < minTime) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.subject.toLowerCase().includes(q)
    );
  });

  const newsletter = dashboard.data.newsletter.filter((n) => {
    if (minTime && new Date(n.createdAt).getTime() < minTime) return false;
    if (!q) return true;
    return n.email.toLowerCase().includes(q);
  });

  const updateLeadStatus = async (
    entityType: "contact" | "demo",
    entityId: string,
    status: LeadStatus,
    assignedTo: string | null
  ) => {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entityType, entityId, status, assignedTo }),
    });
    if (!res.ok) return notify("Could not update status", "err");
    notify("Lead status persisted.");
    await onRefresh();
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNoteTarget || !noteBody.trim()) return;
    const res = await fetch("/api/admin/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityType: activeNoteTarget.type,
        entityId: activeNoteTarget.id,
        body: noteBody,
      }),
    });
    if (!res.ok) return notify("Failed to save note", "err");
    setNoteBody("");
    notify("Internal note saved.");
    await onRefresh();
  };

  const surface = dark
    ? "border-slate-800 bg-[#0B1730] text-slate-100"
    : "border-slate-200 bg-white text-slate-900 shadow-sm";

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "demos", label: `Demo Requests (${demos.length})` },
              { id: "contacts", label: `Contact Enquiries (${contacts.length})` },
              { id: "newsletter", label: `Newsletter (${newsletter.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-xl px-4 py-2 text-xs font-semibold transition",
                tab === item.id
                  ? "bg-[#287BFF] text-white"
                  : dark
                    ? "border border-slate-700 bg-slate-900 text-slate-300"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab !== "newsletter" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | LeadStatus)}
              className={cn(
                "rounded-xl border px-3 py-2 text-xs",
                dark
                  ? "border-slate-700 bg-[#071426] text-white"
                  : "border-slate-200 bg-white text-slate-800"
              )}
            >
              <option value="all">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className={cn(
              "rounded-xl border px-3 py-2 text-xs",
              dark
                ? "border-slate-700 bg-[#071426] text-white"
                : "border-slate-200 bg-white text-slate-800"
            )}
          />
          {canExport && (
            <a
              href={`/api/admin/enquiries/export?type=${tab}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#071426] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#10284c]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
          )}
        </div>
      </div>

      {/* Tables */}
      <div className={cn("overflow-x-auto rounded-2xl border", surface)}>
        {tab === "demos" && (
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", dark ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500")}>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Company</th>
                <th className="px-5 py-3">Format / Scale</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", dark ? "divide-slate-800" : "divide-slate-100")}>
              {demos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-500">
                    No matching demo requests found.
                  </td>
                </tr>
              ) : (
                demos.map((d) => {
                  const meta = metaMap.get(`demo:${d.id}`);
                  const dup = (emailCounts.get(d.businessEmail.toLowerCase()) || 0) > 1;
                  return (
                    <tr key={d.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {d.fullName}{" "}
                          {dup && (
                            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Duplicate email
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{d.businessEmail}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <p>{d.company}</p>
                        <span
                          className={cn(
                            "mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold",
                            d.emailStatus === "sent"
                              ? "bg-emerald-100 text-emerald-700"
                              : d.emailStatus === "failed"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                          )}
                        >
                          Email: {d.emailStatus.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs capitalize">
                        {d.eventType} · {d.expectedAttendees}
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          disabled={!canWrite}
                          value={meta?.status ?? "new"}
                          onChange={(e) =>
                            updateLeadStatus(
                              "demo",
                              d.id,
                              e.target.value as LeadStatus,
                              meta?.assignedTo ?? dashboard.user.email
                            )
                          }
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-xs font-medium",
                            dark
                              ? "border-slate-700 bg-[#071426] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-800"
                          )}
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                        {new Date(d.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveNoteTarget({
                              type: "demo",
                              id: d.id,
                              title: `${d.fullName} (${d.company})`,
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#287BFF] hover:underline"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          Notes (
                          {
                            dashboard.data.notes.filter(
                              (n) => n.entityType === "demo" && n.entityId === d.id
                            ).length
                          }
                          )
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {tab === "contacts" && (
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", dark ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500")}>
                <th className="px-5 py-3">Sender</th>
                <th className="px-5 py-3">Subject &amp; Message</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", dark ? "divide-slate-800" : "divide-slate-100")}>
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-slate-500">
                    No matching contact enquiries found.
                  </td>
                </tr>
              ) : (
                contacts.map((c) => {
                  const meta = metaMap.get(`contact:${c.id}`);
                  const dup = (emailCounts.get(c.email.toLowerCase()) || 0) > 1;
                  return (
                    <tr key={c.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {c.name}{" "}
                          {dup && (
                            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                              Duplicate
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{c.email}</p>
                      </td>
                      <td className="max-w-xs px-5 py-3.5">
                        <p className="truncate text-xs font-semibold">{c.subject}</p>
                        <p className="truncate text-xs text-slate-500">{c.message}</p>
                        <span
                          className={cn(
                            "mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold",
                            c.emailStatus === "sent"
                              ? "bg-emerald-100 text-emerald-700"
                              : c.emailStatus === "failed"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                          )}
                        >
                          Email: {c.emailStatus.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          disabled={!canWrite}
                          value={meta?.status ?? "new"}
                          onChange={(e) =>
                            updateLeadStatus(
                              "contact",
                              c.id,
                              e.target.value as LeadStatus,
                              meta?.assignedTo ?? dashboard.user.email
                            )
                          }
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-xs font-medium",
                            dark
                              ? "border-slate-700 bg-[#071426] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-800"
                          )}
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveNoteTarget({
                              type: "contact",
                              id: c.id,
                              title: `${c.name} — ${c.subject}`,
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#287BFF] hover:underline"
                        >
                          <MessageSquarePlus className="h-3.5 w-3.5" />
                          Notes (
                          {
                            dashboard.data.notes.filter(
                              (n) =>
                                n.entityType === "contact" && n.entityId === c.id
                            ).length
                          }
                          )
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}

        {tab === "newsletter" && (
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", dark ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500")}>
                <th className="px-5 py-3">Ref</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Subscribed</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", dark ? "divide-slate-800" : "divide-slate-100")}>
              {newsletter.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-xs text-slate-500">
                    No newsletter subscribers yet.
                  </td>
                </tr>
              ) : (
                newsletter.map((n) => (
                  <tr key={n.id}>
                    <td className="px-5 py-3 font-mono text-xs text-[#287BFF]">{n.id}</td>
                    <td className="px-5 py-3 font-medium">{n.email}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{n.source}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Internal Notes Panel */}
      {activeNoteTarget && (
        <div className={cn("rounded-2xl border p-5", surface)}>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              Internal Notes — {activeNoteTarget.title}
            </h4>
            <button
              type="button"
              onClick={() => setActiveNoteTarget(null)}
              className="text-xs text-slate-500 hover:text-[#287BFF]"
            >
              Close
            </button>
          </div>

          <div className="mb-4 max-h-48 space-y-2 overflow-y-auto">
            {dashboard.data.notes
              .filter(
                (n) =>
                  n.entityType === activeNoteTarget.type &&
                  n.entityId === activeNoteTarget.id
              )
              .map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "rounded-xl p-3 text-xs",
                    dark ? "bg-slate-900" : "bg-slate-50"
                  )}
                >
                  <p className="font-semibold">
                    {n.authorName}{" "}
                    <span className="font-mono font-normal text-slate-500">
                      · {new Date(n.createdAt).toLocaleString("en-GB")}
                    </span>
                  </p>
                  <p className="mt-1 text-slate-500">{n.body}</p>
                </div>
              ))}
          </div>

          {canWrite && (
            <form onSubmit={addNote} className="flex gap-2">
              <input
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                required
                placeholder="Add an internal follow-up note..."
                className={cn(
                  "flex-1 rounded-xl border px-3.5 py-2 text-sm focus:border-[#287BFF] focus:outline-none",
                  dark
                    ? "border-slate-700 bg-[#071426] text-white"
                    : "border-slate-200 bg-white text-slate-900"
                )}
              />
              <button
                type="submit"
                className="rounded-xl bg-[#287BFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1d6ae6]"
              >
                Save Note
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
