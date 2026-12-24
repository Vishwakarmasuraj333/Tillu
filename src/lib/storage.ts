import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export type SubmissionKind = "contact" | "demo" | "newsletter";

export interface StoredContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  source: string;
  emailStatus: "sent" | "not_configured" | "failed";
  crmStatus: "sent" | "not_configured" | "failed";
  ipHash: string | null;
  createdAt: string;
}

export interface StoredDemoRequest {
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
  emailStatus: "sent" | "not_configured" | "failed";
  crmStatus: "sent" | "not_configured" | "failed";
  ipHash: string | null;
  createdAt: string;
}

export interface StoredNewsletter {
  id: string;
  email: string;
  source: string;
  ipHash: string | null;
  createdAt: string;
}

interface DataStore {
  contacts: StoredContact[];
  demoRequests: StoredDemoRequest[];
  newsletter: StoredNewsletter[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "submissions.json");

async function ensureStore(): Promise<DataStore> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DataStore>;
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      demoRequests: Array.isArray(parsed.demoRequests) ? parsed.demoRequests : [],
      newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
    };
  } catch (err) {
    // Only initialize a new file when it genuinely does not exist.
    // Never overwrite existing data on parse or transient IO errors.
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") {
      const initial: DataStore = { contacts: [], demoRequests: [], newsletter: [] };
      await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    throw new Error(
      `Failed to read submissions store (${code || "corrupt_json"}). Original file preserved.`
    );
  }
}

async function writeStore(store: DataStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), "utf-8");
    await fs.rename(tmpPath, STORE_PATH);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => {});
    throw err;
  }
}

// Simple serialized write queue to prevent concurrent clobbering
let writeQueue: Promise<unknown> = Promise.resolve();

function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.catch(() => {});
  return result;
}

export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export async function saveContactSubmission(
  entry: Omit<StoredContact, "id" | "createdAt">
): Promise<StoredContact> {
  return withStoreLock(async () => {
    const store = await ensureStore();
    const record: StoredContact = {
      ...entry,
      id: `cnt_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    };
    store.contacts.unshift(record);
    await writeStore(store);
    return record;
  });
}

export async function saveDemoRequest(
  entry: Omit<StoredDemoRequest, "id" | "createdAt">
): Promise<StoredDemoRequest> {
  return withStoreLock(async () => {
    const store = await ensureStore();
    const record: StoredDemoRequest = {
      ...entry,
      id: `dmo_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    };
    store.demoRequests.unshift(record);
    await writeStore(store);
    return record;
  });
}

export async function saveNewsletterSubscriber(
  entry: Omit<StoredNewsletter, "id" | "createdAt">
): Promise<{ record: StoredNewsletter; duplicate: boolean }> {
  return withStoreLock(async () => {
    const store = await ensureStore();
    const normalized = entry.email.toLowerCase();
    const existing = store.newsletter.find(
      (item) => item.email.toLowerCase() === normalized
    );
    if (existing) {
      return { record: existing, duplicate: true };
    }
    const record: StoredNewsletter = {
      ...entry,
      email: normalized,
      id: `nws_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
      createdAt: new Date().toISOString(),
    };
    store.newsletter.unshift(record);
    await writeStore(store);
    return { record, duplicate: false };
  });
}

export async function removeNewsletterSubscriber(
  email: string
): Promise<{ removed: boolean }> {
  return withStoreLock(async () => {
    const store = await ensureStore();
    const normalized = email.trim().toLowerCase();
    const before = store.newsletter.length;
    store.newsletter = store.newsletter.filter(
      (item) => item.email.toLowerCase() !== normalized
    );
    const removed = store.newsletter.length < before;
    if (removed) {
      await writeStore(store);
    }
    return { removed };
  });
}

export async function updateContactDeliveryStatus(
  id: string,
  status: {
    emailStatus: "sent" | "not_configured" | "failed";
    crmStatus: "sent" | "not_configured" | "failed";
  }
): Promise<void> {
  await withStoreLock(async () => {
    const store = await ensureStore();
    const record = store.contacts.find((c) => c.id === id);
    if (!record) return;
    record.emailStatus = status.emailStatus;
    record.crmStatus = status.crmStatus;
    await writeStore(store);
  });
}

export async function updateDemoDeliveryStatus(
  id: string,
  status: {
    emailStatus: "sent" | "not_configured" | "failed";
    crmStatus: "sent" | "not_configured" | "failed";
  }
): Promise<void> {
  await withStoreLock(async () => {
    const store = await ensureStore();
    const record = store.demoRequests.find((d) => d.id === id);
    if (!record) return;
    record.emailStatus = status.emailStatus;
    record.crmStatus = status.crmStatus;
    await writeStore(store);
  });
}

export async function readAllSubmissions(): Promise<DataStore> {
  return ensureStore();
}
