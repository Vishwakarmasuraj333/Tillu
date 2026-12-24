"use client";

import {
  Activity,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CreditCard,
  Download,
  HeartPulse,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ROLE_LABELS, hasPermission } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import type { DashboardResponse } from "./AdminTypes";

export interface HealthProbeResult {
  status: string;
  latencyMs: number;
  requestId: string;
  cacheBackend: string;
  checks: Record<string, string>;
  integrations: { id: string; state: string; circuitOpen: boolean }[];
}

type TargetNav =
  | "overview"
  | "organizations"
  | "events"
  | "subscriptions"
  | "enquiries"
  | "analytics"
  | "users"
  | "audit"
  | "settings";

export function AdminSettingsHub({
  dashboard,
  dark,
  cardBg,
  healthProbe,
  probingHealth,
  onRunHealthProbe,
  onNavigate,
}: {
  dashboard: DashboardResponse;
  dark: boolean;
  cardBg: string;
  healthProbe: HealthProbeResult | null;
  probingHealth: boolean;
  onRunHealthProbe: () => Promise<void>;
  onNavigate: (nav: TargetNav) => void;
}) {
  const mutedText = dark ? "text-slate-400" : "text-slate-600";
  const subtleText = dark ? "text-slate-400" : "text-slate-500";

  const quickManageCards = [
    {
      title: "Organizations & Customers",
      desc: "Create tenant organizations, link customer contacts, toggle status, or delete.",
      icon: Building2,
      count: dashboard.kpis.totalOrganizations,
      nav: "organizations" as TargetNav,
      perm: "organizations:read" as const,
      accent: dark
        ? "from-[#287BFF]/25 to-[#48D8FF]/10 text-[#48D8FF]"
        : "from-blue-100 to-cyan-50 text-blue-700",
    },
    {
      title: "Events Lifecycle",
      desc: "Create virtual, hybrid, webinar, trade show & job fair events and publish status.",
      icon: CalendarDays,
      count: dashboard.kpis.totalEvents,
      nav: "events" as TargetNav,
      perm: "events:read" as const,
      accent: dark
        ? "from-[#7772FF]/25 to-[#287BFF]/10 text-[#a5b4fc]"
        : "from-violet-100 to-blue-50 text-violet-700",
    },
    {
      title: "Subscriptions & Plans",
      desc: "Record Hosted (£99/£199/£299) & Self-Managed V1.0 (£10k/£20k/£30k) plans.",
      icon: CreditCard,
      count: dashboard.kpis.totalSubscriptions,
      nav: "subscriptions" as TargetNav,
      perm: "subscriptions:read" as const,
      accent: dark
        ? "from-emerald-500/25 to-teal-500/10 text-emerald-400"
        : "from-emerald-100 to-teal-50 text-emerald-700",
    },
    {
      title: "Enquiries & CRM",
      desc: "Update lead status, attach internal notes, filter records, and export CSV.",
      icon: MessageSquare,
      count: dashboard.kpis.totalDemoRequests + dashboard.kpis.totalContacts,
      nav: "enquiries" as TargetNav,
      perm: "enquiries:read" as const,
      accent: dark
        ? "from-[#FFC400]/25 to-amber-500/10 text-[#FFC400]"
        : "from-amber-100 to-yellow-50 text-amber-700",
    },
    {
      title: "Team & RBAC Roles",
      desc: "Create individual staff accounts across all 5 roles & control activation.",
      icon: Users,
      count: dashboard.data.staffUsers.length,
      nav: "users" as TargetNav,
      perm: "users:read" as const,
      accent: dark
        ? "from-cyan-500/25 to-sky-500/10 text-cyan-300"
        : "from-cyan-100 to-sky-50 text-cyan-700",
    },
    {
      title: "Audit Logs",
      desc: "Inspect every authentication, CRUD, and permission-checked admin action.",
      icon: Activity,
      count: dashboard.data.auditLogs.length,
      nav: "audit" as TargetNav,
      perm: "audit:read" as const,
      accent: dark
        ? "from-rose-500/25 to-pink-500/10 text-rose-300"
        : "from-rose-100 to-pink-50 text-rose-700",
    },
  ].filter((c) => hasPermission(dashboard.user.role, c.perm));

  const integrations = [
    {
      label: "Storage Backend",
      ok: dashboard.integrations.storageMode.includes("postgresql"),
      status:
        dashboard.integrations.storageMode === "postgresql_env_configured_json_active"
          ? "DATABASE_URL Set (JSON Active)"
          : "Atomic JSON Storage",
      env: "DATABASE_URL",
    },
    {
      label: "Stripe Checkout",
      ok: dashboard.integrations.paymentGatewayConfigured,
      status: dashboard.integrations.paymentGatewayConfigured
        ? `Configured (${dashboard.integrations.stripeMode || "active"})`
        : "Not Configured",
      env: "STRIPE_SECRET_KEY",
    },
    {
      label: "Stripe Webhooks",
      ok: Boolean(dashboard.integrations.stripeWebhookConfigured),
      status: dashboard.integrations.stripeWebhookConfigured
        ? "Signature Verification Ready"
        : "Not Configured",
      env: "STRIPE_WEBHOOK_SECRET",
    },
    {
      label: "Transactional Email",
      ok: dashboard.integrations.emailConfigured,
      status: dashboard.integrations.emailConfigured
        ? "Resend Connected"
        : "Not Configured",
      env: "RESEND_API_KEY",
    },
    {
      label: "Google reCAPTCHA v2",
      ok: Boolean(dashboard.integrations.recaptchaConfigured),
      status: dashboard.integrations.recaptchaConfigured
        ? "Active on Footer & Forms"
        : "Not Configured",
      env: "NEXT_PUBLIC_RECAPTCHA_SITE_KEY / RECAPTCHA_SECRET_KEY",
    },
    {
      label: "Cloudflare Turnstile",
      ok: Boolean(dashboard.integrations.turnstileConfigured),
      status: dashboard.integrations.turnstileConfigured
        ? "Active"
        : "Not Configured",
      env: "TURNSTILE_SECRET_KEY",
    },
    {
      label: "CRM Webhook",
      ok: dashboard.integrations.crmWebhookConfigured,
      status: dashboard.integrations.crmWebhookConfigured
        ? "Configured"
        : "Not Configured",
      env: "CRM_WEBHOOK_URL",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Super Admin Control Center */}
      <div className={cn("rounded-2xl border p-6", cardBg)}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold">
              <ShieldCheck className={cn("h-4 w-4", dark ? "text-[#48D8FF]" : "text-blue-600")} />
              Super Admin Control Center
            </h3>
            <p className={cn("mt-1 text-xs", mutedText)}>
              Signed in as <strong>{dashboard.user.name}</strong> ({dashboard.user.email}) ·{" "}
              <span className={cn("font-semibold", dark ? "text-[#48D8FF]" : "text-blue-700")}>
                {ROLE_LABELS[dashboard.user.role]}
              </span>
              . Manage every platform module directly from here.
            </p>
          </div>
          {hasPermission(dashboard.user.role, "enquiries:read") && (
            <a
              href="/api/admin/enquiries/export"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
                dark
                  ? "border-white/10 bg-white/[0.04] text-slate-200 hover:border-[#48D8FF]/40 hover:text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              )}
            >
              <Download className={cn("h-3.5 w-3.5", dark ? "text-[#48D8FF]" : "text-blue-600")} />
              Export Leads CSV
            </a>
          )}
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {quickManageCards.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onNavigate(item.nav)}
                className={cn(
                  "group flex flex-col items-start rounded-xl border p-4 text-left transition-all duration-200",
                  dark
                    ? "border-white/[0.08] bg-[#071426]/80 hover:-translate-y-0.5 hover:border-[#48D8FF]/35"
                    : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-sm"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br",
                      item.accent
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold",
                      dark
                        ? "bg-white/[0.06] text-slate-200"
                        : "bg-slate-200 text-slate-800"
                    )}
                  >
                    {item.count}
                  </span>
                </div>
                <p className="mt-3 flex w-full items-center justify-between text-xs font-semibold">
                  <span>{item.title}</span>
                  <ArrowUpRight
                    className={cn(
                      "h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                      dark
                        ? "text-slate-400 group-hover:text-[#48D8FF]"
                        : "text-slate-500 group-hover:text-blue-600"
                    )}
                  />
                </p>
                <p className={cn("mt-1 text-[11px] leading-relaxed", mutedText)}>
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* System & Integration Status */}
      <div className={cn("rounded-2xl border p-6", cardBg)}>
        <h3 className="text-base font-semibold">
          System &amp; Integration Status
        </h3>
        <p className={cn("mt-1 text-xs", mutedText)}>
          Server-side configuration flags. Secret keys are never exposed to the browser.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((item) => (
            <div
              key={item.label}
              className={cn(
                "rounded-xl border p-4",
                dark
                  ? "border-white/[0.08] bg-[#071426]"
                  : "border-slate-200 bg-slate-50"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold">{item.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    item.ok
                      ? dark
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-emerald-100 text-emerald-800"
                      : dark
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-amber-100 text-amber-800"
                  )}
                >
                  {item.ok ? "Active" : "Not Set"}
                </span>
              </div>
              <p className={cn("mt-2 text-xs font-medium", dark ? "text-slate-300" : "text-slate-700")}>
                {item.status}
              </p>
              <p className={cn("mt-1 break-all font-mono text-[10px]", subtleText)}>
                {item.env}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Live Readiness & Health Probe */}
      <div className={cn("rounded-2xl border p-6", cardBg)}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">System Readiness Check</h3>
            <p className={cn("mt-1 text-xs leading-relaxed", mutedText)}>
              Verifies storage availability, auth secrets, cache backend, and integration circuit states via <code>GET /api/health/ready</code>.
            </p>
          </div>
          <button
            type="button"
            disabled={probingHealth}
            onClick={() => void onRunHealthProbe()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#287BFF] to-[#3456D1] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_-8px_rgba(40,123,255,0.85)] transition hover:brightness-110 disabled:opacity-60"
          >
            {probingHealth ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <HeartPulse className="h-3.5 w-3.5" />
            )}
            {probingHealth ? "Checking..." : "Run Health Check"}
          </button>
        </div>

        {healthProbe && (
          <div
            className={cn(
              "mt-5 rounded-xl border p-4 text-xs",
              dark
                ? "border-white/10 bg-[#071426]"
                : "border-slate-200 bg-slate-50"
            )}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-semibold uppercase",
                  healthProbe.status === "ready"
                    ? dark
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-emerald-100 text-emerald-800"
                    : dark
                      ? "bg-rose-500/15 text-rose-400"
                      : "bg-rose-100 text-rose-800"
                )}
              >
                {healthProbe.status}
              </span>
              <span className={cn("font-mono", mutedText)}>
                Latency:{" "}
                <strong className={dark ? "text-white" : "text-slate-900"}>
                  {healthProbe.latencyMs}ms
                </strong>
              </span>
              <span className={cn("font-mono", mutedText)}>
                Cache:{" "}
                <strong className={dark ? "text-[#48D8FF]" : "text-blue-700"}>
                  {healthProbe.cacheBackend}
                </strong>
              </span>
              <span className={cn("truncate font-mono text-[10.5px]", subtleText)}>
                ID: {healthProbe.requestId}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {healthProbe.integrations.map((intg) => (
                <span
                  key={intg.id}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-mono text-[10.5px]",
                    intg.state === "connected"
                      ? dark
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                        : "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : intg.state === "failed" || intg.state === "degraded"
                        ? dark
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                          : "border-rose-200 bg-rose-50 text-rose-800"
                        : dark
                          ? "border-white/10 bg-white/[0.03] text-slate-300"
                          : "border-slate-200 bg-white text-slate-700"
                  )}
                >
                  {intg.id}: {intg.state}
                  {intg.circuitOpen ? " (circuit open)" : ""}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
