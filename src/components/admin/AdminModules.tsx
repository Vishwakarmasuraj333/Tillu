"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CreditCard,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { EVENT_PLATFORM_MODULES } from "@/lib/event-platform";
import { ROLE_LABELS } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import type { DashboardResponse } from "./AdminTypes";
import type {
  AdminRole,
  DeploymentMode,
  EventFormat,
  EventStatus,
  OrgStatus,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/types/admin";

interface CommonProps {
  dashboard: DashboardResponse;
  dark: boolean;
  globalQuery?: string;
  onRefresh: () => Promise<void>;
  notify: (msg: string, kind?: "ok" | "err") => void;
}

function cardClass(dark: boolean) {
  return dark
    ? "border-slate-800 bg-[#0B1730] text-slate-100"
    : "border-slate-200 bg-white text-slate-900 shadow-sm";
}

function inputClass(dark: boolean) {
  return cn(
    "w-full rounded-xl border px-3.5 py-2 text-sm focus:border-[#287BFF] focus:outline-none",
    dark
      ? "border-slate-700 bg-[#071426] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
  );
}

/* ========================================================================= */
/* 1. ORGANIZATIONS & CUSTOMERS                                              */
/* ========================================================================= */
export function OrganizationsModule({
  dashboard,
  dark,
  globalQuery = "",
  onRefresh,
  notify,
}: CommonProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrgStatus>("all");
  const [showOrgForm, setShowOrgForm] = useState(false);
  const [showCustForm, setShowCustForm] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);

  const [orgForm, setOrgForm] = useState({
    name: "",
    industry: "",
    country: "United Kingdom",
    primaryEmail: "",
    status: "active" as OrgStatus,
  });

  const [custForm, setCustForm] = useState({
    organizationId: dashboard.data.organizations[0]?.id || "",
    fullName: "",
    email: "",
    phone: "",
    jobTitle: "",
  });

  const canWriteOrgs = ["super_admin", "admin", "sales_manager"].includes(
    dashboard.user.role
  );
  const isSuper = dashboard.user.role === "super_admin";
  const borderB = dark ? "border-slate-800" : "border-slate-100";
  const divider = dark ? "divide-slate-800" : "divide-slate-100";

  const q = (search || globalQuery).trim().toLowerCase();
  const filteredOrgs = dashboard.data.organizations.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchQ =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.primaryEmail.toLowerCase().includes(q) ||
      o.country.toLowerCase().includes(q) ||
      o.industry.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const createOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orgForm),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Failed to create org", "err");
    setOrgForm({ name: "", industry: "", country: "United Kingdom", primaryEmail: "", status: "active" });
    setShowOrgForm(false);
    notify("Organization created and audited.");
    await onRefresh();
  };

  const toggleOrgStatus = async (id: string, current: OrgStatus) => {
    const next: OrgStatus = current === "suspended" ? "active" : "suspended";
    const res = await fetch(`/api/admin/organizations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) return notify("Could not update status", "err");
    notify(`Organization marked ${next}.`);
    await onRefresh();
  };

  const deleteOrg = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" and all linked customers, events, and subscriptions?`)) {
      return;
    }
    const res = await fetch(`/api/admin/organizations/${id}`, { method: "DELETE" });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Delete failed", "err");
    if (selectedOrgId === id) setSelectedOrgId(null);
    notify("Organization and dependent records deleted.");
    await onRefresh();
  };

  const createCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const orgId =
      selectedOrgId || custForm.organizationId || dashboard.data.organizations[0]?.id;
    if (!orgId) return notify("Create an organization first.", "err");
    const res = await fetch("/api/admin/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...custForm, organizationId: orgId, active: true }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Failed to add customer", "err");
    setCustForm({ organizationId: orgId, fullName: "", email: "", phone: "", jobTitle: "" });
    setShowCustForm(false);
    notify("Customer added to organization.");
    await onRefresh();
  };

  const toggleCustomer = async (id: string, active: boolean) => {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    if (!res.ok) return notify("Failed to update customer", "err");
    notify(`Customer ${active ? "deactivated" : "activated"}.`);
    await onRefresh();
  };

  const deleteCustomer = async (id: string, name: string) => {
    if (!window.confirm(`Remove customer "${name}"?`)) return;
    const res = await fetch(`/api/admin/customers?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) return notify("Failed to delete customer", "err");
    notify("Customer deleted.");
    await onRefresh();
  };

  const selectedCustomers = dashboard.data.customers.filter((c) => {
    if (selectedOrgId && c.organizationId !== selectedOrgId) return false;
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.jobTitle.toLowerCase().includes(q)
    );
  });

  const orgBadge = (status: OrgStatus) =>
    status === "active"
      ? dark
        ? "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
        : "bg-emerald-100 text-emerald-700"
      : status === "trial"
        ? dark
          ? "border border-sky-500/30 bg-sky-950/40 text-sky-300"
          : "bg-sky-100 text-sky-700"
        : dark
          ? "border border-rose-500/30 bg-rose-950/40 text-rose-300"
          : "bg-rose-100 text-rose-700";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organizations..."
            className={cn(inputClass(dark), "w-full sm:w-56")}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | OrgStatus)}
            className={cn(inputClass(dark), "w-full sm:w-36")}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {canWriteOrgs && (
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => setShowOrgForm((v) => !v)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#287BFF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1d6ae6]"
            >
              <Plus className="h-4 w-4" />
              New Org
            </button>
            <button
              type="button"
              onClick={() => setShowCustForm((v) => !v)}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition",
                dark
                  ? "border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                  : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
              )}
            >
              <UserPlus className="h-4 w-4" />
              Add Customer
            </button>
          </div>
        )}
      </div>

      {showOrgForm && (
        <form
          onSubmit={createOrg}
          className={cn("grid gap-3 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-5", cardClass(dark))}
        >
          <input required placeholder="Organization name *" value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} className={inputClass(dark)} />
          <input required type="email" placeholder="Primary email *" value={orgForm.primaryEmail} onChange={(e) => setOrgForm({ ...orgForm, primaryEmail: e.target.value })} className={inputClass(dark)} />
          <input placeholder="Industry" value={orgForm.industry} onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })} className={inputClass(dark)} />
          <input placeholder="Country" value={orgForm.country} onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })} className={inputClass(dark)} />
          <button type="submit" className="rounded-xl bg-[#287BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6ae6]">
            Save Org
          </button>
        </form>
      )}

      {showCustForm && (
        <form
          onSubmit={createCustomer}
          className={cn("grid gap-3 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-6", cardClass(dark))}
        >
          <select
            required
            value={selectedOrgId || custForm.organizationId || dashboard.data.organizations[0]?.id || ""}
            onChange={(e) => {
              setSelectedOrgId(e.target.value);
              setCustForm({ ...custForm, organizationId: e.target.value });
            }}
            className={inputClass(dark)}
          >
            {dashboard.data.organizations.length === 0 && <option value="">Create an org first</option>}
            {dashboard.data.organizations.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
          <input required placeholder="Full name *" value={custForm.fullName} onChange={(e) => setCustForm({ ...custForm, fullName: e.target.value })} className={inputClass(dark)} />
          <input required type="email" placeholder="Email *" value={custForm.email} onChange={(e) => setCustForm({ ...custForm, email: e.target.value })} className={inputClass(dark)} />
          <input placeholder="Phone" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} className={inputClass(dark)} />
          <input placeholder="Job Title" value={custForm.jobTitle} onChange={(e) => setCustForm({ ...custForm, jobTitle: e.target.value })} className={inputClass(dark)} />
          <button type="submit" className="rounded-xl bg-[#287BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6ae6]">
            Save Customer
          </button>
        </form>
      )}

      {/* Organizations */}
      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("flex items-center justify-between border-b px-5 py-4", borderB)}>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#287BFF]" />
            <h3 className="text-sm font-semibold">Organizations ({filteredOrgs.length})</h3>
          </div>
          {selectedOrgId && (
            <button type="button" onClick={() => setSelectedOrgId(null)} className="text-xs font-medium text-[#287BFF] hover:underline">
              Show all customers
            </button>
          )}
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {filteredOrgs.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No organizations match this view. Click &ldquo;New Org&rdquo; to create a tenant record.
            </p>
          ) : (
            filteredOrgs.map((org) => (
              <div
                key={org.id}
                onClick={() => setSelectedOrgId(org.id)}
                className={cn(
                  "space-y-2.5 p-4 transition",
                  selectedOrgId === org.id && (dark ? "bg-blue-950/35" : "bg-blue-50/70")
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{org.name}</p>
                    <p className="truncate text-xs text-slate-500">{org.primaryEmail}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize", orgBadge(org.status))}>
                    {org.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {org.industry || "—"} · {org.country || "—"}
                </p>
                {canWriteOrgs && (
                  <div className="flex items-center justify-between pt-1" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => toggleOrgStatus(org.id, org.status)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                      {org.status === "suspended" ? "Activate" : "Suspend"}
                    </button>
                    {isSuper && (
                      <button type="button" onClick={() => deleteOrg(org.id, org.name)} aria-label={`Delete ${org.name}`} className="inline-flex items-center gap-1 text-xs font-medium text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Primary Email</th>
                <th className="px-5 py-3">Industry / Country</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {filteredOrgs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-xs text-slate-500">
                    No organizations match this view. Click &ldquo;New Org&rdquo; to create a tenant record.
                  </td>
                </tr>
              ) : (
                filteredOrgs.map((org) => (
                  <tr
                    key={org.id}
                    onClick={() => setSelectedOrgId(org.id)}
                    className={cn(
                      "cursor-pointer transition",
                      selectedOrgId === org.id
                        ? dark ? "bg-blue-950/40" : "bg-blue-50/70"
                        : dark ? "hover:bg-slate-800/40" : "hover:bg-slate-50"
                    )}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{org.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">{org.id}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">{org.primaryEmail}</td>
                    <td className="px-5 py-3.5 text-xs">{org.industry || "—"} · {org.country || "—"}</td>
                    <td className="px-5 py-3.5">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize", orgBadge(org.status))}>
                        {org.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                      {canWriteOrgs && (
                        <div className="flex items-center gap-3">
                          <button type="button" onClick={() => toggleOrgStatus(org.id, org.status)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                            {org.status === "suspended" ? "Activate" : "Suspend"}
                          </button>
                          {isSuper && (
                            <button type="button" onClick={() => deleteOrg(org.id, org.name)} aria-label={`Delete ${org.name}`} className="text-rose-500 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customers */}
      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("border-b px-5 py-4", borderB)}>
          <h3 className="text-sm font-semibold">Customers ({selectedCustomers.length})</h3>
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {selectedCustomers.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No customers recorded for this view yet.
            </p>
          ) : (
            selectedCustomers.map((c) => {
              const orgName =
                dashboard.data.organizations.find((o) => o.id === c.organizationId)?.name ||
                c.organizationId;
              return (
                <div key={c.id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{c.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{c.email}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold", c.active ? (dark ? "bg-emerald-950/40 text-emerald-300" : "bg-emerald-100 text-emerald-700") : (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700"))}>
                      {c.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{orgName} · {c.jobTitle || "—"}</p>
                  {canWriteOrgs && (
                    <div className="flex items-center justify-between pt-1">
                      <button type="button" onClick={() => toggleCustomer(c.id, c.active)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                        {c.active ? "Deactivate" : "Activate"}
                      </button>
                      <button type="button" onClick={() => deleteCustomer(c.id, c.fullName)} aria-label={`Delete ${c.fullName}`} className="inline-flex items-center gap-1 text-xs font-medium text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[660px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Role / Phone</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {selectedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">
                    No customers recorded for this view yet.
                  </td>
                </tr>
              ) : (
                selectedCustomers.map((c) => {
                  const orgName =
                    dashboard.data.organizations.find((o) => o.id === c.organizationId)?.name ||
                    c.organizationId;
                  return (
                    <tr key={c.id}>
                      <td className="px-5 py-3">
                        <p className="font-medium">{c.fullName}</p>
                        <p className="text-xs text-slate-500">{c.email}</p>
                      </td>
                      <td className="px-5 py-3 text-xs">{orgName}</td>
                      <td className="px-5 py-3 text-xs">{c.jobTitle || "—"} · {c.phone || "—"}</td>
                      <td className="px-5 py-3">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", c.active ? (dark ? "bg-emerald-950/40 text-emerald-300" : "bg-emerald-100 text-emerald-700") : (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700"))}>
                          {c.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {canWriteOrgs && (
                          <div className="flex items-center gap-3">
                            <button type="button" onClick={() => toggleCustomer(c.id, c.active)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                              {c.active ? "Deactivate" : "Activate"}
                            </button>
                            <button type="button" onClick={() => deleteCustomer(c.id, c.fullName)} aria-label={`Delete ${c.fullName}`} className="text-rose-500 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 2. EVENT MANAGEMENT FOUNDATION                                            */
/* ========================================================================= */
export function EventsModule({
  dashboard,
  dark,
  globalQuery = "",
  onRefresh,
  notify,
}: CommonProps) {
  const [showForm, setShowForm] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus>("all");
  const [formatFilter, setFormatFilter] = useState<"all" | EventFormat>("all");
  const [form, setForm] = useState({
    organizationId: dashboard.data.organizations[0]?.id || "",
    name: "",
    description: "",
    eventType: "hybrid" as EventFormat,
    status: "draft" as EventStatus,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    expectedAttendees: 500,
    registrationInfo: "",
  });

  const canWrite = ["super_admin", "admin", "event_manager"].includes(dashboard.user.role);
  const borderB = dark ? "border-slate-800" : "border-slate-100";
  const divider = dark ? "divide-slate-800" : "divide-slate-100";

  const q = globalQuery.trim().toLowerCase();
  const events = dashboard.data.events.filter((e) => {
    if (statusFilter !== "all" && e.status !== statusFilter) return false;
    if (formatFilter !== "all" && e.eventType !== formatFilter) return false;
    if (!q) return true;
    return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
  });

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const orgId = form.organizationId || dashboard.data.organizations[0]?.id;
    if (!orgId) return notify("Create an organization before creating an event.", "err");

    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, organizationId: orgId, expectedAttendees: Number(form.expectedAttendees) || 0 }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Failed to save event", "err");
    setShowForm(false);
    setForm({ ...form, name: "", description: "", registrationInfo: "" });
    notify("Event record saved.");
    await onRefresh();
  };

  const setEventStatus = async (id: string, status: EventStatus) => {
    const res = await fetch(`/api/admin/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return notify("Status update failed", "err");
    notify(`Event status updated to ${status}.`);
    await onRefresh();
  };

  const deleteEvent = async (id: string, name: string) => {
    if (!window.confirm(`Delete event "${name}"?`)) return;
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (!res.ok) return notify("Could not delete event", "err");
    notify("Event deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div
        className={cn(
          "flex flex-col gap-3 rounded-2xl border p-4 text-xs sm:flex-row sm:items-start sm:justify-between",
          dark
            ? "border-amber-500/30 bg-amber-950/25 text-amber-100"
            : "border-amber-300/60 bg-amber-50 text-amber-900"
        )}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className={cn("mt-0.5 h-4 w-4 shrink-0", dark ? "text-amber-400" : "text-amber-600")} />
          <p className="max-w-3xl leading-relaxed">
            <strong>Data-Management Foundation:</strong> Stores real event metadata,
            schedules, lifecycle status, and organization ownership. The live 3D
            virtual venue hosting engine is <em>not</em> connected in this repository.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowRoadmap((v) => !v)}
          className={cn(
            "shrink-0 rounded-lg border px-3 py-1.5 font-semibold transition",
            dark
              ? "border-amber-400/40 bg-amber-900/30 text-amber-100 hover:bg-amber-900/50"
              : "border-amber-400 bg-white text-amber-900 hover:bg-amber-100"
          )}
        >
          {showRoadmap ? "Hide Module Matrix" : "View 17-Module Matrix"}
        </button>
      </div>

      {showRoadmap && (
        <div className={cn("grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3", cardClass(dark))}>
          {EVENT_PLATFORM_MODULES.map((m) => (
            <div key={m.id} className={cn("rounded-xl border p-3.5 text-xs", dark ? "border-slate-800 bg-slate-900/60" : "border-slate-200 bg-slate-50")}>
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{m.name}</p>
                <span className={cn("shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase", m.status === "implemented" ? (dark ? "bg-emerald-950/60 text-emerald-300" : "bg-emerald-100 text-emerald-800") : m.status === "foundation" ? (dark ? "bg-sky-950/60 text-sky-300" : "bg-sky-100 text-sky-800") : (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700"))}>
                  {m.status.replace("_", " ")}
                </span>
              </div>
              <p className={cn("mt-1", dark ? "text-slate-400" : "text-slate-500")}>{m.requiredIntegration}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | EventStatus)} className={cn(inputClass(dark), "w-full sm:w-40")}>
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
            <option value="archived">Archived</option>
          </select>
          <select value={formatFilter} onChange={(e) => setFormatFilter(e.target.value as "all" | EventFormat)} className={cn(inputClass(dark), "w-full sm:w-40")}>
            <option value="all">All Formats</option>
            <option value="hybrid">Hybrid</option>
            <option value="virtual">Virtual</option>
            <option value="in_person">In-Person</option>
            <option value="webinar">Webinar</option>
            <option value="trade_show">Trade Show</option>
            <option value="job_fair">Job Fair</option>
          </select>
        </div>

        {canWrite && (
          <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#287BFF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1d6ae6]">
            <Plus className="h-4 w-4" />
            Create Event Record
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={createEvent} className={cn("grid gap-3 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-4", cardClass(dark))}>
          <select required value={form.organizationId || dashboard.data.organizations[0]?.id || ""} onChange={(e) => setForm({ ...form, organizationId: e.target.value })} className={inputClass(dark)}>
            {dashboard.data.organizations.length === 0 && <option value="">Create an org first</option>}
            {dashboard.data.organizations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <input required placeholder="Event name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass(dark)} />
          <select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value as EventFormat })} className={inputClass(dark)}>
            <option value="hybrid">Hybrid</option>
            <option value="virtual">Virtual</option>
            <option value="in_person">In-Person</option>
            <option value="webinar">Webinar</option>
            <option value="trade_show">Trade Show</option>
            <option value="job_fair">Job Fair</option>
          </select>
          <input type="number" min={0} placeholder="Expected attendees" value={form.expectedAttendees} onChange={(e) => setForm({ ...form, expectedAttendees: Number(e.target.value) })} className={inputClass(dark)} />
          <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputClass(dark)} />
          <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={inputClass(dark)} />
          <input required placeholder="Short description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={cn(inputClass(dark), "sm:col-span-2")} />
          <button type="submit" className="rounded-xl bg-[#287BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6ae6] sm:col-span-2 lg:col-span-1">Save Event</button>
        </form>
      )}

      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("flex items-center gap-2 border-b px-5 py-4", borderB)}>
          <CalendarDays className="h-4 w-4 text-[#287BFF]" />
          <h3 className="text-sm font-semibold">Events ({events.length})</h3>
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {events.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">No event records match this view.</p>
          ) : (
            events.map((ev) => {
              const orgName = dashboard.data.organizations.find((o) => o.id === ev.organizationId)?.name || ev.organizationId;
              return (
                <div key={ev.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{ev.name}</p>
                      <p className="text-xs text-slate-500">{orgName} · {ev.eventType.replace("_", " ")}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize", ev.status === "published" ? (dark ? "bg-emerald-950/50 text-emerald-300" : "bg-emerald-100 text-emerald-700") : (dark ? "bg-sky-950/50 text-sky-300" : "bg-sky-100 text-sky-700"))}>
                      {ev.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-400">
                    {ev.startDate.slice(0, 10)} → {ev.endDate.slice(0, 10)} · {ev.expectedAttendees.toLocaleString()} attendees
                  </p>
                  {canWrite && (
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold">
                      {ev.status !== "published" && ev.status !== "archived" && (
                        <button type="button" onClick={() => setEventStatus(ev.id, "published")} className="text-emerald-500 hover:underline">Publish</button>
                      )}
                      {ev.status === "published" && (
                        <button type="button" onClick={() => setEventStatus(ev.id, "unpublished")} className="text-amber-500 hover:underline">Unpublish</button>
                      )}
                      {ev.status !== "archived" && (
                        <button type="button" onClick={() => setEventStatus(ev.id, "archived")} className="text-slate-400 hover:underline">Archive</button>
                      )}
                      <button type="button" onClick={() => deleteEvent(ev.id, ev.name)} className="ml-auto inline-flex items-center gap-1 text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Format</th>
                <th className="px-5 py-3">Dates</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Controls</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {events.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-500">No event records match this view.</td></tr>
              ) : (
                events.map((ev) => {
                  const orgName = dashboard.data.organizations.find((o) => o.id === ev.organizationId)?.name || ev.organizationId;
                  return (
                    <tr key={ev.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">{ev.name}</p>
                        <p className="text-xs text-slate-500">Est. {ev.expectedAttendees.toLocaleString()} attendees</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">{orgName}</td>
                      <td className="px-5 py-3.5 text-xs capitalize">{ev.eventType.replace("_", " ")}</td>
                      <td className="px-5 py-3.5 font-mono text-xs">{ev.startDate.slice(0, 10)} → {ev.endDate.slice(0, 10)}</td>
                      <td className="px-5 py-3.5">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize", ev.status === "published" ? (dark ? "bg-emerald-950/50 text-emerald-300" : "bg-emerald-100 text-emerald-700") : ev.status === "archived" ? (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700") : (dark ? "bg-sky-950/50 text-sky-300" : "bg-sky-100 text-sky-700"))}>
                          {ev.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {canWrite && (
                          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                            {ev.status !== "published" && ev.status !== "archived" && (
                              <button type="button" onClick={() => setEventStatus(ev.id, "published")} className="text-emerald-500 hover:underline">Publish</button>
                            )}
                            {ev.status === "published" && (
                              <button type="button" onClick={() => setEventStatus(ev.id, "unpublished")} className="text-amber-500 hover:underline">Unpublish</button>
                            )}
                            {ev.status !== "archived" && (
                              <button type="button" onClick={() => setEventStatus(ev.id, "archived")} className="text-slate-400 hover:underline">Archive</button>
                            )}
                            <button type="button" onClick={() => deleteEvent(ev.id, ev.name)} aria-label={`Delete ${ev.name}`} className="text-rose-500 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 3. SUBSCRIPTIONS & BILLING                                                */
/* ========================================================================= */
export function SubscriptionsModule({
  dashboard,
  dark,
  globalQuery = "",
  onRefresh,
  notify,
}: CommonProps) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    organizationId: dashboard.data.organizations[0]?.id || "",
    deploymentMode: "hosted_by_tillu" as DeploymentMode,
    plan: "essential" as SubscriptionPlan,
    status: "pending" as SubscriptionStatus,
    standCount: 1,
    startDate: new Date().toISOString().slice(0, 10),
    renewalDate: "",
    expiryDate: "",
    notes: "",
  });

  const canWrite = ["super_admin", "admin"].includes(dashboard.user.role);
  const isSuper = dashboard.user.role === "super_admin";
  const borderB = dark ? "border-slate-800" : "border-slate-100";
  const divider = dark ? "divide-slate-800" : "divide-slate-100";
  const q = globalQuery.trim().toLowerCase();

  const subs = dashboard.data.subscriptions.filter((s) => {
    if (!q) return true;
    const orgName = dashboard.data.organizations.find((o) => o.id === s.organizationId)?.name || "";
    return orgName.toLowerCase().includes(q) || s.plan.toLowerCase().includes(q) || s.status.toLowerCase().includes(q);
  });

  const createSub = async (e: React.FormEvent) => {
    e.preventDefault();
    const orgId = form.organizationId || dashboard.data.organizations[0]?.id;
    if (!orgId) return notify("Create an organization first.", "err");
    const res = await fetch("/api/admin/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, organizationId: orgId, standCount: Number(form.standCount) || 1, renewalDate: form.renewalDate || null, expiryDate: form.expiryDate || null }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Failed to save subscription", "err");
    setShowForm(false);
    notify("Subscription record saved.");
    await onRefresh();
  };

  const updateSubStatus = async (id: string, status: SubscriptionStatus) => {
    const res = await fetch("/api/admin/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return notify("Could not update subscription status", "err");
    notify(`Subscription marked ${status.replace("_", " ")}.`);
    await onRefresh();
  };

  const cancelSub = async (id: string) => {
    if (!window.confirm("Cancel this subscription?")) return;
    const res = await fetch(`/api/billing/subscriptions/${id}/cancel`, { method: "POST" });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Cancel failed", "err");
    notify("Subscription cancelled.");
    await onRefresh();
  };

  const startCheckout = async (sub: (typeof subs)[number]) => {
    if (sub.plan === "custom") return notify("Custom Self-Managed plans require a tailored quote.", "err");
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: sub.organizationId, plan: sub.plan, standCount: sub.standCount, subscriptionId: sub.id, returnTo: "admin" }),
    });
    const json = (await res.json()) as { ok?: boolean; url?: string; message?: string };
    if (!res.ok || !json.ok || !json.url) return notify(json.message || "Stripe checkout unavailable.", "err");
    window.location.href = json.url;
  };

  const deleteSub = async (id: string) => {
    if (!window.confirm("Delete this subscription record?")) return;
    const res = await fetch(`/api/admin/subscriptions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) return notify("Delete failed", "err");
    notify("Subscription deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {!dashboard.integrations.paymentGatewayConfigured && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-2xl border p-4 text-xs",
            dark
              ? "border-[#48D8FF]/30 bg-[#0d2144] text-blue-100"
              : "border-blue-200 bg-blue-50 text-blue-900"
          )}
        >
          <CreditCard className={cn("mt-0.5 h-4 w-4 shrink-0", dark ? "text-[#48D8FF]" : "text-[#287BFF]")} />
          <p className="leading-relaxed">
            <strong>Payment Gateway Pending:</strong> Verified Tillu plans
            (Hosted by Tillu: Standard £99, Essential £199, Enterprise £299 per
            stand/month; Self Managed: custom quote) are tracked accurately below.
            No simulated transactions, fake invoices, or fabricated revenue are
            generated. Set <code>STRIPE_SECRET_KEY</code> and{" "}
            <code>STRIPE_WEBHOOK_SECRET</code> to enable live checkout &amp; sync.
          </p>
        </div>
      )}

      {canWrite && (
        <div className="flex justify-end">
          <button type="button" onClick={() => setShowForm((v) => !v)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#287BFF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1d6ae6] sm:w-auto">
            <Plus className="h-4 w-4" />
            Record Subscription
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={createSub} className={cn("grid gap-3 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-4", cardClass(dark))}>
          <select required value={form.organizationId || dashboard.data.organizations[0]?.id || ""} onChange={(e) => setForm({ ...form, organizationId: e.target.value })} className={inputClass(dark)}>
            {dashboard.data.organizations.length === 0 && <option value="">Create an org first</option>}
            {dashboard.data.organizations.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <select value={form.deploymentMode} onChange={(e) => setForm({ ...form, deploymentMode: e.target.value as DeploymentMode })} className={inputClass(dark)}>
            <option value="hosted_by_tillu">Hosted by Tillu</option>
            <option value="self_managed">Self Managed</option>
          </select>
          <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value as SubscriptionPlan })} className={inputClass(dark)}>
            <option value="standard">Standard (£99)</option>
            <option value="essential">Essential (£199)</option>
            <option value="enterprise">Enterprise (£299)</option>
            <option value="custom">Custom Quote</option>
          </select>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as SubscriptionStatus })} className={inputClass(dark)}>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="past_due">Past Due</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input type="number" min={1} value={form.standCount} onChange={(e) => setForm({ ...form, standCount: Number(e.target.value) })} placeholder="Stand count" className={inputClass(dark)} />
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputClass(dark)} />
          <input type="date" value={form.renewalDate} onChange={(e) => setForm({ ...form, renewalDate: e.target.value })} className={inputClass(dark)} />
          <button type="submit" className="rounded-xl bg-[#287BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6ae6]">Save Plan</button>
        </form>
      )}

      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("border-b px-5 py-4", borderB)}>
          <h3 className="text-sm font-semibold">Customer Subscriptions ({subs.length})</h3>
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {subs.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">No subscriptions recorded yet.</p>
          ) : (
            subs.map((sub) => {
              const orgName = dashboard.data.organizations.find((o) => o.id === sub.organizationId)?.name || sub.organizationId;
              return (
                <div key={sub.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{orgName}</p>
                      <p className="text-xs capitalize text-slate-500">
                        {sub.plan} · {sub.deploymentMode.replace(/_/g, " ")} ({sub.standCount} stand{sub.standCount > 1 ? "s" : ""})
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#48D8FF]">
                      {sub.monthlyRateGbp !== null ? `£${sub.monthlyRateGbp}` : "Quote"}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-400">
                    {sub.startDate.slice(0, 10)}{sub.renewalDate ? ` → ${sub.renewalDate.slice(0, 10)}` : ""}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <select disabled={!canWrite} value={sub.status} onChange={(e) => updateSubStatus(sub.id, e.target.value as SubscriptionStatus)} className={cn("rounded-lg border px-2 py-1 text-xs capitalize", dark ? "border-slate-700 bg-[#071426] text-white" : "border-slate-200 bg-slate-50 text-slate-800")}>
                      <option value="pending">Pending</option>
                      <option value="active">Active</option>
                      <option value="past_due">Past Due</option>
                      <option value="paused">Paused</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="expired">Expired</option>
                    </select>
                    {canWrite && (
                      <div className="flex items-center gap-3 text-xs font-semibold">
                        {sub.status !== "cancelled" && (
                          <button type="button" onClick={() => cancelSub(sub.id)} className="text-amber-500 hover:underline">Cancel</button>
                        )}
                        {isSuper && (
                          <button type="button" onClick={() => deleteSub(sub.id)} aria-label={`Delete subscription ${sub.id}`} className="text-rose-500">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Mode / Plan</th>
                <th className="px-5 py-3">Rate</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Start / Renewal</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {subs.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-500">No subscriptions recorded yet.</td></tr>
              ) : (
                subs.map((sub) => {
                  const orgName = dashboard.data.organizations.find((o) => o.id === sub.organizationId)?.name || sub.organizationId;
                  return (
                    <tr key={sub.id}>
                      <td className="px-5 py-3.5 font-medium">{orgName}</td>
                      <td className="px-5 py-3.5 text-xs capitalize">
                        {sub.plan} · {sub.deploymentMode.replace(/_/g, " ")} ({sub.standCount} stand{sub.standCount > 1 ? "s" : ""})
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        {sub.monthlyRateGbp !== null ? `£${sub.monthlyRateGbp}/stand/mo` : "Custom quote"}
                      </td>
                      <td className="px-5 py-3.5">
                        <select disabled={!canWrite} value={sub.status} onChange={(e) => updateSubStatus(sub.id, e.target.value as SubscriptionStatus)} className={cn("rounded-lg border px-2 py-1 text-[11px] font-semibold capitalize", dark ? "border-slate-700 bg-[#071426] text-white" : "border-slate-200 bg-slate-50 text-slate-800")}>
                          <option value="pending">Pending</option>
                          <option value="active">Active</option>
                          <option value="past_due">Past Due</option>
                          <option value="paused">Paused</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs">
                        {sub.startDate.slice(0, 10)}{sub.renewalDate ? ` → ${sub.renewalDate.slice(0, 10)}` : ""}
                      </td>
                      <td className="px-5 py-3.5">
                        {canWrite && (
                          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                            {dashboard.integrations.paymentGatewayConfigured && sub.plan !== "custom" && sub.status === "pending" && (
                              <button type="button" onClick={() => startCheckout(sub)} className="text-[#287BFF] hover:underline">Checkout</button>
                            )}
                            {sub.status !== "cancelled" && (
                              <button type="button" onClick={() => cancelSub(sub.id)} className="text-amber-500 hover:underline">Cancel</button>
                            )}
                            {isSuper && (
                              <button type="button" onClick={() => deleteSub(sub.id)} aria-label={`Delete subscription ${sub.id}`} className="text-rose-500 hover:text-rose-600">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoices & Payments */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={cn("overflow-hidden rounded-2xl border p-5", cardClass(dark))}>
          <h3 className="mb-3 text-sm font-semibold">Invoices ({dashboard.data.invoices.length})</h3>
          {dashboard.data.invoices.length === 0 ? (
            <p className="text-xs text-slate-500">
              No invoices recorded yet. Real invoices sync automatically via Stripe webhooks.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={cn("border-b text-slate-500", borderB)}>
                  <th className="py-2">Number</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Issued</th>
                </tr>
              </thead>
              <tbody className={cn("divide-y", divider)}>
                {dashboard.data.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2 font-mono">{inv.invoiceNumber}</td>
                    <td className="py-2 font-mono">£{inv.amountGbp}</td>
                    <td className="py-2 capitalize">{inv.status}</td>
                    <td className="py-2 font-mono text-slate-500">{inv.issuedAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className={cn("overflow-hidden rounded-2xl border p-5", cardClass(dark))}>
          <h3 className="mb-3 text-sm font-semibold">Payment Records ({dashboard.data.payments.length})</h3>
          {dashboard.data.payments.length === 0 ? (
            <p className="text-xs text-slate-500">
              No verified payment gateway transactions recorded yet. Revenue remains unpopulated until real payments settle.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={cn("border-b text-slate-500", borderB)}>
                  <th className="py-2">Provider / Ref</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className={cn("divide-y", divider)}>
                {dashboard.data.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 font-mono">{p.provider} · {p.externalTxnId?.slice(-8) || p.id.slice(-8)}</td>
                    <td className="py-2 font-mono">£{p.amountGbp}</td>
                    <td className="py-2 capitalize">{p.status}</td>
                    <td className="py-2 font-mono text-slate-500">{p.recordedAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 4. TEAM & RBAC ROLES                                                      */
/* ========================================================================= */
export function UsersModule({
  dashboard,
  dark,
  globalQuery = "",
  onRefresh,
  notify,
}: CommonProps) {
  const isSuper = dashboard.user.role === "super_admin";
  const borderB = dark ? "border-slate-800" : "border-slate-100";
  const divider = dark ? "divide-slate-800" : "divide-slate-100";
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "sales_manager" as AdminRole,
    password: "",
    organizationId: "",
  });

  const q = globalQuery.trim().toLowerCase();
  const staff = dashboard.data.staffUsers.filter(
    (u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q)
  );

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, email: form.email, role: form.role, password: form.password, organizationId: form.organizationId || null }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Failed to create user", "err");
    setForm({ name: "", email: "", role: "sales_manager", password: "", organizationId: "" });
    notify("Account created.");
    await onRefresh();
  };

  const toggleActive = async (id: string, active: boolean) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Update failed", "err");
    notify(`Account ${active ? "deactivated" : "activated"}.`);
    await onRefresh();
  };

  const changeRole = async (id: string, role: AdminRole) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role }),
    });
    if (!res.ok) return notify("Role update failed", "err");
    notify("User role updated.");
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      {isSuper && (
        <form onSubmit={createUser} className={cn("grid gap-3 rounded-2xl border p-5 sm:grid-cols-2 lg:grid-cols-6", cardClass(dark))}>
          <input required placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass(dark)} />
          <input required type="email" placeholder="Work email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass(dark)} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })} className={inputClass(dark)}>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="sales_manager">Sales Manager</option>
            <option value="event_manager">Event Manager</option>
            <option value="support_staff">Support Staff</option>
          </select>
          <select value={form.organizationId} onChange={(e) => setForm({ ...form, organizationId: e.target.value })} className={inputClass(dark)}>
            <option value="">Global Tillu Staff</option>
            {dashboard.data.organizations.map((o) => <option key={o.id} value={o.id}>Org: {o.name}</option>)}
          </select>
          <input required type="password" minLength={10} placeholder="Password (min 10 chars) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass(dark)} />
          <button type="submit" className="rounded-xl bg-[#287BFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6ae6]">Create User</button>
        </form>
      )}

      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("flex items-center gap-2 border-b px-5 py-4", borderB)}>
          <ShieldCheck className="h-4 w-4 text-[#287BFF]" />
          <h3 className="text-sm font-semibold">RBAC Staff &amp; Workspace Users ({staff.length})</h3>
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {staff.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">
              No individual accounts created yet. Root Super Admin access operates via <code>ADMIN_API_TOKEN</code>.
            </p>
          ) : (
            staff.map((u) => {
              const orgName = u.organizationId
                ? dashboard.data.organizations.find((o) => o.id === u.organizationId)?.name || u.organizationId
                : "Global Staff";
              return (
                <div key={u.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{u.name}</p>
                      <p className="truncate text-xs text-slate-500">{u.email}</p>
                      <p className="text-[11px] text-slate-400">{orgName}</p>
                    </div>
                    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold", u.active ? (dark ? "bg-emerald-950/50 text-emerald-300" : "bg-emerald-100 text-emerald-700") : (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700"))}>
                      {u.active ? "Active" : "Disabled"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {isSuper ? (
                      <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value as AdminRole)} className={cn("rounded-lg border px-2 py-1 text-xs", dark ? "border-slate-700 bg-[#071426] text-white" : "border-slate-200 bg-slate-50 text-slate-800")}>
                        {(Object.keys(ROLE_LABELS) as AdminRole[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                      </select>
                    ) : (
                      <span className="text-xs font-semibold">{ROLE_LABELS[u.role]}</span>
                    )}
                    {isSuper && u.id !== dashboard.user.userId && (
                      <button type="button" onClick={() => toggleActive(u.id, u.active)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                        {u.active ? "Disable" : "Activate"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Name / Email</th>
                <th className="px-5 py-3">Scope</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last Login</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-500">
                    No individual accounts created yet. Root Super Admin access operates via <code>ADMIN_API_TOKEN</code>.
                  </td>
                </tr>
              ) : (
                staff.map((u) => {
                  const orgName = u.organizationId
                    ? dashboard.data.organizations.find((o) => o.id === u.organizationId)?.name || u.organizationId
                    : "Global Staff";
                  return (
                    <tr key={u.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-medium">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">{orgName}</td>
                      <td className="px-5 py-3.5 text-xs font-semibold">
                        {isSuper ? (
                          <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value as AdminRole)} className={cn("rounded-lg border px-2 py-1 text-xs", dark ? "border-slate-700 bg-[#071426] text-white" : "border-slate-200 bg-slate-50 text-slate-800")}>
                            {(Object.keys(ROLE_LABELS) as AdminRole[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                          </select>
                        ) : (
                          ROLE_LABELS[u.role]
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", u.active ? (dark ? "bg-emerald-950/50 text-emerald-300" : "bg-emerald-100 text-emerald-700") : (dark ? "bg-slate-800 text-slate-300" : "bg-slate-200 text-slate-700"))}>
                          {u.active ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString("en-GB") : "Never"}
                      </td>
                      <td className="px-5 py-3.5">
                        {isSuper && u.id !== dashboard.user.userId && (
                          <button type="button" onClick={() => toggleActive(u.id, u.active)} className="text-xs font-semibold text-[#287BFF] hover:underline">
                            {u.active ? "Disable" : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 5. AUDIT LOGS                                                             */
/* ========================================================================= */
export function AuditLogsModule({
  dashboard,
  dark,
  globalQuery = "",
}: {
  dashboard: DashboardResponse;
  dark: boolean;
  globalQuery?: string;
}) {
  const [actionFilter, setActionFilter] = useState("");
  const borderB = dark ? "border-slate-800" : "border-slate-100";
  const divider = dark ? "divide-slate-800" : "divide-slate-100";
  const q = (actionFilter || globalQuery).trim().toLowerCase();

  const logs = dashboard.data.auditLogs.filter(
    (log) =>
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.actorEmail.toLowerCase().includes(q) ||
      log.entityType.toLowerCase().includes(q) ||
      (log.entityId || "").toLowerCase().includes(q)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          placeholder="Filter by action, actor, or entity..."
          className={cn(inputClass(dark), "w-full sm:w-72")}
        />
        <span className="text-xs text-slate-500">
          Showing {logs.length} of {dashboard.data.auditLogs.length} events
        </span>
      </div>

      <div className={cn("overflow-hidden rounded-2xl border", cardClass(dark))}>
        <div className={cn("border-b px-5 py-4", borderB)}>
          <h3 className="text-sm font-semibold">Administrative Audit Logs ({logs.length})</h3>
        </div>

        {/* Mobile Cards */}
        <div className={cn("divide-y md:hidden", divider)}>
          {logs.length === 0 ? (
            <p className="p-8 text-center text-xs text-slate-500">No matching audit events recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="space-y-1 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-mono font-semibold text-[#287BFF]">{log.action}</p>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {new Date(log.createdAt).toLocaleTimeString("en-GB")}
                  </span>
                </div>
                <p className="truncate text-slate-500">{log.actorEmail} ({log.actorRole})</p>
                <p className="truncate font-mono text-[10px] text-slate-400">
                  {log.entityType}{log.entityId ? ` · ${log.entityId}` : ""}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className={cn("border-b text-xs uppercase tracking-wider", borderB, dark ? "text-slate-400" : "text-slate-500")}>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Entity</th>
              </tr>
            </thead>
            <tbody className={cn("divide-y", divider)}>
              {logs.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-xs text-slate-500">No matching audit events recorded yet.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{new Date(log.createdAt).toLocaleString("en-GB")}</td>
                    <td className="px-5 py-3">
                      <p className="text-xs font-medium">{log.actorEmail}</p>
                      <p className="font-mono text-[10px] text-slate-500">{log.actorRole}</p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#287BFF]">{log.action}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{log.entityType} {log.entityId ? `· ${log.entityId}` : ""}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
