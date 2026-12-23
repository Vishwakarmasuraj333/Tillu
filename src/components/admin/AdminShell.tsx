"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sun,
  Users,
  X,
} from "lucide-react";
import { TilluLogo } from "@/components/ui/TilluLogo";
import { ROLE_LABELS, hasPermission } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { RealBarChart, RealBreakdownList } from "./AdminCharts";
import { EnquiriesModule } from "./AdminEnquiriesModule";
import {
  AuditLogsModule,
  EventsModule,
  OrganizationsModule,
  SubscriptionsModule,
  UsersModule,
} from "./AdminModules";
import type { DashboardResponse } from "./AdminTypes";
import type { Permission } from "@/types/admin";

type NavId =
  | "overview"
  | "organizations"
  | "events"
  | "subscriptions"
  | "enquiries"
  | "analytics"
  | "users"
  | "audit";

const NAV_ITEMS: {
  id: NavId;
  label: string;
  icon: typeof LayoutDashboard;
  permission: Permission;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, permission: "overview:read" },
  { id: "organizations", label: "Organizations", icon: Building2, permission: "organizations:read" },
  { id: "events", label: "Events", icon: CalendarDays, permission: "events:read" },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard, permission: "subscriptions:read" },
  { id: "enquiries", label: "Enquiries & CRM", icon: MessageSquare, permission: "enquiries:read" },
  { id: "analytics", label: "Analytics", icon: BarChart3, permission: "analytics:read" },
  { id: "users", label: "Team & Roles", icon: Users, permission: "users:read" },
  { id: "audit", label: "Audit Logs", icon: Activity, permission: "audit:read" },
];

