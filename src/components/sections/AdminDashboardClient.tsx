"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";

interface SubmissionPayload {
  contacts: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    source: string;
    emailStatus: string;
    createdAt: string;
  }[];
  demoRequests: {
    id: string;
    fullName: string;
    businessEmail: string;
    company: string;
    eventType: string;
    expectedAttendees: string;
    targetTimeline: string;
    preferredContact: string;
    createdAt: string;
  }[];
  newsletter: {
    id: string;
    email: string;
    source: string;
    createdAt: string;
  }[];
}

export function AdminDashboardClient({
  tokenConfigured,
}: {
  tokenConfigured: boolean;
}) {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(tokenConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [data, setData] = useState<SubmissionPayload | null>(null);
  const [activeTab, setActiveTab] = useState<"demos" | "contacts" | "newsletter">(
    "demos"
  );

  const loadData = useCallback(async () => {
    if (!tokenConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/submissions", { cache: "no-store" });
      if (res.status === 401 || res.status === 503) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      if (!res.ok) return;
      const json = (await res.json()) as {
        ok?: boolean;
        data?: SubmissionPayload;
      };
      if (json.ok && json.data) {
        setAuthenticated(true);
        setData(json.data);
      }
    } finally {
      setLoading(false);
    }
  }, [tokenConfigured]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setAuthError(json.message || "Authentication failed.");
        return;
      }
      setToken("");
      await loadData();
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
  };

  if (!tokenConfigured) {
    return (
      <div className="glass-panel mx-auto max-w-2xl rounded-3xl border-amber-300/30 p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-amber-400/10 text-amber-200">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#F7FAFF]">
              Admin Access Not Configured
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A9B8CC]">
              For security, the submissions console is disabled until{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#48D8FF]">
                ADMIN_API_TOKEN
              </code>{" "}
              is defined in your server environment (<code>.env.local</code>).
              Public users cannot access enquiries or demo requests.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !authenticated) {
    return (
      <div className="flex justify-center py-20 text-[#48D8FF]">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  if (!authenticated || !data) {
    return (
      <form
        onSubmit={handleLogin}
        className="glass-panel mx-auto max-w-md rounded-3xl p-8"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#48D8FF]/30 bg-[#287BFF]/20 text-[#48D8FF]">
          <Lock className="h-5 w-5" />
        </div>
        <h2 className="mt-5 text-2xl font-semibold text-[#F7FAFF]">
          Operator Sign In
        </h2>
        <p className="mt-2 text-sm text-[#A9B8CC]">
          Enter your configured <code>ADMIN_API_TOKEN</code> to view real stored
          enquiries, demo requests and newsletter subscriptions.
        </p>

        <div className="mt-6">
          <label
            htmlFor="admin-token"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-[#A9B8CC]"
          >
            Admin Access Token
          </label>
          <input
            id="admin-token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            placeholder="Paste ADMIN_API_TOKEN"
            className="w-full rounded-xl border border-white/15 bg-[#071426] px-4 py-3 text-sm text-white focus:border-[#48D8FF] focus:outline-none"
          />
        </div>

        {authError && (
          <p className="mt-3 text-xs text-rose-300" role="alert">
            {authError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary-glow mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Sign In Securely
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-xs text-emerald-200">
          <ShieldCheck className="h-4 w-4" />
          Authenticated Session Active
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadData}
            className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-ghost-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Real stored stats */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A9B8CC]">
            Demo Requests
          </p>
          <p className="mt-2 font-mono text-4xl font-semibold text-[#F7FAFF]">
            {data.demoRequests.length}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A9B8CC]">
            Contact Enquiries
          </p>
          <p className="mt-2 font-mono text-4xl font-semibold text-[#48D8FF]">
            {data.contacts.length}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A9B8CC]">
            Newsletter Subscribers
          </p>
          <p className="mt-2 font-mono text-4xl font-semibold text-[#7772FF]">
            {data.newsletter.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "demos", label: "Demo Requests", icon: Users },
            { id: "contacts", label: "Contact Enquiries", icon: Mail },
            { id: "newsletter", label: "Newsletter List", icon: Mail },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "border-[#48D8FF]/60 bg-[#287BFF]/30 text-white"
                : "border-white/10 bg-white/[0.03] text-[#A9B8CC] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Data table */}
      <div className="glass-panel overflow-x-auto rounded-3xl">
        {activeTab === "demos" && (
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.12em] text-[#A9B8CC]">
                <th className="p-4">Ref</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Company</th>
                <th className="p-4">Format</th>
                <th className="p-4">Scale</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {data.demoRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#A9B8CC]">
                    No demo requests recorded yet.
                  </td>
                </tr>
              ) : (
                data.demoRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="p-4 font-mono text-xs text-[#48D8FF]">{r.id}</td>
                    <td className="p-4">
                      <p className="font-medium text-white">{r.fullName}</p>
                      <p className="text-xs text-[#A9B8CC]">{r.businessEmail}</p>
                    </td>
                    <td className="p-4 text-slate-200">{r.company}</td>
                    <td className="p-4 text-slate-200">{r.eventType}</td>
                    <td className="p-4 text-slate-200">{r.expectedAttendees}</td>
                    <td className="p-4 font-mono text-xs text-[#A9B8CC]">
                      {new Date(r.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === "contacts" && (
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.12em] text-[#A9B8CC]">
                <th className="p-4">Ref</th>
                <th className="p-4">Sender</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Message</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {data.contacts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#A9B8CC]">
                    No contact enquiries recorded yet.
                  </td>
                </tr>
              ) : (
                data.contacts.map((c) => (
                  <tr key={c.id}>
                    <td className="p-4 font-mono text-xs text-[#48D8FF]">{c.id}</td>
                    <td className="p-4">
                      <p className="font-medium text-white">{c.name}</p>
                      <p className="text-xs text-[#A9B8CC]">{c.email}</p>
                    </td>
                    <td className="p-4 text-slate-200">{c.subject}</td>
                    <td className="max-w-xs truncate p-4 text-xs text-[#A9B8CC]">
                      {c.message}
                    </td>
                    <td className="p-4 font-mono text-xs text-[#A9B8CC]">
                      {new Date(c.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === "newsletter" && (
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.12em] text-[#A9B8CC]">
                <th className="p-4">Ref</th>
                <th className="p-4">Email</th>
                <th className="p-4">Source</th>
                <th className="p-4">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {data.newsletter.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#A9B8CC]">
                    No newsletter subscribers recorded yet.
                  </td>
                </tr>
              ) : (
                data.newsletter.map((n) => (
                  <tr key={n.id}>
                    <td className="p-4 font-mono text-xs text-[#48D8FF]">{n.id}</td>
                    <td className="p-4 text-white">{n.email}</td>
                    <td className="p-4 text-[#A9B8CC]">{n.source}</td>
                    <td className="p-4 font-mono text-xs text-[#A9B8CC]">
                      {new Date(n.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
