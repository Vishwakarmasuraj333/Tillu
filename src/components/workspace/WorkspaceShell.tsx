"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { TilluLogo } from "@/components/ui/TilluLogo";
import type { EventPlatformModule } from "@/lib/event-platform";
import { cn } from "@/lib/utils";
import type {
  EventFormat,
  EventRecord,
  EventStatus,
  InvoiceRecord,
  OrganizationRecord,
  PaymentRecord,
  SubscriptionRecord,
  WorkspaceRole,
  WorkspaceSessionUser,
} from "@/types/admin";

interface WorkspaceTeamMember {
  id: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface WorkspaceDashboardData {
  ok: boolean;
  user: WorkspaceSessionUser;
  organization: OrganizationRecord;
  integrations: {
    stripeConfigured: boolean;
    stripeMode: string;
    eventHostingConnected: boolean;
  };
  data: {
    events: EventRecord[];
    subscriptions: SubscriptionRecord[];
    invoices: InvoiceRecord[];
    payments: PaymentRecord[];
    team: WorkspaceTeamMember[];
    platformModules: EventPlatformModule[];
  };
}

type TabId =
  | "overview"
  | "profile"
  | "events"
  | "team"
  | "billing"
  | "modules"
  | "settings";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Building2 }[] = [
  { id: "overview", label: "Overview", icon: Layers },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "profile", label: "Organization", icon: Building2 },
  { id: "team", label: "Team & Roles", icon: Users },
  { id: "billing", label: "Subscription", icon: CreditCard },
  { id: "modules", label: "Event Platform", icon: CheckCircle2 },
  { id: "settings", label: "Account", icon: Settings },
];

