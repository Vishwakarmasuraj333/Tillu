import type {
  AdminNotificationRecord,
  AdminRole,
  AdminSessionUser,
  AuditLogRecord,
  CustomerRecord,
  EventRecord,
  InternalNoteRecord,
  InvoiceRecord,
  LeadMetaRecord,
  OrganizationRecord,
  PaymentRecord,
  SubscriptionRecord,
} from "@/types/admin";

export interface ContactRow {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  source: string;
  crmStatus?: string;
  emailStatus: string;
  createdAt: string;
}

export interface DemoRow {
  id: string;
  fullName: string;
  businessEmail: string;
  company: string;
  role: string;
  phone: string;
  eventType: string;
  expectedAttendees: string;
  targetTimeline: string;
  preferredContact: string;
  goals: string;
  crmStatus?: string;
  emailStatus: string;
  createdAt: string;
}

export interface NewsletterRow {
  id: string;
  email: string;
  source: string;
  createdAt: string;
}

export interface StaffDirectoryRow {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  organizationId: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface DashboardResponse {
  ok: boolean;
  user: AdminSessionUser;
  integrations: {
    storageMode: string;
    emailConfigured: boolean;
    crmWebhookConfigured: boolean;
    paymentGatewayConfigured: boolean;
    stripeMode?: string;
    stripeWebhookConfigured?: boolean;
    recaptchaConfigured?: boolean;
    turnstileConfigured?: boolean;
    eventHostingConnected: boolean;
  };
  kpis: {
    totalOrganizations: number;
    activeOrganizations: number;
    totalCustomers: number;
    activeCustomers: number;
    totalEvents: number;
    publishedEvents: number;
    upcomingEvents: number;
    totalDemoRequests: number;
    totalContacts: number;
    totalNewsletter: number;
    activeSubscriptions: number;
    totalSubscriptions: number;
    totalRevenueGbp: number | null;
    succeededPaymentsCount: number;
    unreadNotifications: number;
  };
  data: {
    organizations: OrganizationRecord[];
    customers: CustomerRecord[];
    events: EventRecord[];
    subscriptions: SubscriptionRecord[];
    invoices: InvoiceRecord[];
    payments: PaymentRecord[];
    contacts: ContactRow[];
    demoRequests: DemoRow[];
    newsletter: NewsletterRow[];
    leadMeta: LeadMetaRecord[];
    notes: InternalNoteRecord[];
    notifications: AdminNotificationRecord[];
    auditLogs: AuditLogRecord[];
    staffUsers: StaffDirectoryRow[];
  };
}
