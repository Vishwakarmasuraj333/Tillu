import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import type {
  AdminNotificationRecord,
  AdminSessionUser,
  AuditLogRecord,
  CustomerRecord,
  EventRecord,
  InternalNoteRecord,
  InvoiceRecord,
  LeadMetaRecord,
  OrganizationMembershipRecord,
  OrganizationRecord,
  PasswordResetTokenRecord,
  PaymentRecord,
  StoredAdminUser,
  SubscriptionRecord,
  WorkspaceRole,
} from "@/types/admin";

export interface SaasStore {
  adminUsers: StoredAdminUser[];
  organizations: OrganizationRecord[];
  memberships: OrganizationMembershipRecord[];
  customers: CustomerRecord[];
  events: EventRecord[];
  subscriptions: SubscriptionRecord[];
  invoices: InvoiceRecord[];
  payments: PaymentRecord[];
  leadMeta: LeadMetaRecord[];
  notes: InternalNoteRecord[];
  notifications: AdminNotificationRecord[];
  auditLogs: AuditLogRecord[];
  passwordResetTokens: PasswordResetTokenRecord[];
  processedWebhookEvents: string[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const SAAS_STORE_PATH = path.join(DATA_DIR, "saas-admin.json");

function createEmptyStore(): SaasStore {
  return {
    adminUsers: [],
    organizations: [],
    memberships: [],
    customers: [],
    events: [],
    subscriptions: [],
    invoices: [],
    payments: [],
    leadMeta: [],
    notes: [],
    notifications: [],
    auditLogs: [],
    passwordResetTokens: [],
    processedWebhookEvents: [],
  };
}

let saasWriteQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = saasWriteQueue.then(fn, fn);
  saasWriteQueue = next.catch(() => {});
  return next;
}

export async function readSaasStore(): Promise<SaasStore> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(SAAS_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SaasStore>;
    return {
      adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : [],
      organizations: Array.isArray(parsed.organizations) ? parsed.organizations : [],
      memberships: Array.isArray(parsed.memberships) ? parsed.memberships : [],
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      leadMeta: Array.isArray(parsed.leadMeta) ? parsed.leadMeta : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      passwordResetTokens: Array.isArray(parsed.passwordResetTokens)
        ? parsed.passwordResetTokens
        : [],
      processedWebhookEvents: Array.isArray(parsed.processedWebhookEvents)
        ? parsed.processedWebhookEvents
        : [],
    };
  } catch (err) {
    // Only initialize when file truly does not exist; never wipe corrupt/unreadable data.
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      const empty = createEmptyStore();
      await fs.writeFile(SAAS_STORE_PATH, JSON.stringify(empty, null, 2), "utf-8");
      return empty;
    }
    throw new Error(
      `Failed to read SaaS store (${code || "corrupt_json"}). Original file preserved.`
    );
  }
}

async function writeSaasStore(store: SaasStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${SAAS_STORE_PATH}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), "utf-8");
    await fs.rename(tmpPath, SAAS_STORE_PATH);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => {});
    throw err;
  }
}

export async function mutateSaasStore<T>(
  mutator: (store: SaasStore) => T | Promise<T>
): Promise<T> {
  return withLock(async () => {
    const store = await readSaasStore();
    const result = await mutator(store);
    await writeSaasStore(store);
    return result;
  });
}

export function makeId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const BCRYPT_ROUNDS = 12;

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    if (!storedHash || password.length === 0 || password.length > 256) return false;
    // Modern bcrypt hash ($2a$, $2b$, $2y$)
    if (/^\$2[aby]\$/.test(storedHash)) {
      return bcrypt.compareSync(password, storedHash);
    }
    // Backward-compatible legacy scrypt hash (salt:hex)
    const parts = storedHash.split(":");
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    if (!salt || !keyHex || !/^[0-9a-f]+$/i.test(keyHex)) return false;
    const expected = Buffer.from(keyHex, "hex");
    if (expected.length === 0) return false;
    const actual = crypto.scryptSync(password, salt, expected.length);
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function mapAdminRoleToWorkspaceRole(
  role: StoredAdminUser["role"]
): WorkspaceRole {
  if (role === "super_admin") return "owner";
  if (role === "admin" || role === "event_manager") return "admin";
  return "member";
}

