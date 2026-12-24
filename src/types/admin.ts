export type AdminRole =
  | "super_admin"
  | "admin"
  | "sales_manager"
  | "event_manager"
  | "support_staff";

export type Permission =
  | "overview:read"
  | "organizations:read"
  | "organizations:write"
  | "customers:read"
  | "customers:write"
  | "events:read"
  | "events:write"
  | "subscriptions:read"
  | "subscriptions:write"
  | "enquiries:read"
  | "enquiries:write"
  | "enquiries:export"
  | "analytics:read"
  | "notifications:read"
  | "audit:read"
  | "users:read"
  | "users:write";

export type LeadStatus =
  | "new"
  | "in_progress"
  | "contacted"
  | "qualified"
  | "closed";

export type OrgStatus = "active" | "trial" | "suspended";

export type EventStatus = "draft" | "published" | "unpublished" | "archived";

export type EventFormat =
  | "virtual"
  | "hybrid"
  | "in_person"
  | "webinar"
  | "trade_show"
  | "job_fair";

export type DeploymentMode = "hosted_by_tillu" | "self_managed";

export type SubscriptionPlan =
  | "standard"
  | "essential"
  | "enterprise"
  | "custom";

export type SubscriptionStatus =
  | "pending"
  | "active"
  | "past_due"
  | "paused"
  | "cancelled"
  | "expired";

export interface AdminSessionUser {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  organizationId: string | null;
}

export type WorkspaceRole = "owner" | "admin" | "member";

export interface WorkspaceSessionUser {
  userId: string;
  email: string;
  name: string;
  organizationId: string;
  role: WorkspaceRole;
}

export interface OrganizationMembershipRecord {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: WorkspaceRole;
  createdAt: string;
}

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  active: boolean;
  organizationId: string | null;
  lastLoginAt: string | null;
  passwordChangedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PasswordResetTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  slug: string;
  industry: string;
  country: string;
  status: OrgStatus;
  primaryEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRecord {
  id: string;
  organizationId: string;
  fullName: string;
  email: string;
  phone: string;
  jobTitle: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventRecord {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  eventType: EventFormat;
  status: EventStatus;
  startDate: string;
  endDate: string;
  expectedAttendees: number;
  registrationInfo: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionRecord {
  id: string;
  organizationId: string;
  deploymentMode: DeploymentMode;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  standCount: number;
  monthlyRateGbp: number | null;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  startDate: string;
  renewalDate: string | null;
  expiryDate: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  subscriptionId: string | null;
  amountGbp: number;
  status: "pending" | "succeeded" | "failed" | "refunded";
  externalRef: string | null;
  issuedAt: string;
  dueAt: string | null;
}

export interface PaymentRecord {
  id: string;
  subscriptionId: string | null;
  invoiceId: string | null;
  provider: string;
  externalTxnId: string | null;
  amountGbp: number;
  status: "pending" | "succeeded" | "failed" | "refunded";
  recordedAt: string;
}

export interface LeadMetaRecord {
  entityType: "contact" | "demo";
  entityId: string;
  status: LeadStatus;
  assignedTo: string | null;
  updatedAt: string;
}

export interface InternalNoteRecord {
  id: string;
  entityType: "contact" | "demo" | "organization" | "event" | "subscription";
  entityId: string;
  authorId: string | null;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AdminNotificationRecord {
  id: string;
  category: "enquiry" | "demo" | "subscription" | "system";
  title: string;
  detail: string;
  entityType: string | null;
  entityId: string | null;
  read: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata?: Record<string, unknown>;
  ipHash: string | null;
  createdAt: string;
}
