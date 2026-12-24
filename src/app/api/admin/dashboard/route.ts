import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/admin-auth";
import { readSaasStore } from "@/lib/admin-store";
import { canAccessOrganization, hasPermission } from "@/lib/rbac";
import { readAllSubmissions } from "@/lib/storage";

export async function GET(request: Request) {
  const auth = await authenticateAdminRequest(request, "overview:read");
  if (!auth.ok) return auth.response;

  const { user } = auth;
  const [saas, submissions] = await Promise.all([
    readSaasStore(),
    readAllSubmissions(),
  ]);

  const organizations = saas.organizations.filter((o) =>
    canAccessOrganization(user, o.id)
  );
  const orgIds = new Set(organizations.map((o) => o.id));
  const customers = saas.customers.filter((c) =>
    canAccessOrganization(user, c.organizationId)
  );
  const events = saas.events.filter((e) =>
    canAccessOrganization(user, e.organizationId)
  );
  const eventIds = new Set(events.map((e) => e.id));
  const subscriptions = saas.subscriptions.filter((s) =>
    canAccessOrganization(user, s.organizationId)
  );
  const subIds = new Set(subscriptions.map((s) => s.id));
  const invoices = saas.invoices.filter((i) =>
    canAccessOrganization(user, i.organizationId)
  );
  const invIds = new Set(invoices.map((i) => i.id));
  const isTenantScoped = user.organizationId !== null && user.role !== "super_admin";

  // Tenant-isolated payments & revenue calculation
  const payments = isTenantScoped
    ? saas.payments.filter(
        (p) =>
          (p.subscriptionId && subIds.has(p.subscriptionId)) ||
          (p.invoiceId && invIds.has(p.invoiceId))
      )
    : saas.payments;
  const succeededPayments = payments.filter((p) => p.status === "succeeded");
  const totalRevenueGbp =
    succeededPayments.length > 0
      ? succeededPayments.reduce((sum, p) => sum + p.amountGbp, 0)
      : null;

  const now = Date.now();
  const upcomingEvents = events.filter(
    (e) =>
      e.status !== "archived" && new Date(e.startDate).getTime() >= now
  ).length;

  const canReadEnquiries = hasPermission(user.role, "enquiries:read") && !isTenantScoped;
  const canReadUsers = hasPermission(user.role, "users:read");
  const canReadAudit = hasPermission(user.role, "audit:read") && !isTenantScoped;

  // Tenant-isolated notes & notifications
  const notes = isTenantScoped
    ? saas.notes.filter((n) => {
        if (n.entityType === "organization") return orgIds.has(n.entityId);
        if (n.entityType === "event") return eventIds.has(n.entityId);
        if (n.entityType === "subscription") return subIds.has(n.entityId);
        return false;
      })
    : saas.notes.filter(
        (n) =>
          canReadEnquiries ||
          (n.entityType !== "contact" && n.entityType !== "demo")
      );

  const notifications = isTenantScoped
    ? saas.notifications.filter((n) => {
        if (n.entityType === "subscription" && n.entityId) return subIds.has(n.entityId);
        if (n.entityType === "event" && n.entityId) return eventIds.has(n.entityId);
        if (n.entityType === "organization" && n.entityId) return orgIds.has(n.entityId);
        return false;
      })
    : saas.notifications;

  // Compute safe public-free user list (never expose passwordHash!)
  const staffDirectory = canReadUsers
    ? saas.adminUsers
        .filter((u) => !isTenantScoped || u.organizationId === user.organizationId)
        .map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: u.active,
          organizationId: u.organizationId,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
        }))
    : [];

  return NextResponse.json({
    ok: true,
    user,
    integrations: {
      storageMode: process.env.DATABASE_URL
        ? "postgresql_env_configured_json_active"
        : "local_atomic_json",
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      crmWebhookConfigured: Boolean(process.env.CRM_WEBHOOK_URL),
      paymentGatewayConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      stripeMode: process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_")
        ? "live"
        : process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")
          ? "test"
          : "not_configured",
      stripeWebhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
      recaptchaConfigured: Boolean(
        process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY &&
          process.env.RECAPTCHA_SECRET_KEY
      ),
      turnstileConfigured: Boolean(process.env.TURNSTILE_SECRET_KEY),
      eventHostingConnected: false,
    },
    kpis: {
      totalOrganizations: organizations.length,
      activeOrganizations: organizations.filter((o) => o.status === "active")
        .length,
      totalCustomers: customers.length,
      activeCustomers: customers.filter((c) => c.active).length,
      totalEvents: events.length,
      publishedEvents: events.filter((e) => e.status === "published").length,
      upcomingEvents,
      totalDemoRequests: canReadEnquiries ? submissions.demoRequests.length : 0,
      totalContacts: canReadEnquiries ? submissions.contacts.length : 0,
      totalNewsletter: canReadEnquiries ? submissions.newsletter.length : 0,
      activeSubscriptions: subscriptions.filter((s) => s.status === "active")
        .length,
      totalSubscriptions: subscriptions.length,
      // Honest null when no real payment gateway transactions exist
      totalRevenueGbp,
      succeededPaymentsCount: succeededPayments.length,
      unreadNotifications: notifications.filter((n) => !n.read).length,
    },
    data: {
      organizations,
      customers,
      events,
      subscriptions,
      invoices,
      payments,
      contacts: canReadEnquiries ? submissions.contacts : [],
      demoRequests: canReadEnquiries ? submissions.demoRequests : [],
      newsletter: canReadEnquiries ? submissions.newsletter : [],
      leadMeta: canReadEnquiries ? saas.leadMeta : [],
      notes,
      notifications: notifications.slice(0, 60),
      auditLogs: canReadAudit ? saas.auditLogs.slice(0, 120) : [],
      staffUsers: staffDirectory,
    },
  });
}