export async function refreshSessionUser(
  session: AdminSessionUser,
  issuedAtSec?: number
): Promise<AdminSessionUser | null> {
  if (session.userId === "root_operator") return session;
  const store = await readSaasStore();
  const record = store.adminUsers.find((u) => u.id === session.userId);
  if (!record || !record.active) return null;
  // Immediately invalidate sessions issued prior to a password reset/change
  if (record.passwordChangedAt && typeof issuedAtSec === "number") {
    const changedSec = Math.floor(new Date(record.passwordChangedAt).getTime() / 1000);
    if (issuedAtSec < changedSec) return null;
  }
  return {
    userId: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    organizationId: record.organizationId,
  };
}

export function cascadeDeleteOrganization(store: SaasStore, orgId: string): boolean {
  const idx = store.organizations.findIndex((o) => o.id === orgId);
  if (idx === -1) return false;

  const deletedEventIds = new Set(
    store.events.filter((e) => e.organizationId === orgId).map((e) => e.id)
  );
  const deletedSubIds = new Set(
    store.subscriptions.filter((s) => s.organizationId === orgId).map((s) => s.id)
  );
  const deletedInvoiceIds = new Set(
    store.invoices.filter((i) => i.organizationId === orgId).map((i) => i.id)
  );

  store.organizations.splice(idx, 1);
  store.memberships = store.memberships.filter((m) => m.organizationId !== orgId);
  store.customers = store.customers.filter((c) => c.organizationId !== orgId);
  store.events = store.events.filter((e) => e.organizationId !== orgId);
  store.subscriptions = store.subscriptions.filter((s) => s.organizationId !== orgId);
  store.invoices = store.invoices.filter((i) => i.organizationId !== orgId);
  store.payments = store.payments.filter(
    (p) =>
      (!p.subscriptionId || !deletedSubIds.has(p.subscriptionId)) &&
      (!p.invoiceId || !deletedInvoiceIds.has(p.invoiceId))
  );
  store.notes = store.notes.filter((n) => {
    if (n.entityType === "organization" && n.entityId === orgId) return false;
    if (n.entityType === "event" && deletedEventIds.has(n.entityId)) return false;
    if (n.entityType === "subscription" && deletedSubIds.has(n.entityId)) return false;
    return true;
  });
  store.adminUsers.forEach((u) => {
    if (u.organizationId === orgId) {
      u.organizationId = null;
      u.updatedAt = new Date().toISOString();
    }
  });
  return true;
}

export async function appendAuditLog(entry: {
  actorId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipHash?: string | null;
}): Promise<AuditLogRecord> {
  return mutateSaasStore((store) => {
    const record: AuditLogRecord = {
      id: makeId("aud"),
      actorId: entry.actorId,
      actorEmail: entry.actorEmail,
      actorRole: entry.actorRole,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      metadata: entry.metadata,
      ipHash: entry.ipHash ?? null,
      createdAt: new Date().toISOString(),
    };
    store.auditLogs.unshift(record);
    // Keep audit history bounded at 1,000 entries in local ledger mode
    if (store.auditLogs.length > 1000) {
      store.auditLogs = store.auditLogs.slice(0, 1000);
    }
    return record;
  });
}

export async function appendNotification(entry: {
  category: "enquiry" | "demo" | "subscription" | "system";
  title: string;
  detail: string;
  entityType?: string | null;
  entityId?: string | null;
}): Promise<AdminNotificationRecord> {
  return mutateSaasStore((store) => {
    const record: AdminNotificationRecord = {
      id: makeId("ntf"),
      category: entry.category,
      title: entry.title,
      detail: entry.detail,
      entityType: entry.entityType ?? null,
      entityId: entry.entityId ?? null,
      read: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications.unshift(record);
    if (store.notifications.length > 200) {
      store.notifications = store.notifications.slice(0, 200);
    }
    return record;
  });
}