export function AdminShell({ tokenConfigured }: { tokenConfigured: boolean }) {
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("overview");
  const [globalQuery, setGlobalQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" } | null>(
    null
  );

  const [loginMode, setLoginMode] = useState<"token" | "password">("token");
  const [tokenInput, setTokenInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(tokenConfigured);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  const notify = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 3200);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!tokenConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401 || res.status === 503) {
        setDashboard(null);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as DashboardResponse;
      if (json.ok) setDashboard(json);
    } finally {
      setLoading(false);
    }
  }, [tokenConfigured]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const payload =
        loginMode === "token"
          ? { token: tokenInput }
          : { email: emailInput, password: passwordInput };
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Authentication failed.");
        return;
      }
      setTokenInput("");
      setPasswordInput("");
      await loadDashboard();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setDashboard(null);
    setNotifOpen(false);
  };

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    await loadDashboard();
  };

  const markOneRead = async (id: string) => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadDashboard();
  };

  useEffect(() => {
    if (!notifOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [notifOpen]);

  // Real chart datasets computed solely from stored records
  const activityPoints = useMemo(() => {
    if (!dashboard) return [];
    return [
      { label: "Orgs", value: dashboard.kpis.totalOrganizations },
      { label: "Customers", value: dashboard.kpis.totalCustomers },
      { label: "Events", value: dashboard.kpis.totalEvents },
      { label: "Subs", value: dashboard.kpis.totalSubscriptions },
      { label: "Demos", value: dashboard.kpis.totalDemoRequests },
      { label: "Contacts", value: dashboard.kpis.totalContacts },
      { label: "Newsletter", value: dashboard.kpis.totalNewsletter },
    ];
  }, [dashboard]);

  const planBreakdown = useMemo(() => {
    if (!dashboard) return [];
    const map = new Map<string, number>();
    for (const s of dashboard.data.subscriptions) {
      map.set(s.plan, (map.get(s.plan) || 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
  }, [dashboard]);

  const eventFormatBreakdown = useMemo(() => {
    if (!dashboard) return [];
    const map = new Map<string, number>();
    for (const e of dashboard.data.events) {
      const key = e.eventType.replace("_", " ");
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).map(([label, count]) => ({ label, count }));
  }, [dashboard]);

  const leadStatusBreakdown = useMemo(() => {
    if (!dashboard) return [];
    const metaMap = new Map(
      dashboard.data.leadMeta.map((m) => [`${m.entityType}:${m.entityId}`, m.status])
    );
    const counts = new Map<string, number>();
    dashboard.data.demoRequests.forEach((d) => {
      const st = metaMap.get(`demo:${d.id}`) || "new";
      counts.set(st, (counts.get(st) || 0) + 1);
    });
    dashboard.data.contacts.forEach((c) => {
      const st = metaMap.get(`contact:${c.id}`) || "new";
      counts.set(st, (counts.get(st) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([label, count]) => ({
      label: label.replace("_", " "),
      count,
    }));
  }, [dashboard]);

  /* ---------------- Unconfigured Screen ---------------- */
  if (!tokenConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071426] p-6 text-slate-100">
        <div className="max-w-lg rounded-3xl border border-amber-400/30 bg-[#0B1730] p-9 shadow-2xl">
          <TilluLogo />
          <h1 className="mt-6 text-2xl font-semibold text-white">
            Admin Console Disabled
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Configure <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">ADMIN_API_TOKEN</code>{" "}
            inside <code>.env.local</code> to enable the protected Tillu SaaS
            administration platform. Public visitors cannot access admin APIs or
            stored records.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#287BFF] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1d6ae6]"
          >
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- Loading ---------------- */
  if (loading && !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071426] text-[#48D8FF]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  /* ---------------- Login Screen ---------------- */
  if (!dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#030916] via-[#071426] to-[#0B1730] p-5">
        <div className="w-full max-w-md rounded-3xl border border-[#48D8FF]/20 bg-[#0B1730]/95 p-8 shadow-[0_30px_90px_-30px_rgba(3,9,22,0.95)]">
          <div className="flex items-center justify-between">
            <TilluLogo />
            <span className="rounded-full border border-[#48D8FF]/25 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#48D8FF]">
              SaaS Admin
            </span>
          </div>

          <div className="mt-7 flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287BFF]/20 text-[#48D8FF]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Operator Sign In</h1>
              <p className="text-xs text-slate-400">
                Protected by HMAC-signed HTTP-only sessions
              </p>
            </div>
          </div>

          {/* Login Mode Toggle */}
          <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#071426] p-1">
            <button
              type="button"
              onClick={() => setLoginMode("token")}
              className={cn(
                "rounded-lg py-2 text-xs font-semibold transition",
                loginMode === "token"
                  ? "bg-[#287BFF] text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              Operator Token
            </button>
            <button
              type="button"
              onClick={() => setLoginMode("password")}
              className={cn(
                "rounded-lg py-2 text-xs font-semibold transition",
                loginMode === "password"
                  ? "bg-[#287BFF] text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              Staff Account
            </button>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginMode === "token" ? (
              <div>
                <label htmlFor="admin-token-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  ADMIN_API_TOKEN
                </label>
                <input
                  id="admin-token-input"
                  type="password"
                  required
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Enter root operator token"
                  className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
                />
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="admin-email-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Work Email
                  </label>
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="staff@tillu.co.uk"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="admin-password-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Password
                  </label>
                  <input
                    id="admin-password-input"
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••••"
                    className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
                  />
                </div>
              </>
            )}

            {authError && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-200" role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-glow flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 block text-center text-xs text-slate-400 transition hover:text-[#48D8FF]"
          >
            ← Return to tillu.co.uk
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- Authenticated SaaS Shell ---------------- */
  const visibleNav = NAV_ITEMS.filter((item) =>
    hasPermission(dashboard.user.role, item.permission)
  );
  const currentTitle =
    NAV_ITEMS.find((i) => i.id === activeNav)?.label ?? "Overview";

  const surfaceBg = dark ? "bg-[#061020] text-slate-100" : "bg-[#F4F7FB] text-slate-900";
  const cardBg = dark
    ? "border-slate-800 bg-[#0B1730] text-slate-100"
    : "border-slate-200 bg-white text-slate-900 shadow-sm";

  return (
    <div className={cn("flex min-h-screen w-full", surfaceBg)}>
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={cn(
            "fixed right-5 bottom-5 z-[100] rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl",
            toast.kind === "err" ? "bg-rose-600" : "bg-[#071426] border border-[#48D8FF]/40"
          )}
        >
          {toast.msg}
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Navy Enterprise Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-64 shrink-0 flex-col bg-[#071426] text-slate-200 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/" className="flex items-center gap-2">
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

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-[#287BFF] text-white shadow-[0_8px_24px_-10px_rgba(40,123,255,0.9)]"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Role / Storage Status Footer */}
        <div className="border-t border-white/10 p-4 text-xs">
          <div className="rounded-xl bg-white/[0.04] p-3">
            <p className="flex items-center gap-1.5 font-semibold text-[#48D8FF]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {ROLE_LABELS[dashboard.user.role]}
            </p>
            <p className="mt-1 truncate text-[11px] text-slate-400">
              {dashboard.user.email}
            </p>
            <p className="mt-2 font-mono text-[10px] text-slate-500">
              Store: {dashboard.integrations.storageMode === "local_atomic_json" ? "Atomic JSON" : "PG Env Ready"}
            </p>
          </div>
          <Link
            href="/workspace"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#48D8FF]/20 py-2 text-xs font-semibold text-[#48D8FF] transition hover:bg-[#48D8FF]/10"
          >
            Client Workspace
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header
          className={cn(
            "sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b px-4 sm:px-6",
            dark
              ? "border-slate-800 bg-[#0B1730]/95 backdrop-blur-md"
              : "border-slate-200 bg-white/95 backdrop-blur-md"
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-1.5 hover:bg-slate-200/40 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm">
              <span className="hidden text-slate-400 sm:inline">Tillu Admin</span>
              <ChevronRight className="hidden h-4 w-4 text-slate-400 sm:inline" />
              <span className="font-semibold">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Global search */}
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search leads & records..."
                className={cn(
                  "w-56 rounded-xl border py-1.5 pr-3 pl-9 text-xs focus:border-[#287BFF] focus:outline-none",
                  dark
                    ? "border-slate-700 bg-[#071426] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-900"
                )}
              />
            </div>

            <button
              type="button"
              onClick={() => loadDashboard()}
              aria-label="Refresh dashboard"
              className={cn(
                "rounded-xl border p-2 transition",
                dark
                  ? "border-slate-700 hover:bg-slate-800"
                  : "border-slate-200 hover:bg-slate-100"
              )}
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle workspace theme"
              className={cn(
                "rounded-xl border p-2 transition",
                dark
                  ? "border-slate-700 hover:bg-slate-800"
                  : "border-slate-200 hover:bg-slate-100"
              )}
            >
              {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className={cn(
                  "relative rounded-xl border p-2 transition",
                  dark
                    ? "border-slate-700 hover:bg-slate-800"
                    : "border-slate-200 hover:bg-slate-100"
                )}
              >
                <Bell className="h-4 w-4" />
                {dashboard.kpis.unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#287BFF] px-1 text-[10px] font-bold text-white">
                    {dashboard.kpis.unreadNotifications}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={cn(
                    "absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border shadow-2xl",
                    cardBg
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center justify-between border-b px-4 py-3",
                      dark ? "border-slate-800" : "border-slate-100"
                    )}
                  >
                    <span className="text-xs font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] font-semibold text-[#287BFF] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div
                    className={cn(
                      "max-h-72 divide-y overflow-y-auto",
                      dark ? "divide-slate-800" : "divide-slate-100"
                    )}
                  >
                    {dashboard.data.notifications.length === 0 ? (
                      <p className="p-5 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    ) : (
                      dashboard.data.notifications.slice(0, 10).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.read) void markOneRead(n.id);
                          }}
                          className={cn(
                            "block w-full p-3.5 text-left text-xs transition",
                            dark
                              ? "hover:bg-slate-800/60"
                              : "hover:bg-slate-50",
                            !n.read && (dark ? "bg-blue-950/35" : "bg-blue-50/75")
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-semibold">{n.title}</p>
                            {!n.read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#287BFF]" />
                            )}
                          </div>
                          <p
                            className={cn(
                              "mt-0.5",
                              dark ? "text-slate-400" : "text-slate-500"
                            )}
                          >
                            {n.detail}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Module Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Compact mobile global search */}
          <div className="relative mb-4 md:hidden">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
              placeholder="Search leads, orgs & records..."
              className={cn(
                "w-full rounded-xl border py-2.5 pr-3 pl-9 text-xs focus:border-[#287BFF] focus:outline-none",
                dark
                  ? "border-slate-700 bg-[#0B1730] text-white placeholder:text-slate-500"
                  : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
              )}
            />
          </div>

          {activeNav === "overview" && (
            <div className="space-y-6">
              {/* Honest Integration Banner */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold",
                    dark
                      ? "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
                      : "bg-emerald-100 text-emerald-800"
                  )}
                >
                  ● Admin Auth &amp; RBAC Active
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold",
                    dashboard.integrations.emailConfigured
                      ? dark
                        ? "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
                        : "bg-emerald-100 text-emerald-800"
                      : dark
                        ? "border border-amber-500/30 bg-amber-950/40 text-amber-300"
                        : "bg-amber-100 text-amber-800"
                  )}
                >
                  ● Email (Resend): {dashboard.integrations.emailConfigured ? "Connected" : "Pending Config"}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold",
                    dashboard.integrations.paymentGatewayConfigured
                      ? dark
                        ? "border border-emerald-500/30 bg-emerald-950/40 text-emerald-300"
                        : "bg-emerald-100 text-emerald-800"
                      : dark
                        ? "border border-amber-500/30 bg-amber-950/40 text-amber-300"
                        : "bg-amber-100 text-amber-800"
                  )}
                >
                  ● Billing Gateway: {dashboard.integrations.paymentGatewayConfigured ? "Configured" : "Pending (Stripe)"}
                </span>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold",
                    dark
                      ? "border border-slate-700 bg-slate-800/80 text-slate-300"
                      : "bg-slate-200 text-slate-700"
                  )}
                >
                  ● 3D Event Engine: External Integration Pending
                </span>
              </div>

              {/* Real KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Organizations",
                    value: dashboard.kpis.totalOrganizations,
                    sub: `${dashboard.kpis.activeOrganizations} active`,
                  },
                  {
                    label: "Events",
                    value: dashboard.kpis.totalEvents,
                    sub: `${dashboard.kpis.publishedEvents} published · ${dashboard.kpis.upcomingEvents} upcoming`,
                  },
                  {
                    label: "Demo Requests",
                    value: dashboard.kpis.totalDemoRequests,
                    sub: `${dashboard.kpis.totalContacts} contact enquiries`,
                  },
                  {
                    label: "Settled Revenue",
                    value:
                      dashboard.kpis.totalRevenueGbp !== null
                        ? `£${dashboard.kpis.totalRevenueGbp.toLocaleString()}`
                        : "—",
                    sub:
                      dashboard.kpis.succeededPaymentsCount > 0
                        ? `${dashboard.kpis.succeededPaymentsCount} transactions`
                        : "No payment records yet",
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className={cn("rounded-2xl border p-5", cardBg)}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono text-3xl font-bold tracking-tight">
                      {kpi.value}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Real Charts */}
              <div className="grid gap-6 lg:grid-cols-2">
                <RealBarChart
                  title="Stored Platform Records"
                  subtitle="Computed live from actual persisted records"
                  points={activityPoints}
                  dark={dark}
                />
                <RealBreakdownList
                  title="Lead Pipeline Distribution"
                  subtitle="Combined demo requests & contact enquiries by status"
                  items={leadStatusBreakdown}
                  dark={dark}
                  emptyLabel="No enquiries recorded yet"
                />
              </div>

              {/* Recent Activity Row */}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className={cn("rounded-2xl border p-5", cardBg)}>
                  <h3 className="mb-4 text-sm font-semibold">Recent Demo Requests</h3>
                  {dashboard.data.demoRequests.length === 0 ? (
                    <p className="text-xs text-slate-500">No demo requests yet.</p>
                  ) : (
                    <ul
                      className={cn(
                        "divide-y text-xs",
                        dark ? "divide-slate-800" : "divide-slate-100"
                      )}
                    >
                      {dashboard.data.demoRequests.slice(0, 5).map((d) => (
                        <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{d.fullName}</p>
                            <p
                              className={cn(
                                "truncate",
                                dark ? "text-slate-400" : "text-slate-500"
                              )}
                            >
                              {d.company} · {d.eventType}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-slate-400">
                            {new Date(d.createdAt).toLocaleDateString("en-GB")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className={cn("rounded-2xl border p-5", cardBg)}>
                  <h3 className="mb-4 text-sm font-semibold">Recent Admin Activity</h3>
                  {dashboard.data.auditLogs.length === 0 ? (
                    <p className="text-xs text-slate-500">No audit activity yet.</p>
                  ) : (
                    <ul
                      className={cn(
                        "divide-y text-xs",
                        dark ? "divide-slate-800" : "divide-slate-100"
                      )}
                    >
                      {dashboard.data.auditLogs.slice(0, 5).map((log) => (
                        <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="min-w-0">
                            <p className="truncate font-mono font-semibold text-[#287BFF]">
                              {log.action}
                            </p>
                            <p
                              className={cn(
                                "truncate",
                                dark ? "text-slate-400" : "text-slate-500"
                              )}
                            >
                              {log.actorEmail}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-slate-400">
                            {new Date(log.createdAt).toLocaleTimeString("en-GB")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeNav === "organizations" && (
            <OrganizationsModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
              onRefresh={loadDashboard}
              notify={notify}
            />
          )}

          {activeNav === "events" && (
            <EventsModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
              onRefresh={loadDashboard}
              notify={notify}
            />
          )}

          {activeNav === "subscriptions" && (
            <SubscriptionsModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
              onRefresh={loadDashboard}
              notify={notify}
            />
          )}

          {activeNav === "enquiries" && (
            <EnquiriesModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
              onRefresh={loadDashboard}
              notify={notify}
            />
          )}

          {activeNav === "analytics" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <RealBarChart
                title="Platform Growth Counts"
                subtitle="Exact totals across real stored tables"
                points={activityPoints}
                dark={dark}
              />
              <RealBreakdownList
                title="Subscription Plan Distribution"
                subtitle="Verified Tillu plans currently recorded"
                items={planBreakdown}
                dark={dark}
              />
              <RealBreakdownList
                title="Event Format Mix"
                subtitle="Hybrid, virtual, in-person, webinar & trade shows"
                items={eventFormatBreakdown}
                dark={dark}
              />
              <RealBreakdownList
                title="Enquiry Status Breakdown"
                subtitle="Live CRM funnel across recorded leads"
                items={leadStatusBreakdown}
                dark={dark}
              />
            </div>
          )}

          {activeNav === "users" && (
            <UsersModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
              onRefresh={loadDashboard}
              notify={notify}
            />
          )}

          {activeNav === "audit" && (
            <AuditLogsModule
              dashboard={dashboard}
              dark={dark}
              globalQuery={globalQuery}
            />
          )}
        </main>
      </div>
    </div>
  );
}