export function WorkspaceShell({ authConfigured }: { authConfigured: boolean }) {
  const [data, setData] = useState<WorkspaceDashboardData | null>(null);
  const [loading, setLoading] = useState(authConfigured);
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Event wizard state
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [evtForm, setEvtForm] = useState({
    name: "",
    description: "",
    eventType: "hybrid" as EventFormat,
    status: "draft" as "draft" | "published",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    expectedAttendees: 250,
    registrationInfo: "",
  });

  // Org profile state
  const [orgForm, setOrgForm] = useState({
    name: "",
    industry: "",
    country: "",
    primaryEmail: "",
  });

  // Team invite state
  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "member" as "admin" | "member",
  });

  // Account settings state
  const [acctName, setAcctName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"standard" | "essential" | "enterprise">("essential");
  const [standCount, setStandCount] = useState(1);

  const notify = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    setTimeout(() => setToast((c) => (c?.msg === msg ? null : c)), 3500);
  }, []);

  const loadWorkspace = useCallback(async () => {
    if (!authConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/workspace/dashboard", { cache: "no-store" });
      if (res.status === 401 || res.status === 403 || res.status === 503) {
        setData(null);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as WorkspaceDashboardData;
      if (json.ok) {
        setData(json);
        setOrgForm({
          name: json.organization.name,
          industry: json.organization.industry || "",
          country: json.organization.country || "",
          primaryEmail: json.organization.primaryEmail,
        });
        setAcctName(json.user.name);
      }
    } finally {
      setLoading(false);
    }
  }, [authConfigured]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/workspace/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setLoginError(json.message || "Sign-in failed.");
        return;
      }
      setPassword("");
      await loadWorkspace();
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/workspace/logout", { method: "POST" });
    setData(null);
  };

  const canManage = data?.user.role === "owner" || data?.user.role === "admin";

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/workspace/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...evtForm,
        expectedAttendees: Number(evtForm.expectedAttendees) || 0,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Could not create event", "err");
    setShowWizard(false);
    setWizardStep(1);
    setEvtForm({
      ...evtForm,
      name: "",
      description: "",
      registrationInfo: "",
    });
    notify("Event created in your organization workspace.");
    await loadWorkspace();
  };

  const updateEventStatus = async (id: string, status: EventStatus) => {
    const res = await fetch(`/api/workspace/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return notify("Could not update event status.", "err");
    notify(`Event status updated to ${status}.`);
    await loadWorkspace();
  };

  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/workspace/events/${id}`, { method: "DELETE" });
    if (!res.ok) return notify("Could not delete event.", "err");
    notify("Event deleted.");
    await loadWorkspace();
  };

  const saveOrgProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/workspace/organization", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orgForm),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Update failed.", "err");
    notify("Organization profile updated.");
    await loadWorkspace();
  };

  const inviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/workspace/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(memberForm),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Could not add member.", "err");
    setMemberForm({ name: "", email: "", password: "", role: "member" });
    notify("Team member added to your organization.");
    await loadWorkspace();
  };

  const toggleMember = async (id: string, active: boolean) => {
    const res = await fetch("/api/workspace/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Update failed.", "err");
    notify(`Member ${active ? "deactivated" : "activated"}.`);
    await loadWorkspace();
  };

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = { name: acctName };
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }
    const res = await fetch("/api/workspace/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !json.ok) return notify(json.message || "Could not update account.", "err");
    setCurrentPassword("");
    setNewPassword("");
    notify("Account settings saved.");
    await loadWorkspace();
  };

  const startStripeCheckout = async () => {
    if (!data) return;
    setCheckoutBusy(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: data.organization.id,
          plan: selectedPlan,
          standCount: Number(standCount) || 1,
          returnTo: "workspace",
        }),
      });
      const json = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (!res.ok || !json.ok || !json.url) {
        notify(json.message || "Checkout unavailable.", "err");
        return;
      }
      window.location.href = json.url;
    } finally {
      setCheckoutBusy(false);
    }
  };

  if (!authConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071426] p-6 text-slate-100">
        <div className="max-w-lg rounded-3xl border border-amber-400/30 bg-[#0B1730] p-8 shadow-2xl">
          <TilluLogo />
          <h1 className="mt-6 text-2xl font-semibold text-white">
            Customer Workspace Disabled
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Configure <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">ADMIN_API_TOKEN</code>{" "}
            or <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">ADMIN_SESSION_SECRET</code>{" "}
            in <code>.env.local</code> to enable signed workspace sessions.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#287BFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d6ae6]"
          >
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071426] text-[#48D8FF]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#030916] via-[#071426] to-[#0B1730] p-5">
        <div className="w-full max-w-md rounded-3xl border border-[#48D8FF]/20 bg-[#0B1730]/95 p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <TilluLogo />
            <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#48D8FF]">
              Client Portal
            </span>
          </div>
          <div className="mt-7 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287BFF]/20 text-[#48D8FF]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Organization Sign In</h1>
              <p className="text-xs text-slate-400">
                Tenant-isolated workspace for your events &amp; billing
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="ws-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Work Email
              </label>
              <input
                id="ws-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.com"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="ws-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <input
                id="ws-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
              />
            </div>

            {loginError && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-200" role="alert">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-glow flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In to Workspace
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Accounts are provisioned by your Tillu administrator under Team &amp; Roles.
          </p>
          <div className="mt-4 flex justify-center gap-4 text-xs text-slate-400">
            <Link href="/" className="hover:text-[#48D8FF]">← Website</Link>
            <Link href="/admin" className="hover:text-[#48D8FF]">Admin Console</Link>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-slate-700 bg-[#071426] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#48D8FF] focus:outline-none";

  return (
    <div className="flex min-h-screen w-full bg-[#061020] text-slate-100">
      {toast && (
        <div
          role="status"
          className={cn(
            "fixed right-5 bottom-5 z-[100] rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl",
            toast.kind === "err" ? "bg-rose-600" : "border border-[#48D8FF]/40 bg-[#071426]"
          )}
        >
          {toast.msg}
        </div>
      )}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-64 shrink-0 flex-col border-r border-white/10 bg-[#071426] transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/">
            <TilluLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="text-slate-400 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/10 px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#48D8FF]">
            Organization
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-white">
            {data.organization.name}
          </p>
          <p className="mt-0.5 text-[11px] capitalize text-slate-400">
            Status: {data.organization.status}
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  tab === item.id
                    ? "bg-[#287BFF] text-white"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 text-xs">
          <div className="rounded-xl bg-white/[0.04] p-3">
            <p className="flex items-center gap-1.5 font-semibold text-[#48D8FF]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role: <span className="capitalize">{data.user.role}</span>
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-400">
              {data.user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-[#0B1730]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold">
              {NAV_ITEMS.find((n) => n.id === tab)?.label}
            </span>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
            Tenant Isolated
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Your Events", value: data.data.events.length },
                  {
                    label: "Published Events",
                    value: data.data.events.filter((e) => e.status === "published").length,
                  },
                  { label: "Team Members", value: data.data.team.length },
                  {
                    label: "Active Subscriptions",
                    value: data.data.subscriptions.filter((s) => s.status === "active").length,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-slate-800 bg-[#0B1730] p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold text-white">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-amber-400/25 bg-amber-950/20 p-5 text-xs text-amber-100">
                <strong>Event Hosting Status:</strong> Event metadata, creation wizard,
                team management, and billing records are active in this workspace.
                The live 3D virtual lobby, exhibition halls, video/audio rooms, and
                real-time chat/polls require external service integrations (see{" "}
                <button
                  type="button"
                  onClick={() => setTab("modules")}
                  className="underline hover:text-white"
                >
                  Event Platform
                </button>
                ).
              </div>
            </div>
          )}

          {tab === "events" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  Organization Events ({data.data.events.length})
                </h2>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowWizard((v) => !v);
                      setWizardStep(1);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#287BFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d6ae6]"
                  >
                    <Plus className="h-4 w-4" />
                    New Event Wizard
                  </button>
                )}
              </div>

              {showWizard && (
                <form
                  onSubmit={handleCreateEvent}
                  className="rounded-2xl border border-[#48D8FF]/25 bg-[#0B1730] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#48D8FF]">
                      Step {wizardStep} of 2 — {wizardStep === 1 ? "Basics & Format" : "Schedule & Capacity"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowWizard(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  {wizardStep === 1 ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        required
                        placeholder="Event name *"
                        value={evtForm.name}
                        onChange={(e) => setEvtForm({ ...evtForm, name: e.target.value })}
                        className={inputCls}
                      />
                      <select
                        value={evtForm.eventType}
                        onChange={(e) =>
                          setEvtForm({ ...evtForm, eventType: e.target.value as EventFormat })
                        }
                        className={inputCls}
                      >
                        <option value="hybrid">Hybrid</option>
                        <option value="virtual">Virtual</option>
                        <option value="in_person">In-Person</option>
                        <option value="webinar">Webinar</option>
                        <option value="trade_show">Trade Show</option>
                        <option value="job_fair">Job Fair</option>
                      </select>
                      <textarea
                        required
                        rows={3}
                        placeholder="Event description *"
                        value={evtForm.description}
                        onChange={(e) =>
                          setEvtForm({ ...evtForm, description: e.target.value })
                        }
                        className={cn(inputCls, "sm:col-span-2")}
                      />
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setWizardStep(2)}
                          className="rounded-xl bg-[#287BFF] px-5 py-2 text-xs font-semibold text-white"
                        >
                          Next: Schedule →
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        required
                        type="date"
                        value={evtForm.startDate}
                        onChange={(e) => setEvtForm({ ...evtForm, startDate: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        required
                        type="date"
                        value={evtForm.endDate}
                        onChange={(e) => setEvtForm({ ...evtForm, endDate: e.target.value })}
                        className={inputCls}
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Expected attendees"
                        value={evtForm.expectedAttendees}
                        onChange={(e) =>
                          setEvtForm({
                            ...evtForm,
                            expectedAttendees: Number(e.target.value),
                          })
                        }
                        className={inputCls}
                      />
                      <select
                        value={evtForm.status}
                        onChange={(e) =>
                          setEvtForm({
                            ...evtForm,
                            status: e.target.value as "draft" | "published",
                          })
                        }
                        className={inputCls}
                      >
                        <option value="draft">Save as Draft</option>
                        <option value="published">Publish Metadata</option>
                      </select>
                      <input
                        placeholder="Registration instructions / notes"
                        value={evtForm.registrationInfo}
                        onChange={(e) =>
                          setEvtForm({ ...evtForm, registrationInfo: e.target.value })
                        }
                        className={cn(inputCls, "sm:col-span-2")}
                      />
                      <div className="sm:col-span-2 flex justify-between">
                        <button
                          type="button"
                          onClick={() => setWizardStep(1)}
                          className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
                        >
                          ← Back
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-[#287BFF] px-5 py-2 text-xs font-semibold text-white"
                        >
                          Create Event
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1730]">
                {/* Mobile Event Cards */}
                <div className="divide-y divide-slate-800 md:hidden">
                  {data.data.events.length === 0 ? (
                    <p className="p-8 text-center text-xs text-slate-400">
                      No events yet. Use &ldquo;New Event Wizard&rdquo; to create your first event record.
                    </p>
                  ) : (
                    data.data.events.map((ev) => (
                      <div key={ev.id} className="space-y-2 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">{ev.name}</p>
                            <p className="text-xs capitalize text-slate-400">
                              {ev.eventType.replace("_", " ")} · {ev.expectedAttendees.toLocaleString()} attendees
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-cyan-200">
                            {ev.status}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-slate-400">
                          {ev.startDate.slice(0, 10)} → {ev.endDate.slice(0, 10)}
                        </p>
                        {canManage && (
                          <div className="flex items-center justify-between pt-1 text-xs font-semibold">
                            {ev.status !== "published" ? (
                              <button type="button" onClick={() => updateEventStatus(ev.id, "published")} className="text-emerald-400 hover:underline">Publish</button>
                            ) : (
                              <button type="button" onClick={() => updateEventStatus(ev.id, "unpublished")} className="text-amber-400 hover:underline">Unpublish</button>
                            )}
                            <button type="button" onClick={() => deleteEvent(ev.id)} aria-label={`Delete ${ev.name}`} className="inline-flex items-center gap-1 text-rose-400">
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Event Table */}
                <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-3">Event</th>
                      <th className="px-5 py-3">Format</th>
                      <th className="px-5 py-3">Dates</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.data.events.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-xs text-slate-400">
                          No events yet. Use &ldquo;New Event Wizard&rdquo; to create your first event record.
                        </td>
                      </tr>
                    ) : (
                      data.data.events.map((ev) => (
                        <tr key={ev.id}>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-white">{ev.name}</p>
                            <p className="text-xs text-slate-400">
                              Est. {ev.expectedAttendees.toLocaleString()} attendees
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs capitalize">
                            {ev.eventType.replace("_", " ")}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-300">
                            {ev.startDate.slice(0, 10)} → {ev.endDate.slice(0, 10)}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-cyan-200">
                              {ev.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            {canManage && (
                              <div className="flex items-center gap-3 text-xs font-semibold">
                                {ev.status !== "published" ? (
                                  <button
                                    type="button"
                                    onClick={() => updateEventStatus(ev.id, "published")}
                                    className="text-emerald-400 hover:underline"
                                  >
                                    Publish
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => updateEventStatus(ev.id, "unpublished")}
                                    className="text-amber-400 hover:underline"
                                  >
                                    Unpublish
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => deleteEvent(ev.id)}
                                  aria-label={`Delete ${ev.name}`}
                                  className="text-rose-400 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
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
            </div>
          )}

          {tab === "profile" && (
            <form
              onSubmit={saveOrgProfile}
              className="max-w-2xl space-y-4 rounded-2xl border border-slate-800 bg-[#0B1730] p-6"
            >
              <h2 className="text-lg font-semibold">Organization Profile</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Name</label>
                  <input
                    disabled={!canManage}
                    value={orgForm.name}
                    onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Primary Email</label>
                  <input
                    disabled={!canManage}
                    type="email"
                    value={orgForm.primaryEmail}
                    onChange={(e) => setOrgForm({ ...orgForm, primaryEmail: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Industry</label>
                  <input
                    disabled={!canManage}
                    value={orgForm.industry}
                    onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Country</label>
                  <input
                    disabled={!canManage}
                    value={orgForm.country}
                    onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
              {canManage && (
                <button
                  type="submit"
                  className="rounded-xl bg-[#287BFF] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Save Changes
                </button>
              )}
            </form>
          )}

          {tab === "team" && (
            <div className="space-y-6">
              {canManage && (
                <form
                  onSubmit={inviteMember}
                  className="grid gap-3 rounded-2xl border border-slate-800 bg-[#0B1730] p-5 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <input
                    required
                    placeholder="Full name *"
                    value={memberForm.name}
                    onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email *"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    required
                    type="password"
                    minLength={10}
                    placeholder="Temp password (10+)"
                    value={memberForm.password}
                    onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={memberForm.role}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, role: e.target.value as "admin" | "member" })
                    }
                    className={inputCls}
                  >
                    <option value="member">Member (Read-only)</option>
                    <option value="admin">Admin (Manage events)</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#287BFF] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Add Member
                  </button>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0B1730]">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-3">Member</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.data.team.map((m) => (
                      <tr key={m.id}>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-white">{m.name}</p>
                          <p className="text-xs text-slate-400">{m.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs capitalize">{m.role}</td>
                        <td className="px-5 py-3.5 text-xs">
                          {m.active ? "Active" : "Disabled"}
                        </td>
                        <td className="px-5 py-3.5">
                          {canManage && m.id !== data.user.userId && (
                            <button
                              type="button"
                              onClick={() => toggleMember(m.id, m.active)}
                              className="text-xs font-semibold text-[#48D8FF] hover:underline"
                            >
                              {m.active ? "Disable" : "Activate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "billing" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-[#0B1730] p-6">
                <h2 className="text-lg font-semibold">Subscription &amp; Billing</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Hosted by Tillu: Standard £99 · Essential £199 · Enterprise £299 per
                  stand/month. Self Managed V1.0: Standard £10,000 · Essential £20,000 ·
                  Enterprise £30,000 one-time.
                </p>

                {!data.integrations.stripeConfigured ? (
                  <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-950/30 p-3 text-xs text-amber-200">
                    Live Stripe checkout is not configured in this environment. Set{" "}
                    <code>STRIPE_SECRET_KEY</code> and <code>STRIPE_WEBHOOK_SECRET</code>{" "}
                    to enable self-service checkout.
                  </p>
                ) : (
                  <div className="mt-5 flex flex-wrap items-end gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">Plan</label>
                      <select
                        value={selectedPlan}
                        onChange={(e) =>
                          setSelectedPlan(
                            e.target.value as "standard" | "essential" | "enterprise"
                          )
                        }
                        className={cn(inputCls, "w-48")}
                      >
                        <option value="standard">Standard (£99/stand/mo)</option>
                        <option value="essential">Essential (£199/stand/mo)</option>
                        <option value="enterprise">Enterprise (£299/stand/mo)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">Stands</label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={standCount}
                        onChange={(e) => setStandCount(Number(e.target.value))}
                        className={cn(inputCls, "w-24")}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={checkoutBusy || !canManage}
                      onClick={startStripeCheckout}
                      className="rounded-xl bg-[#287BFF] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {checkoutBusy ? "Redirecting..." : "Start Stripe Checkout"}
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0B1730]">
                <div className="border-b border-slate-800 px-5 py-4 text-sm font-semibold">
                  Active &amp; Past Plans ({data.data.subscriptions.length})
                </div>
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      <th className="px-5 py-3">Plan</th>
                      <th className="px-5 py-3">Rate</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Renewal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.data.subscriptions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-400">
                          No subscriptions assigned yet.
                        </td>
                      </tr>
                    ) : (
                      data.data.subscriptions.map((s) => (
                        <tr key={s.id}>
                          <td className="px-5 py-3.5 capitalize">
                            {s.plan} · {s.standCount} stand{s.standCount > 1 ? "s" : ""}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs">
                            {s.monthlyRateGbp !== null
                              ? `£${s.monthlyRateGbp}/stand/mo`
                              : "Custom quote"}
                          </td>
                          <td className="px-5 py-3.5 capitalize text-xs">{s.status}</td>
                          <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                            {s.renewalDate ? s.renewalDate.slice(0, 10) : "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B1730] p-5">
                <h3 className="text-sm font-semibold">
                  Invoices ({data.data.invoices.length}) &amp; Payments ({data.data.payments.length})
                </h3>
                {data.data.invoices.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">
                    No invoices recorded yet. Real invoices sync automatically once Stripe webhooks settle.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-800 text-xs">
                    {data.data.invoices.map((inv) => (
                      <li key={inv.id} className="flex justify-between py-2">
                        <span className="font-mono">{inv.invoiceNumber}</span>
                        <span>£{inv.amountGbp} · {inv.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === "modules" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold">Event Platform Module Readiness</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Honest architectural inventory showing what is live in this repo vs.
                  external services still required for full 3D event hosting.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {data.data.platformModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="rounded-2xl border border-slate-800 bg-[#0B1730] p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white">{mod.name}</h3>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                          mod.status === "implemented"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : mod.status === "foundation"
                              ? "bg-sky-500/20 text-sky-300"
                              : "bg-slate-700 text-slate-300"
                        )}
                      >
                        {mod.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {mod.summary}
                    </p>
                    <p className="mt-3 font-mono text-[10px] text-[#48D8FF]">
                      Dependency: {mod.requiredIntegration}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={saveAccount}
              className="max-w-lg space-y-4 rounded-2xl border border-slate-800 bg-[#0B1730] p-6"
            >
              <h2 className="text-lg font-semibold">Account Settings</h2>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Display Name</label>
                <input
                  required
                  value={acctName}
                  onChange={(e) => setAcctName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Current Password (for password change)</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">New Password (min 10 chars)</label>
                <input
                  type="password"
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#287BFF] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Update Account
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
