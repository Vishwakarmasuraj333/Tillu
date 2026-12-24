"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Command,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  HeartPulse,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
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
import { AdminSettingsHub } from "./AdminSettingsHub";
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
  | "audit"
  | "settings";

type NavGroup = "Workspace" | "Revenue & CRM" | "Governance";

const NAV_ITEMS: {
  id: NavId;
  label: string;
  group: NavGroup;
  description: string;
  icon: typeof LayoutDashboard;
  permission: Permission;
}[] = [
  { id: "overview", label: "Overview", group: "Workspace", description: "Executive summary & live KPIs", icon: LayoutDashboard, permission: "overview:read" },
  { id: "organizations", label: "Organizations", group: "Workspace", description: "Manage tenants & customers", icon: Building2, permission: "organizations:read" },
  { id: "events", label: "Events", group: "Workspace", description: "Create & publish platform events", icon: CalendarDays, permission: "events:read" },
  { id: "subscriptions", label: "Subscriptions", group: "Revenue & CRM", description: "Plans, billing & renewals", icon: CreditCard, permission: "subscriptions:read" },
  { id: "enquiries", label: "Enquiries & CRM", group: "Revenue & CRM", description: "Leads, notes & CSV exports", icon: MessageSquare, permission: "enquiries:read" },
  { id: "analytics", label: "Analytics", group: "Revenue & CRM", description: "Distributions & live breakdowns", icon: BarChart3, permission: "analytics:read" },
  { id: "users", label: "Team & Roles", group: "Governance", description: "Staff accounts & RBAC access", icon: Users, permission: "users:read" },
  { id: "audit", label: "Audit Logs", group: "Governance", description: "Immutable security event trail", icon: Activity, permission: "audit:read" },
  { id: "settings", label: "Settings", group: "Governance", description: "Integrations & system health", icon: Settings, permission: "users:read" },
];

const NAV_GROUPS: NavGroup[] = ["Workspace", "Revenue & CRM", "Governance"];

interface HealthProbeResult {
  status: string;
  latencyMs: number;
  requestId: string;
  cacheBackend: string;
  checks: Record<string, string>;
  integrations: { id: string; state: string; circuitOpen: boolean }[];
}

