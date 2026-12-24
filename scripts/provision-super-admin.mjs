#!/usr/bin/env node
/**
 * Secure Initial Super Admin Provisioning CLI
 *
 * Usage (never hardcodes passwords — pass via env vars):
 *   $env:SUPER_ADMIN_EMAIL="admin@tillu.co.uk"
 *   $env:SUPER_ADMIN_NAME="Tillu Owner"
 *   $env:SUPER_ADMIN_PASSWORD="your-strong-password-min-10-chars"
 *   node scripts/provision-super-admin.mjs
 *
 * Pass --update-password only when intentionally rotating an existing account.
 * Pass --prisma to provision directly into PostgreSQL (requires DATABASE_URL & @prisma/client).
 */
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "saas-admin.json");
const UPDATE_PW = process.argv.includes("--update-password");
const USE_PRISMA = process.argv.includes("--prisma");

const WEAK_PASSWORDS = new Set([
  "password123",
  "admin12345",
  "tillu12345",
  "1234567890",
  "qwerty12345",
  "changeme123",
]);

function makeId(prefix) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

async function readStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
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
    if (err?.code === "ENOENT") {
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
    throw err;
  }
}

async function writeStore(store) {
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), "utf-8");
    await fs.rename(tmpPath, STORE_PATH);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => {});
    throw err;
  }
}

async function main() {
  const email = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const name = (process.env.SUPER_ADMIN_NAME || "Tillu Super Admin").trim();
  const password = process.env.SUPER_ADMIN_PASSWORD || "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("ERROR: Set SUPER_ADMIN_EMAIL to a valid email address.");
    process.exit(1);
  }
  if (password.length < 10 || password.length > 128) {
    console.error("ERROR: Set SUPER_ADMIN_PASSWORD (10 to 128 characters).");
    process.exit(1);
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase())) {
    console.error("ERROR: Chosen password is too common. Use a strong unique passphrase.");
    process.exit(1);
  }

  const hash = bcrypt.hashSync(password, 12);

  if (USE_PRISMA) {
    if (!process.env.DATABASE_URL) {
      console.error("ERROR: DATABASE_URL must be set when using --prisma.");
      process.exit(1);
    }
    let PrismaClient;
    try {
      ({ PrismaClient } = await import("@prisma/client"));
    } catch {
      console.error(
        "ERROR: @prisma/client is not installed. Run:\n  npm install @prisma/client && npm install -D prisma && npx prisma generate"
      );
      process.exit(1);
    }
    const prisma = new PrismaClient();
    const now = new Date();
    try {
      const existingDb = await prisma.adminUser.findUnique({ where: { email } });
      if (existingDb) {
        if (!UPDATE_PW) {
          console.error(
            `PostgreSQL account already exists for ${email}. Pass --update-password to rotate its password.`
          );
          process.exit(1);
        }
        await prisma.$transaction([
          prisma.adminUser.update({
            where: { id: existingDb.id },
            data: {
              name: name || existingDb.name,
              role: "super_admin",
              active: true,
              passwordHash: hash,
              passwordChangedAt: now,
            },
          }),
          prisma.auditLog.create({
            data: {
              actorId: existingDb.id,
              actorEmail: "cli@local",
              actorRole: "system",
              action: "admin_user.password_rotated_cli_pg",
              entityType: "admin_user",
              entityId: existingDb.id,
            },
          }),
        ]);
        console.log(`Updated PostgreSQL Super Admin password (bcrypt cost 12) for ${email}.`);
        return;
      }
      const created = await prisma.$transaction(async (tx) => {
        const user = await tx.adminUser.create({
          data: {
            email,
            name,
            role: "super_admin",
            passwordHash: hash,
            active: true,
            organizationId: null,
            passwordChangedAt: now,
          },
        });
        await tx.auditLog.create({
          data: {
            actorId: user.id,
            actorEmail: "cli@local",
            actorRole: "system",
            action: "admin_user.provisioned_cli_pg",
            entityType: "admin_user",
            entityId: user.id,
            metadata: { email, role: "super_admin" },
          },
        });
        return user;
      });
      console.log(`Provisioned PostgreSQL Super Admin (${created.id}) for ${email}.`);
      return;
    } finally {
      await prisma.$disconnect();
    }
  }

  const store = await readStore();
  const now = new Date().toISOString();

  const existing = store.adminUsers.find((u) => u.email.toLowerCase() === email);
  if (existing) {
    if (!UPDATE_PW) {
      console.error(
        `Account already exists for ${email}. Pass --update-password to rotate its password.`
      );
      process.exit(1);
    }
    existing.passwordHash = hash;
    existing.passwordChangedAt = now;
    existing.active = true;
    existing.role = "super_admin";
    existing.name = name || existing.name;
    existing.updatedAt = now;
    store.auditLogs.unshift({
      id: makeId("aud"),
      actorId: "cli_provision",
      actorEmail: "cli@local",
      actorRole: "system",
      action: "admin_user.password_rotated_cli",
      entityType: "admin_user",
      entityId: existing.id,
      ipHash: null,
      createdAt: now,
    });
    await writeStore(store);
    console.log(`Updated Super Admin password (bcrypt cost 12) for ${email}.`);
    return;
  }

  const record = {
    id: makeId("usr"),
    email,
    name,
    role: "super_admin",
    passwordHash: hash,
    active: true,
    organizationId: null,
    lastLoginAt: null,
    passwordChangedAt: now,
    createdAt: now,
    updatedAt: now,
  };
  store.adminUsers.unshift(record);
  store.auditLogs.unshift({
    id: makeId("aud"),
    actorId: "cli_provision",
    actorEmail: "cli@local",
    actorRole: "system",
    action: "admin_user.provisioned_cli",
    entityType: "admin_user",
    entityId: record.id,
    metadata: { email, role: "super_admin" },
    ipHash: null,
    createdAt: now,
  });
  await writeStore(store);
  console.log(`Provisioned Super Admin account (${record.id}) for ${email}.`);
}

main().catch((err) => {
  console.error("Provisioning failed:", err.message);
  process.exit(1);
});