export function AdminShell({
  tokenConfigured,
}: {
  tokenConfigured: boolean;
}) {
  const [dark, setDark] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("overview");
  const [globalQuery, setGlobalQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [healthProbe, setHealthProbe] = useState<HealthProbeResult | null>(null);
  const [probingHealth, setProbingHealth] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" } | null>(
    null
  );
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  // Restore saved theme & sidebar preference
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("tillu_admin_theme");
      if (savedTheme === "light") setDark(false);
      else if (savedTheme === "dark") setDark(true);
      const savedCol = localStorage.getItem("tillu_admin_sidebar_collapsed");
      if (savedCol === "1") setSidebarCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setDark((d) => {
      const next = !d;
      try {
        localStorage.setItem("tillu_admin_theme", next ? "dark" : "light");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleSidebarCollapse = useCallback(() => {
    setSidebarCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem("tillu_admin_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Auth views: primary Email+Password Sign In, Forgot Password, Reset Password
  const [authView, setAuthView] = useState<"signin" | "forgot" | "reset">("signin");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);
  const [loading, setLoading] = useState(tokenConfigured);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tok = params.get("reset_token");
    if (tok && tok.length >= 20) {
      setResetToken(tok);
      setAuthView("reset");
    }
  }, []);

  const notify = useCallback((msg: string, kind: "ok" | "err" = "ok") => {
    setToast({ msg, kind });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 3200);
  }, []);

  const loadDashboard = useCallback(async (announce = false) => {
    if (!tokenConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (res.status === 401 || res.status === 503) {
        setDashboard(null);
        return;
      }
      if (!res.ok) {
        if (announce) notify("Failed to refresh dashboard data.", "err");
        return;
      }
      const json = (await res.json()) as DashboardResponse;
      if (json.ok) {
        setDashboard(json);
      }
    } catch {
      if (announce) notify("Network error while refreshing data.", "err");
    } finally {
      setLoading(false);
    }
  }, [tokenConfigured, notify]);

  const runHealthProbe = useCallback(async () => {
    setProbingHealth(true);
    const started = performance.now();
    try {
      const res = await fetch("/api/health/ready", { cache: "no-store" });
      const latencyMs = Math.round(performance.now() - started);
      const data = (await res.json()) as {
        status?: string;
        requestId?: string;
        checks?: Record<string, string>;
        cache?: { backend?: string };
        integrations?: { id: string; state: string; circuitOpen: boolean }[];
      };
      setHealthProbe({
        status: data.status || (res.ok ? "ready" : "not_ready"),
        latencyMs,
        requestId: data.requestId || res.headers.get("x-request-id") || "—",
        cacheBackend: data.cache?.backend || "unknown",
        checks: data.checks || {},
        integrations: data.integrations || [],
      });
      notify(`Health check complete (${latencyMs}ms · ${data.status || res.status}).`);
    } catch {
      notify("Health check failed to reach /api/health/ready.", "err");
    } finally {
      setProbingHealth(false);
    }
  }, [notify]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const trimmedEmail = emailInput.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setAuthError("Please enter a valid work email address.");
      return;
    }
    if (!passwordInput) {
      setAuthError("Please enter your password.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password: passwordInput,
          rememberMe,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Invalid email or password.");
        return;
      }
      setPasswordInput("");
      await loadDashboard();
    } catch {
      setAuthError("Network error while signing in. Please try again.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    const trimmed = forgotEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Could not process reset request.");
        return;
      }
      setAuthSuccess(
        json.message ||
          "If an active admin account matches that email, a reset link has been sent."
      );
    } catch {
      setAuthError("Network error while sending reset request.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (newPassword.length < 10) {
      setAuthError("New password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetToken, password: newPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Reset link is invalid or expired.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");
      window.history.replaceState({}, "", "/admin");
      setAuthView("signin");
      setAuthSuccess(
        json.message || "Password updated. You can now sign in with your new password."
      );
    } catch {
      setAuthError("Network error while resetting password.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setDashboard(null);
    setNotifOpen(false);
    setProfileOpen(false);
    setQuickAddOpen(false);
    setPaletteOpen(false);
  };

  const navigateTo = useCallback((id: NavId, query?: string) => {
    setActiveNav(id);
    if (typeof query === "string") setGlobalQuery(query);
    setSidebarOpen(false);
    setQuickAddOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
    setPaletteOpen(false);
  }, []);

  // Global keyboard shortcuts (Ctrl/Cmd+K for Command Palette, Escape to close overlays)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => {
          const next = !prev;
          if (next) setPaletteQuery("");
          return next;
        });
        setNotifOpen(false);
        setProfileOpen(false);
        setQuickAddOpen(false);
      } else if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setQuickAddOpen(false);
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Focus palette input when opened
  useEffect(() => {
    if (paletteOpen) {
      setTimeout(() => paletteInputRef.current?.focus(), 20);
    }
  }, [paletteOpen]);

  // Click-outside dismissal for header dropdowns
  useEffect(() => {
    if (!notifOpen && !profileOpen && !quickAddOpen) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileOpen && profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      if (quickAddOpen && quickAddRef.current && !quickAddRef.current.contains(target)) {
        setQuickAddOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [notifOpen, profileOpen, quickAddOpen]);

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
      <div className="flex min-h-screen items-center justify-center bg-[#04091b] p-6 text-slate-100">
        <div className="max-w-lg rounded-3xl border border-amber-400/30 bg-[#0B1730] p-9 shadow-2xl">
          <TilluLogo />
          <h1 className="mt-6 text-2xl font-semibold text-white">
            Admin Console Disabled
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Configure{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">
              ADMIN_SESSION_SECRET
            </code>{" "}
            (or{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">
              ADMIN_API_TOKEN
            </code>
            ) inside <code>.env.local</code> to enable the protected Tillu SaaS
            administration platform. Public visitors cannot access admin APIs or
            stored records.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#FFC400] px-6 py-2.5 text-sm font-bold text-[#2A0557] hover:bg-[#ffd033]"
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
      <div className="flex min-h-screen items-center justify-center bg-[#04091b] text-[#48D8FF]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  /* ---------------- Login / Forgot / Reset Screens ---------------- */
  if (!dashboard) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#030714] via-[#07132c] to-[#170533] p-5">
        {/* Drifting Futuristic Blueprint Grid */}
        <div
          aria-hidden="true"
          className="bg-energy-grid-animated pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,black_25%,transparent_88%)]"
        />

        {/* Subtle Brand Hexagon Geometry Texture */}
        <img
          src="/official/host-bg.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-14 mix-blend-lighten"
        />

        {/* Multi-layer Drifting Aurora Glow Orbs */}
        <div
          aria-hidden="true"
          className="animate-aurora pointer-events-none absolute -top-32 left-[12%] h-[440px] w-[520px] rounded-full bg-[#287BFF]/28 blur-[125px]"
        />
        <div
          aria-hidden="true"
          className="animate-aurora-alt pointer-events-none absolute right-[8%] -bottom-32 h-[420px] w-[500px] rounded-full bg-[#7772FF]/30 blur-[125px]"
        />
        <div
          aria-hidden="true"
          className="animate-halo-breath pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[380px] rounded-full bg-[#48D8FF]/14 blur-[110px]"
        />

        {/* Concentric Rotating Orbital Rings Framing the Portal */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 800"
          className="animate-orbital-spin pointer-events-none absolute top-1/2 left-1/2 h-[640px] w-[640px] opacity-30 sm:h-[780px] sm:w-[780px]"
        >
          <circle
            cx="400"
            cy="400"
            r="340"
            fill="none"
            stroke="#48D8FF"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="6 14"
          />
          <circle cx="400" cy="60" r="4" fill="#48D8FF" />
          <circle cx="740" cy="400" r="4.5" fill="#FFC400" />
          <circle cx="60" cy="400" r="3" fill="#7772FF" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="animate-orbital-spin-reverse pointer-events-none absolute top-1/2 left-1/2 h-[460px] w-[460px] opacity-25 sm:h-[580px] sm:w-[580px]"
        >
          <circle
            cx="300"
            cy="300"
            r="250"
            fill="none"
            stroke="#7772FF"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="2 10"
          />
          <polygon
            points="300,34 530,167 530,433 300,566 70,433 70,167"
            fill="none"
            stroke="#FFC400"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <circle cx="300" cy="50" r="3.5" fill="#FFC400" />
        </svg>

        {/* Deterministic Floating Luminous Particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: "10%", top: "24%", size: 4, delay: "0s", dur: "6.4s", color: "#48D8FF" },
            { left: "18%", top: "72%", size: 3.5, delay: "1.2s", dur: "7.2s", color: "#FFC400" },
            { left: "28%", top: "38%", size: 3, delay: "2.1s", dur: "6.8s", color: "#7772FF" },
            { left: "74%", top: "22%", size: 4, delay: "0.7s", dur: "6.2s", color: "#48D8FF" },
            { left: "84%", top: "64%", size: 3.5, delay: "1.9s", dur: "7.4s", color: "#FFC400" },
            { left: "66%", top: "78%", size: 3, delay: "2.8s", dur: "6.6s", color: "#7772FF" },
            { left: "44%", top: "14%", size: 3, delay: "1.5s", dur: "7.0s", color: "#48D8FF" },
            { left: "56%", top: "86%", size: 3.5, delay: "0.4s", dur: "6.9s", color: "#48D8FF" },
          ].map((p, i) => (
            <span
              key={i}
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                boxShadow: `0 0 14px 2px ${p.color}`,
                animation: `particleRise ${p.dur} ease-in-out ${p.delay} infinite`,
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>

        {/* Frosted Dark-Glass Sign In Card with Top Laser Shimmer */}
        <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-[#7772FF]/38 bg-[#08132a]/86 p-7 shadow-[0_36px_96px_-26px_rgba(2,6,23,0.95),0_0_52px_-22px_rgba(119,114,255,0.45)] backdrop-blur-2xl sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-[2px] overflow-hidden"
          >
            <div className="animate-line-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <TilluLogo />
            <span className="rounded-full border border-[#48D8FF]/35 bg-[#48D8FF]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#48D8FF]">
              Admin Portal
            </span>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#FFC400]/40 bg-[#FFC400]/12 text-[#FFC400] shadow-[0_0_20px_-6px_rgba(255,196,0,0.5)]">
              {authView === "signin" ? (
                <Lock className="h-5 w-5" />
              ) : (
                <KeyRound className="h-5 w-5" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-[-0.015em] text-[#F7FAFF]">
                {authView === "signin"
                  ? "Admin Sign In"
                  : authView === "forgot"
                    ? "Reset Password"
                    : "Choose New Password"}
              </h1>
              <p className="text-xs text-[#A9B8CC]">
                {authView === "signin"
                  ? "Sign in with your assigned Tillu staff account"
                  : authView === "forgot"
                    ? "We'll send a single-use reset link if your account exists"
                    : "Enter a strong password (minimum 10 characters)"}
              </p>
            </div>
          </div>

          {authSuccess && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-950/35 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-200"
            >
              {authSuccess}
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-400/35 bg-rose-950/40 px-3.5 py-2.5 text-xs leading-relaxed text-rose-200"
            >
              {authError}
            </div>
          )}

          {/* Primary View: Email + Password Sign In */}
          {authView === "signin" && (
            <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    autoComplete="username"
                    disabled={submittingAuth}
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@tillu.co.uk"
                    className="w-full rounded-xl border border-white/15 bg-[#061129] py-3 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    disabled={submittingAuth}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-white/15 bg-[#061129] py-3 pr-11 pl-10 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#48D8FF]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-0.5 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={submittingAuth}
                    className="h-4 w-4 rounded border-white/25 bg-[#061129] accent-[#FFC400]"
                  />
                  <span>Remember me (14 days)</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setForgotEmail(emailInput);
                    setAuthView("forgot");
                  }}
                  className="font-semibold text-[#48D8FF] transition hover:text-[#FFC400]"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submittingAuth}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_28px_-8px_rgba(255,196,0,0.65)] transition hover:bg-[#ffd033] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submittingAuth && <Loader2 className="h-4 w-4 animate-spin" />}
                {submittingAuth ? "Signing in..." : "Sign In"}
              </button>
            </form>
          )}

          {/* Forgot Password View */}
          {authView === "forgot" && (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-forgot-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300"
                >
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={submittingAuth}
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="admin@tillu.co.uk"
                    className="w-full rounded-xl border border-white/15 bg-[#061129] py-3 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingAuth}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_28px_-8px_rgba(255,196,0,0.65)] transition hover:bg-[#ffd033] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submittingAuth && <Loader2 className="h-4 w-4 animate-spin" />}
                {submittingAuth ? "Sending link..." : "Send Reset Link"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthSuccess(null);
                  setAuthView("signin");
                }}
                className="block w-full text-center text-xs font-semibold text-[#48D8FF] transition hover:text-white"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          {/* Reset Password View */}
          {authView === "reset" && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="admin-new-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300"
                >
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-new-password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    disabled={submittingAuth}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 10 characters"
                    className="w-full rounded-xl border border-white/15 bg-[#061129] py-3 pr-11 pl-10 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-[#48D8FF]"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-300"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    disabled={submittingAuth}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-white/15 bg-[#061129] py-3 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 transition focus:border-[#48D8FF] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingAuth}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] py-3.5 text-sm font-bold text-[#2A0557] shadow-[0_12px_28px_-8px_rgba(255,196,0,0.65)] transition hover:bg-[#ffd033] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submittingAuth && <Loader2 className="h-4 w-4 animate-spin" />}
                {submittingAuth ? "Updating password..." : "Update Password"}
              </button>

              <button
                type="button"
                onClick={() => {
                  window.history.replaceState({}, "", "/admin");
                  setAuthError(null);
                  setAuthSuccess(null);
                  setAuthView("signin");
                }}
                className="block w-full text-center text-xs font-semibold text-[#48D8FF] transition hover:text-white"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Protected by bcrypt &amp; HMAC-SHA256 HTTP-only sessions
          </p>

          <Link
            href="/"
            className="mt-4 block text-center text-xs text-slate-400 transition hover:text-[#48D8FF]"
          >
            ← Return to Website
          </Link>
        </div>
      </div>
    );
  }

  /* ---------------- Authenticated SaaS Shell ---------------- */
  const visibleNav = NAV_ITEMS.filter((item) =>
    hasPermission(dashboard.user.role, item.permission)
  );
  const currentNavMeta =
    NAV_ITEMS.find((i) => i.id === activeNav) ?? NAV_ITEMS[0];
  const CurrentIcon = currentNavMeta.icon;
  const currentTitle = currentNavMeta.label;

  const userInitials = (dashboard.user.name || dashboard.user.email || "AD")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const firstName = (dashboard.user.name || "Admin").split(/\s+/)[0];

  const badgeCounts: Partial<Record<NavId, number>> = {
    organizations: dashboard.kpis.totalOrganizations,
    events: dashboard.kpis.totalEvents,
    enquiries: dashboard.kpis.totalDemoRequests + dashboard.kpis.totalContacts,
    audit: dashboard.data.auditLogs.length,
  };

  const quickCreateActions = [
    {
      label: "New Organization",
      hint: "Onboard a client tenant",
      icon: Building2,
      nav: "organizations" as NavId,
      perm: "organizations:write" as Permission,
    },
    {
      label: "New Event",
      hint: "Schedule virtual/hybrid event",
      icon: CalendarDays,
      nav: "events" as NavId,
      perm: "events:write" as Permission,
    },
    {
      label: "New Subscription",
      hint: "Assign Hosted or Self-Managed plan",
      icon: CreditCard,
      nav: "subscriptions" as NavId,
      perm: "subscriptions:write" as Permission,
    },
    {
      label: "Invite Staff User",
      hint: "Add role-scoped team member",
      icon: Users,
      nav: "users" as NavId,
      perm: "users:write" as Permission,
    },
  ].filter((a) => hasPermission(dashboard.user.role, a.perm));

  // Real Command Palette results (modules + actual stored records)
  const paletteQueryNorm = paletteQuery.trim().toLowerCase();
  const paletteModules = visibleNav.filter(
    (item) =>
      !paletteQueryNorm ||
      item.label.toLowerCase().includes(paletteQueryNorm) ||
      item.description.toLowerCase().includes(paletteQueryNorm)
  );
  const paletteRecords = paletteQueryNorm
    ? [
        ...dashboard.data.organizations
          .filter(
            (o) =>
              o.name.toLowerCase().includes(paletteQueryNorm) ||
              o.primaryEmail.toLowerCase().includes(paletteQueryNorm)
          )
          .slice(0, 3)
          .map((o) => ({
            id: `org-${o.id}`,
            kind: "Organization",
            label: o.name,
            sub: o.primaryEmail,
            nav: "organizations" as NavId,
            query: o.name,
          })),
        ...dashboard.data.events
          .filter((ev) => ev.name.toLowerCase().includes(paletteQueryNorm))
          .slice(0, 3)
          .map((ev) => ({
            id: `evt-${ev.id}`,
            kind: "Event",
            label: ev.name,
            sub: ev.status,
            nav: "events" as NavId,
            query: ev.name,
          })),
        ...dashboard.data.demoRequests
          .filter(
            (d) =>
              d.fullName.toLowerCase().includes(paletteQueryNorm) ||
              d.company.toLowerCase().includes(paletteQueryNorm) ||
              d.businessEmail.toLowerCase().includes(paletteQueryNorm)
          )
          .slice(0, 3)
          .map((d) => ({
            id: `demo-${d.id}`,
            kind: "Demo Lead",
            label: d.fullName,
            sub: `${d.company} · ${d.businessEmail}`,
            nav: "enquiries" as NavId,
            query: d.fullName,
          })),
        ...dashboard.data.contacts
          .filter(
            (c) =>
              c.name.toLowerCase().includes(paletteQueryNorm) ||
              c.email.toLowerCase().includes(paletteQueryNorm) ||
              c.subject.toLowerCase().includes(paletteQueryNorm)
          )
          .slice(0, 3)
          .map((c) => ({
            id: `cnt-${c.id}`,
            kind: "Contact",
            label: c.name,
            sub: c.subject,
            nav: "enquiries" as NavId,
            query: c.name,
          })),
      ]
    : [];

  const surfaceBg = dark
    ? "bg-[#050C1B] text-slate-100"
    : "bg-[#F3F6FB] text-slate-900";
  const cardBg = dark
    ? "border-white/[0.08] bg-[#0B1730]/90 text-slate-100 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.65)]"
    : "border-slate-200/90 bg-white text-slate-900 shadow-sm";

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn("relative flex min-h-screen w-full overflow-x-clip", surfaceBg)}>
        {/* Subtle Ambient Background Mesh (Dark Mode) */}
        {dark && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="absolute -top-40 left-[22%] h-[420px] w-[540px] rounded-full bg-[#287BFF]/[0.08] blur-[140px]" />
            <div className="absolute right-[5%] bottom-[-140px] h-[380px] w-[480px] rounded-full bg-[#7772FF]/[0.07] blur-[140px]" />
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "fixed right-5 bottom-5 z-[110] flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur-md",
                toast.kind === "err"
                  ? "border border-rose-400/35 bg-rose-600/95"
                  : "border border-[#48D8FF]/35 bg-[#071426]/95"
              )}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  toast.kind === "err" ? "bg-rose-200" : "bg-[#48D8FF]"
                )}
              />
              {toast.msg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Command Palette Modal (Ctrl+K / Cmd+K) */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
              onClick={() => setPaletteOpen(false)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Command Palette"
                initial={{ opacity: 0, y: -14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  "w-full max-w-xl overflow-hidden rounded-2xl border shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]",
                  dark
                    ? "border-white/[0.12] bg-[#0B1730] text-slate-100"
                    : "border-slate-200 bg-white text-slate-900"
                )}
              >
                <div
                  className={cn(
                    "flex items-center gap-3 border-b px-4 py-3.5",
                    dark ? "border-white/10" : "border-slate-200"
                  )}
                >
                  <Search className="h-4 w-4 shrink-0 text-[#48D8FF]" />
                  <input
                    ref={paletteInputRef}
                    type="text"
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Jump to module, search orgs, events, leads..."
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                  <kbd
                    className={cn(
                      "rounded-md border px-1.5 py-0.5 font-mono text-[10px]",
                      dark
                        ? "border-white/15 bg-white/5 text-slate-400"
                        : "border-slate-200 bg-slate-100 text-slate-500"
                    )}
                  >
                    ESC
                  </kbd>
                </div>

                <div className="max-h-[58vh] overflow-y-auto p-2">
                  {paletteModules.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Modules
                      </p>
                      {paletteModules.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateTo(item.id)}
                            className={cn(
                              "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition",
                              dark
                                ? "hover:bg-[#287BFF]/20 hover:text-white"
                                : "hover:bg-blue-50"
                            )}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="h-4 w-4 text-[#48D8FF]" />
                              <span>
                                <strong className="block font-semibold">{item.label}</strong>
                                <span className="text-[11px] text-slate-400">{item.description}</span>
                              </span>
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {paletteRecords.length > 0 && (
                    <div className="mb-2">
                      <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Matching Records
                      </p>
                      {paletteRecords.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => navigateTo(rec.nav, rec.query)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition",
                            dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                          )}
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{rec.label}</p>
                            <p className="truncate text-[11px] text-slate-400">{rec.sub}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#287BFF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#48D8FF]">
                            {rec.kind}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div>
                    <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Quick Actions
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPaletteOpen(false);
                        void loadDashboard(true);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition",
                        dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                      )}
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#48D8FF]" />
                      Refresh live dashboard records
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleTheme();
                        setPaletteOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition",
                        dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                      )}
                    >
                      {dark ? (
                        <Sun className="h-3.5 w-3.5 text-amber-300" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-indigo-500" />
                      )}
                      Switch to {dark ? "Light" : "Dark"} mode
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigateTo("settings");
                        void runHealthProbe();
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition",
                        dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                      )}
                    >
                      <HeartPulse className="h-3.5 w-3.5 text-emerald-400" />
                      Run live system health check (/api/health/ready)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-rose-400 transition hover:bg-rose-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out of Admin Console
                    </button>
                  </div>

                  {paletteQueryNorm &&
                    paletteModules.length === 0 &&
                    paletteRecords.length === 0 && (
                      <p className="px-3 py-5 text-center text-xs text-slate-400">
                        No modules or records match &ldquo;{paletteQuery}&rdquo;.
                      </p>
                    )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Enterprise Sidebar (Adapts to Dark & Light Themes) */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex h-[100dvh] shrink-0 flex-col border-r transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            dark
              ? "border-white/[0.07] bg-gradient-to-b from-[#071426] via-[#061122] to-[#050C1B] text-slate-200"
              : "border-slate-200 bg-white text-slate-800 shadow-[4px_0_24px_-16px_rgba(15,23,42,0.12)]",
            sidebarCollapsed ? "lg:w-[76px]" : "lg:w-64",
            "w-64",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div
            className={cn(
              "flex h-16 items-center border-b",
              dark ? "border-white/[0.08]" : "border-slate-200",
              sidebarCollapsed ? "justify-between px-4 lg:justify-center lg:px-2" : "justify-between px-5"
            )}
          >
            <Link
              href="/"
              className="flex items-center gap-2 overflow-hidden"
              title="Tillu Home"
            >
              {sidebarCollapsed ? (
                <span className="hidden h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#287BFF] to-[#7772FF] text-sm font-black text-white shadow-[0_6px_20px_-6px_rgba(40,123,255,0.8)] lg:flex">
                  T
                </span>
              ) : null}
              <span className={cn(sidebarCollapsed ? "lg:hidden" : "inline-flex")}>
                <TilluLogo tone={dark ? "dark" : "light"} />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className={cn(
                "rounded-lg p-1 transition lg:hidden",
                dark
                  ? "text-slate-400 hover:bg-white/10 hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav
            className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
            aria-label="Admin navigation"
          >
            {NAV_GROUPS.map((group) => {
              const items = visibleNav.filter((i) => i.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  <p
                    className={cn(
                      "mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em]",
                      dark ? "text-slate-400" : "text-slate-600",
                      sidebarCollapsed && "lg:hidden"
                    )}
                  >
                    {group}
                  </p>
                  <div className="space-y-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = activeNav === item.id;
                      const count = badgeCounts[item.id];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          title={sidebarCollapsed ? item.label : undefined}
                          onClick={() => navigateTo(item.id)}
                          className={cn(
                            "group relative flex w-full items-center rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
                            sidebarCollapsed ? "justify-between lg:justify-center lg:px-0" : "justify-between gap-2.5",
                            active
                              ? "text-white"
                              : dark
                                ? "text-slate-300/90 hover:bg-white/[0.05] hover:text-white"
                                : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                          )}
                        >
                          {active && (
                            <motion.div
                              layoutId="admin-active-nav"
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#287BFF] to-[#3456D1] shadow-[0_8px_24px_-8px_rgba(40,123,255,0.85)]"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-3">
                            <Icon
                              className={cn(
                                "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                                active
                                  ? "text-white"
                                  : dark
                                    ? "text-slate-400 group-hover:text-[#48D8FF]"
                                    : "text-slate-500 group-hover:text-[#287BFF]"
                              )}
                            />
                            <span className={cn("truncate", sidebarCollapsed && "lg:hidden")}>
                              {item.label}
                            </span>
                          </span>
                          {typeof count === "number" && count > 0 && (
                            <span
                              className={cn(
                                "relative z-10 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold",
                                sidebarCollapsed && "lg:hidden",
                                active
                                  ? "bg-white/20 text-white"
                                  : dark
                                    ? "bg-white/[0.07] text-slate-300"
                                    : "bg-slate-200/80 text-slate-700"
                              )}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Active User & Actions Footer */}
          <div className={cn("border-t p-3 text-xs", dark ? "border-white/[0.08]" : "border-slate-200")}>
            <div
              className={cn(
                "rounded-xl border p-3",
                dark
                  ? "border-white/[0.07] bg-white/[0.03]"
                  : "border-slate-200 bg-slate-50",
                sidebarCollapsed && "lg:p-2 lg:text-center"
              )}
            >
              <div className={cn("flex items-center gap-2.5", sidebarCollapsed && "lg:justify-center")}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#287BFF] to-[#7772FF] text-[11px] font-bold text-white">
                  {userInitials || "A"}
                </span>
                <div className={cn("min-w-0", sidebarCollapsed && "lg:hidden")}>
                  <p className={cn("truncate text-xs font-semibold", dark ? "text-white" : "text-slate-900")}>
                    {dashboard.user.name}
                  </p>
                  <p
                    className={cn(
                      "flex items-center gap-1 truncate text-[10px] font-medium",
                      dark ? "text-[#48D8FF]" : "text-blue-700"
                    )}
                  >
                    <ShieldCheck className="h-3 w-3 shrink-0" />
                    {ROLE_LABELS[dashboard.user.role]}
                  </p>
                </div>
              </div>
              <p
                className={cn(
                  "mt-2 border-t pt-2 font-mono text-[10px]",
                  dark
                    ? "border-white/[0.06] text-slate-400"
                    : "border-slate-200 text-slate-600",
                  sidebarCollapsed && "lg:hidden"
                )}
              >
                Store: {dashboard.integrations.storageMode === "local_atomic_json" ? "Atomic JSON" : "PG Ready"}
              </p>
            </div>
            <div className={cn("mt-2.5 grid gap-1.5", sidebarCollapsed ? "lg:grid-cols-1" : "grid-cols-2")}>
              <Link
                href="/workspace"
                title="Client Workspace"
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition",
                  dark
                    ? "border-[#48D8FF]/20 text-[#48D8FF] hover:bg-[#48D8FF]/10"
                    : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                )}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span className={cn(sidebarCollapsed && "lg:hidden")}>Portal</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition",
                  dark
                    ? "border-white/10 text-rose-300 hover:bg-rose-500/10"
                    : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                )}
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className={cn(sidebarCollapsed && "lg:hidden")}>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="relative z-10 flex min-w-0 flex-1 flex-col">
          {/* Enterprise Sticky Header */}
          <header
            className={cn(
              "sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 transition-colors sm:px-6",
              dark
                ? "border-white/[0.08] bg-[#071326]/85 backdrop-blur-xl"
                : "border-slate-200/90 bg-white/85 backdrop-blur-xl"
            )}
          >
            {/* Subtle top loading progress shimmer */}
            {loading && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent">
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ repeat: Infinity, duration: 1.05, ease: "linear" }}
                  className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#48D8FF] to-transparent"
                />
              </div>
            )}

            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className={cn(
                  "rounded-xl border p-2 transition lg:hidden",
                  dark ? "border-white/10 hover:bg-white/10" : "border-slate-200 hover:bg-slate-100"
                )}
              >
                <Menu className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={toggleSidebarCollapse}
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className={cn(
                  "hidden rounded-xl border p-2 transition lg:inline-flex",
                  dark ? "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white" : "border-slate-200 text-slate-600 hover:bg-slate-100"
                )}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm">
                  <span className={cn("hidden sm:inline", dark ? "text-slate-300" : "text-slate-700")}>Tillu Admin</span>
                  <ChevronRight className={cn("hidden h-3.5 w-3.5 sm:inline", dark ? "text-slate-500" : "text-slate-400")} />
                  <span className="flex items-center gap-1.5 truncate font-semibold">
                    <CurrentIcon className={cn("h-4 w-4 shrink-0", dark ? "text-[#48D8FF]" : "text-blue-600")} />
                    <span className="truncate">{currentTitle}</span>
                  </span>
                </div>
                <p className={cn("hidden truncate text-[10.5px] sm:block", dark ? "text-slate-400" : "text-slate-600")}>
                  {currentNavMeta.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Command Palette Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setPaletteQuery("");
                  setPaletteOpen(true);
                }}
                aria-label="Open search and command palette"
                className={cn(
                  "hidden items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs transition md:flex",
                  dark
                    ? "border-white/10 bg-[#050C1B]/70 text-slate-400 hover:border-[#48D8FF]/40 hover:text-slate-200"
                    : "border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-300 hover:text-slate-800"
                )}
              >
                <Search className="h-3.5 w-3.5 text-[#48D8FF]" />
                <span>Search &amp; jump...</span>
                <kbd
                  className={cn(
                    "ml-2 inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[10px]",
                    dark
                      ? "border-white/10 bg-white/[0.04] text-slate-400"
                      : "border-slate-200 bg-white text-slate-500"
                  )}
                >
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {/* Quick Create Dropdown */}
              {quickCreateActions.length > 0 && (
                <div className="relative hidden sm:block" ref={quickAddRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddOpen((o) => !o);
                      setNotifOpen(false);
                      setProfileOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#287BFF] to-[#3456D1] px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_-8px_rgba(40,123,255,0.9)] transition hover:brightness-110"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New</span>
                  </button>
                  <AnimatePresence>
                    {quickAddOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className={cn(
                          "absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border p-1.5 shadow-2xl",
                          dark
                            ? "border-white/10 bg-[#0B1730]"
                            : "border-slate-200 bg-white"
                        )}
                      >
                        <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Quick Create
                        </p>
                        {quickCreateActions.map((act) => {
                          const Icon = act.icon;
                          return (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => navigateTo(act.nav)}
                              className={cn(
                                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition",
                                dark ? "hover:bg-white/[0.06]" : "hover:bg-blue-50"
                              )}
                            >
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#287BFF]/15 text-[#48D8FF]">
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span>
                                <strong className="block font-semibold">{act.label}</strong>
                                <span className="text-[10.5px] text-slate-400">{act.hint}</span>
                              </span>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <button
                type="button"
                onClick={() => void loadDashboard(true)}
                aria-label="Refresh dashboard"
                title="Refresh dashboard"
                className={cn(
                  "rounded-xl border p-2 transition",
                  dark
                    ? "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100"
                )}
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin text-[#48D8FF]")} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle workspace theme"
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
                className={cn(
                  "rounded-xl border p-2 transition",
                  dark
                    ? "border-white/10 text-amber-300 hover:bg-white/10"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100"
                )}
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setProfileOpen(false);
                    setQuickAddOpen(false);
                  }}
                  aria-label="Notifications"
                  className={cn(
                    "relative rounded-xl border p-2 transition",
                    dark
                      ? "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"
                      : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Bell className="h-4 w-4" />
                  {dashboard.kpis.unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#287BFF] px-1 text-[10px] font-bold text-white shadow-[0_0_10px_rgba(40,123,255,0.8)]">
                      {dashboard.kpis.unreadNotifications}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        "absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border shadow-2xl",
                        dark
                          ? "border-white/10 bg-[#0B1730]"
                          : "border-slate-200 bg-white"
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center justify-between border-b px-4 py-3",
                          dark ? "border-white/10" : "border-slate-100"
                        )}
                      >
                        <span className="flex items-center gap-1.5 text-xs font-semibold">
                          Notifications
                          {dashboard.kpis.unreadNotifications > 0 && (
                            <span className="rounded-full bg-[#287BFF]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#48D8FF]">
                              {dashboard.kpis.unreadNotifications}
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={markAllRead}
                          className={cn("text-[11px] font-semibold hover:underline", dark ? "text-[#48D8FF]" : "text-blue-700")}
                        >
                          Mark all read
                        </button>
                      </div>
                      <div
                        className={cn(
                          "max-h-72 divide-y overflow-y-auto",
                          dark ? "divide-white/[0.06]" : "divide-slate-100"
                        )}
                      >
                        {dashboard.data.notifications.length === 0 ? (
                          <p className="p-6 text-center text-xs text-slate-400">
                            All caught up — no notifications yet.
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
                                dark ? "hover:bg-white/[0.05]" : "hover:bg-slate-50",
                                !n.read && (dark ? "bg-[#287BFF]/10" : "bg-blue-50/75")
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-semibold">{n.title}</p>
                                {!n.read && (
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#48D8FF]" />
                                )}
                              </div>
                              <p className={cn("mt-0.5", dark ? "text-slate-300" : "text-slate-700")}>
                                {n.detail}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((o) => !o);
                    setNotifOpen(false);
                    setQuickAddOpen(false);
                  }}
                  aria-label="Account menu"
                  className={cn(
                    "flex items-center gap-2 rounded-xl border py-1 pr-2 pl-1 transition",
                    dark
                      ? "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  )}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#287BFF] to-[#7772FF] text-[11px] font-bold text-white">
                    {userInitials || "A"}
                  </span>
                  <span className="hidden text-left leading-tight lg:block">
                    <span className="block max-w-[110px] truncate text-xs font-semibold">
                      {firstName}
                    </span>
                    <span className="block text-[10px] text-[#48D8FF]">
                      {ROLE_LABELS[dashboard.user.role]}
                    </span>
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 lg:block" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        "absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border p-1.5 shadow-2xl",
                        dark
                          ? "border-white/10 bg-[#0B1730]"
                          : "border-slate-200 bg-white"
                      )}
                    >
                      <div className={cn("mb-1 border-b px-3 py-2.5", dark ? "border-white/10" : "border-slate-100")}>
                        <p className="truncate text-xs font-semibold">{dashboard.user.name}</p>
                        <p className="truncate text-[11px] text-slate-400">{dashboard.user.email}</p>
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#287BFF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#48D8FF]">
                          <ShieldCheck className="h-3 w-3" />
                          {ROLE_LABELS[dashboard.user.role]}
                        </span>
                      </div>
                      {hasPermission(dashboard.user.role, "users:read") && (
                        <button
                          type="button"
                          onClick={() => navigateTo("settings")}
                          className={cn(
                            "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition",
                            dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                          )}
                        >
                          <Settings className="h-3.5 w-3.5 text-slate-400" />
                          System Settings &amp; Health
                        </button>
                      )}
                      <Link
                        href="/workspace"
                        className={cn(
                          "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs transition",
                          dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Globe className="h-3.5 w-3.5 text-[#48D8FF]" />
                          Client Workspace
                        </span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </Link>
                      <Link
                        href="/"
                        className={cn(
                          "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-xs transition",
                          dark ? "hover:bg-white/[0.06]" : "hover:bg-slate-100"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Sparkles className="h-3.5 w-3.5 text-[#FFC400]" />
                          Public Website
                        </span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </Link>
                      <div className={cn("mt-1 border-t pt-1", dark ? "border-white/10" : "border-slate-100")}>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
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
                    ? "border-white/10 bg-[#0B1730] text-white placeholder:text-slate-500"
                    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
                )}
              />
            </div>

            <motion.div
              key={activeNav}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
                {activeNav === "overview" && (
                  <div className="space-y-6">
                    {/* Executive Welcome Banner */}
                    <div
                      className={cn(
                        "relative overflow-hidden rounded-3xl border p-6 sm:p-7",
                        dark
                          ? "border-white/[0.08] bg-gradient-to-br from-[#0B1B3B] via-[#0A1630] to-[#170933]"
                          : "border-blue-100 bg-gradient-to-br from-[#071426] via-[#0D2148] to-[#1F0B45] text-white"
                      )}
                    >
                      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-12 h-64 w-64 rounded-full bg-[#287BFF]/25 blur-3xl" />
                      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#48D8FF]/15 blur-3xl" />
                      <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#48D8FF]/30 bg-[#48D8FF]/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#48D8FF]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {ROLE_LABELS[dashboard.user.role]}
                          </span>
                          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Welcome back, {firstName}
                          </h1>
                          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                            Live enterprise overview powered strictly by verified platform records, RBAC audit logs, and real integration states.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {hasPermission(dashboard.user.role, "organizations:read") && (
                            <button
                              type="button"
                              onClick={() => navigateTo("organizations")}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#287BFF] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_24px_-8px_rgba(40,123,255,0.9)] transition hover:bg-[#3a88ff]"
                            >
                              <Building2 className="h-3.5 w-3.5" />
                              Organizations
                            </button>
                          )}
                          {hasPermission(dashboard.user.role, "events:read") && (
                            <button
                              type="button"
                              onClick={() => navigateTo("events")}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]"
                            >
                              <CalendarDays className="h-3.5 w-3.5 text-[#48D8FF]" />
                              Events
                            </button>
                          )}
                          {hasPermission(dashboard.user.role, "enquiries:read") && (
                            <button
                              type="button"
                              onClick={() => navigateTo("enquiries")}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]"
                            >
                              <MessageSquare className="h-3.5 w-3.5 text-[#FFC400]" />
                              CRM Leads
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Interactive KPI Grid */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        {
                          label: "Organizations",
                          value: dashboard.kpis.totalOrganizations,
                          sub: `${dashboard.kpis.activeOrganizations} active`,
                          icon: Building2,
                          accent: "from-[#287BFF]/25 to-[#48D8FF]/10 text-[#48D8FF]",
                          nav: "organizations" as NavId,
                        },
                        {
                          label: "Events",
                          value: dashboard.kpis.totalEvents,
                          sub: `${dashboard.kpis.publishedEvents} published · ${dashboard.kpis.upcomingEvents} upcoming`,
                          icon: CalendarDays,
                          accent: "from-[#7772FF]/25 to-[#287BFF]/10 text-[#a5b4fc]",
                          nav: "events" as NavId,
                        },
                        {
                          label: "Demo Requests",
                          value: dashboard.kpis.totalDemoRequests,
                          sub: `${dashboard.kpis.totalContacts} contact enquiries`,
                          icon: MessageSquare,
                          accent: "from-[#FFC400]/25 to-amber-500/10 text-[#FFC400]",
                          nav: "enquiries" as NavId,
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
                          icon: CreditCard,
                          accent: "from-emerald-500/25 to-teal-500/10 text-emerald-400",
                          nav: "subscriptions" as NavId,
                        },
                      ].map((kpi, idx) => {
                        const KIcon = kpi.icon;
                        const canOpen = visibleNav.some((n) => n.id === kpi.nav);
                        return (
                          <motion.button
                            key={kpi.label}
                            type="button"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            whileHover={canOpen ? { y: -3 } : undefined}
                            onClick={() => canOpen && navigateTo(kpi.nav)}
                            className={cn(
                              "group relative overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-200",
                              cardBg,
                              canOpen &&
                                (dark
                                  ? "cursor-pointer hover:border-[#48D8FF]/35"
                                  : "cursor-pointer hover:border-blue-300 hover:shadow-md")
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className={cn("text-[11px] font-semibold uppercase tracking-[0.12em]", dark ? "text-slate-400" : "text-slate-600")}>
                                {kpi.label}
                              </p>
                              <span
                                className={cn(
                                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br",
                                  kpi.accent
                                )}
                              >
                                <KIcon className="h-4 w-4" />
                              </span>
                            </div>
                            <p className={cn("mt-3 font-mono text-3xl font-bold tracking-tight", dark ? "text-white" : "text-slate-900")}>
                              {kpi.value}
                            </p>
                            <div className={cn("mt-2 flex items-center justify-between gap-2 text-xs", dark ? "text-slate-400" : "text-slate-600")}>
                              <span className="truncate">{kpi.sub}</span>
                              {canOpen && (
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#48D8FF] group-hover:opacity-100" />
                              )}
                            </div>
                          </motion.button>
                        );
                      })}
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
                        <div className="mb-4 flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold">Recent Demo Requests</h3>
                          {hasPermission(dashboard.user.role, "enquiries:read") && (
                            <button
                              type="button"
                              onClick={() => navigateTo("enquiries")}
                              className={cn("text-[11px] font-semibold hover:underline", dark ? "text-[#48D8FF]" : "text-blue-700")}
                            >
                              View all →
                            </button>
                          )}
                        </div>
                        {dashboard.data.demoRequests.length === 0 ? (
                          <p className={cn("rounded-xl border border-dashed py-8 text-center text-xs", dark ? "border-white/10 text-slate-400" : "border-slate-300 text-slate-600")}>
                            No demo requests yet.
                          </p>
                        ) : (
                          <ul
                            className={cn(
                              "divide-y text-xs",
                              dark ? "divide-white/[0.06]" : "divide-slate-100"
                            )}
                          >
                            {dashboard.data.demoRequests.slice(0, 5).map((d) => (
                              <li key={d.id}>
                                <button
                                  type="button"
                                  onClick={() => navigateTo("enquiries", d.fullName)}
                                  className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition",
                                    dark ? "hover:bg-white/[0.04]" : "hover:bg-slate-50"
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className="truncate font-semibold">{d.fullName}</p>
                                    <p className={cn("truncate", dark ? "text-slate-300" : "text-slate-700")}>
                                      {d.company} · {d.eventType}
                                    </p>
                                  </div>
                                  <span className={cn("shrink-0 font-mono text-[11px]", dark ? "text-slate-400" : "text-slate-600")}>
                                    {new Date(d.createdAt).toLocaleDateString("en-GB")}
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className={cn("rounded-2xl border p-5", cardBg)}>
                        <div className="mb-4 flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold">Recent Admin Activity</h3>
                          {hasPermission(dashboard.user.role, "audit:read") && (
                            <button
                              type="button"
                              onClick={() => navigateTo("audit")}
                              className={cn("text-[11px] font-semibold hover:underline", dark ? "text-[#48D8FF]" : "text-blue-700")}
                            >
                              Full trail →
                            </button>
                          )}
                        </div>
                        {dashboard.data.auditLogs.length === 0 ? (
                          <p className={cn("rounded-xl border border-dashed py-8 text-center text-xs", dark ? "border-white/10 text-slate-400" : "border-slate-300 text-slate-600")}>
                            No audit activity yet.
                          </p>
                        ) : (
                          <ul
                            className={cn(
                              "divide-y text-xs",
                              dark ? "divide-white/[0.06]" : "divide-slate-100"
                            )}
                          >
                            {dashboard.data.auditLogs.slice(0, 5).map((log) => (
                              <li key={log.id}>
                                <button
                                  type="button"
                                  onClick={() => navigateTo("audit", log.action)}
                                  className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left transition",
                                    dark ? "hover:bg-white/[0.04]" : "hover:bg-slate-50"
                                  )}
                                >
                                  <div className="min-w-0">
                                    <p className={cn("truncate font-mono font-semibold", dark ? "text-[#48D8FF]" : "text-blue-700")}>
                                      {log.action}
                                    </p>
                                    <p className={cn("truncate", dark ? "text-slate-300" : "text-slate-700")}>
                                      {log.actorEmail}
                                    </p>
                                  </div>
                                  <span className={cn("shrink-0 font-mono text-[11px]", dark ? "text-slate-400" : "text-slate-600")}>
                                    {new Date(log.createdAt).toLocaleTimeString("en-GB")}
                                  </span>
                                </button>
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

          {activeNav === "settings" && (
            <AdminSettingsHub
              dashboard={dashboard}
              dark={dark}
              cardBg={cardBg}
              healthProbe={healthProbe}
              probingHealth={probingHealth}
              onRunHealthProbe={runHealthProbe}
              onNavigate={navigateTo}
            />
          )}
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
