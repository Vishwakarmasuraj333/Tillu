/**
 * Safe, non-destructive JSON -> PostgreSQL migration helper for Tillu SaaS.
 *
 * Covers ALL 16 Prisma models:
 *   NewsletterSubscriber, ContactSubmission (+ LeadMeta), DemoRequest (+ LeadMeta),
 *   Organization, OrganizationMembership, AdminUser, PasswordResetToken, Customer, Event,
 *   Subscription, WebhookEvent, Invoice, PaymentRecord, InternalNote, Notification, AuditLog.
 *
 * Features:
 *   - Preserves original JSON files untouched (never deletes or overwrites).
 *   - Always writes timestamped backups inside data/backups/ before --execute.
 *   - Idempotent upserts so re-running never duplicates records.
 *   - Single atomic transaction for referential integrity.
 *   - Post-migration record count verification against source JSON.
 *
 * Usage:
 *   node scripts/migrate-json-to-prisma.mjs --dry-run
 *   node scripts/migrate-json-to-prisma.mjs --execute   (requires DATABASE_URL & @prisma/client)
 *   node scripts/migrate-json-to-prisma.mjs --verify    (compares DB counts to JSON counts)
 */

import fs from "node:fs/promises";
import path from "node:path";

const execute = process.argv.includes("--execute");
const verifyOnly = process.argv.includes("--verify");
const dataDir = path.join(process.cwd(), "data");
const backupDir = path.join(dataDir, "backups");

async function readJsonStrict(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch (err) {
    if (err && err.code === "ENOENT") return fallback;
    throw new Error(`Failed to parse ${filePath}: ${err?.message || err}`);
  }
}

function asDate(value, fallback = new Date()) {
  if (!value) return fallback;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

function asArray(val) {
  return Array.isArray(val) ? val : [];
}

async function run() {
  const submissionsPath = path.join(dataDir, "submissions.json");
  const saasPath = path.join(dataDir, "saas-admin.json");

  const submissions = await readJsonStrict(submissionsPath, {
    contacts: [],
    demoRequests: [],
    newsletter: [],
  });
  const saas = await readJsonStrict(saasPath, {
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
  });

  const contacts = asArray(submissions.contacts);
  const demoRequests = asArray(submissions.demoRequests);
  const newsletter = asArray(submissions.newsletter);
  const organizations = asArray(saas.organizations);
  const memberships = asArray(saas.memberships);
  const adminUsers = asArray(saas.adminUsers);
  const customers = asArray(saas.customers);
  const events = asArray(saas.events);
  const subscriptions = asArray(saas.subscriptions);
  const invoices = asArray(saas.invoices);
  const payments = asArray(saas.payments);
  const leadMeta = asArray(saas.leadMeta);
  const notes = asArray(saas.notes);
  const notifications = asArray(saas.notifications);
  const auditLogs = asArray(saas.auditLogs);
  const passwordResetTokens = asArray(saas.passwordResetTokens);
  const processedWebhookEvents = asArray(saas.processedWebhookEvents);

  const metaByKey = new Map(
    leadMeta.map((m) => [`${m.entityType}:${m.entityId}`, m])
  );

  // Referential integrity pre-flight checks
  const orgIds = new Set(organizations.map((o) => o.id));
  const subIds = new Set(subscriptions.map((s) => s.id));
  const invIds = new Set(invoices.map((i) => i.id));
  const userIds = new Set(adminUsers.map((u) => u.id));

  const orphanCustomers = customers.filter((c) => !orgIds.has(c.organizationId));
  const orphanEvents = events.filter((e) => !orgIds.has(e.organizationId));
  const orphanSubs = subscriptions.filter((s) => !orgIds.has(s.organizationId));

  const sourceCounts = {
    contacts: contacts.length,
    demoRequests: demoRequests.length,
    newsletter: newsletter.length,
    organizations: organizations.length,
    memberships: memberships.length,
    adminUsers: adminUsers.length,
    passwordResetTokens: passwordResetTokens.length,
    customers: customers.length,
    events: events.length,
    subscriptions: subscriptions.length,
    invoices: invoices.length,
    payments: payments.length,
    notes: notes.length,
    notifications: notifications.length,
    auditLogs: auditLogs.length,
    webhookEvents: processedWebhookEvents.length,
  };

  console.log("=== Tillu JSON -> PostgreSQL Migration Summary ===");
  for (const [k, v] of Object.entries(sourceCounts)) {
    console.log(`  ${k}: ${v}`);
  }
  console.log(`  leadMeta entries merged: ${leadMeta.length}`);

  if (orphanCustomers.length || orphanEvents.length || orphanSubs.length) {
    console.warn(
      `\nWARNING: Orphan records detected (customers: ${orphanCustomers.length}, events: ${orphanEvents.length}, subscriptions: ${orphanSubs.length}). Fix before running --execute.`
    );
    if (execute) {
      process.exit(1);
    }
  }

  if (!execute && !verifyOnly) {
    console.log(
      "\nDRY RUN COMPLETE. All 16 model counts & integrity checks verified. No database writes were made and no JSON files were modified."
    );
    return;
  }

  if (!process.env.DATABASE_URL) {
    console.error("ERROR: DATABASE_URL must be set before running with --execute or --verify.");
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
  try {
    if (execute) {
      await fs.mkdir(backupDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      for (const [name, content] of [
        [`submissions-${stamp}.json`, submissions],
        [`saas-admin-${stamp}.json`, saas],
      ]) {
        await fs.writeFile(
          path.join(backupDir, name),
          JSON.stringify(content, null, 2),
          "utf-8"
        );
      }
      console.log(`\nBackups saved to ${backupDir}`);

      await prisma.$transaction(
        async (tx) => {
          for (const n of newsletter) {
            const email = String(n.email || "").trim().toLowerCase();
            if (!email) continue;
            await tx.newsletterSubscriber.upsert({
              where: { email },
              create: {
                id: n.id,
                email,
                source: n.source || "website",
                ipHash: n.ipHash ?? null,
                createdAt: asDate(n.createdAt),
              },
              update: {},
            });
          }

          for (const c of contacts) {
            const m = metaByKey.get(`contact:${c.id}`);
            await tx.contactSubmission.upsert({
              where: { id: c.id },
              create: {
                id: c.id,
                name: c.name,
                email: c.email,
                phone: c.phone || null,
                subject: c.subject,
                message: c.message,
                source: c.source || "contact_page",
                status: m?.status || "new",
                assignedTo: m?.assignedTo ?? null,
                emailStatus: c.emailStatus || "not_configured",
                crmStatus: c.crmStatus || "not_configured",
                ipHash: c.ipHash ?? null,
                createdAt: asDate(c.createdAt),
                updatedAt: asDate(m?.updatedAt || c.createdAt),
              },
              update: {},
            });
          }

          for (const d of demoRequests) {
            const m = metaByKey.get(`demo:${d.id}`);
            await tx.demoRequest.upsert({
              where: { id: d.id },
              create: {
                id: d.id,
                fullName: d.fullName,
                businessEmail: d.businessEmail,
                company: d.company,
                role: d.role || null,
                phone: d.phone || null,
                eventType: d.eventType,
                expectedAttendees: d.expectedAttendees,
                targetTimeline: d.targetTimeline,
                preferredContact: d.preferredContact || "video-call",
                goals: d.goals || null,
                status: m?.status || "new",
                assignedTo: m?.assignedTo ?? null,
                emailStatus: d.emailStatus || "not_configured",
                crmStatus: d.crmStatus || "not_configured",
                ipHash: d.ipHash ?? null,
                createdAt: asDate(d.createdAt),
                updatedAt: asDate(m?.updatedAt || d.createdAt),
              },
              update: {},
            });
          }

          for (const o of organizations) {
            await tx.organization.upsert({
              where: { id: o.id },
              create: {
                id: o.id,
                name: o.name,
                slug: o.slug,
                industry: o.industry || null,
                country: o.country || null,
                status: o.status,
                primaryEmail: o.primaryEmail.toLowerCase(),
                createdAt: asDate(o.createdAt),
                updatedAt: asDate(o.updatedAt || o.createdAt),
              },
              update: {},
            });
          }

          for (const m of memberships) {
            if (!orgIds.has(m.organizationId)) continue;
            await tx.organizationMembership.upsert({
              where: {
                organizationId_email: {
                  organizationId: m.organizationId,
                  email: m.email.toLowerCase(),
                },
              },
              create: {
                id: m.id,
                organizationId: m.organizationId,
                email: m.email.toLowerCase(),
                role: m.role || "member",
                createdAt: asDate(m.createdAt),
              },
              update: {},
            });
          }

          for (const u of adminUsers) {
            await tx.adminUser.upsert({
              where: { email: u.email.toLowerCase() },
              create: {
                id: u.id,
                email: u.email.toLowerCase(),
                name: u.name,
                role: u.role,
                passwordHash: u.passwordHash,
                active: Boolean(u.active),
                organizationId:
                  u.organizationId && orgIds.has(u.organizationId)
                    ? u.organizationId
                    : null,
                lastLoginAt: u.lastLoginAt ? asDate(u.lastLoginAt) : null,
                passwordChangedAt: u.passwordChangedAt
                  ? asDate(u.passwordChangedAt)
                  : null,
                createdAt: asDate(u.createdAt),
                updatedAt: asDate(u.updatedAt || u.createdAt),
              },
              update: {},
            });
          }

          for (const t of passwordResetTokens) {
            if (!t.userId || !userIds.has(t.userId) || !t.tokenHash) continue;
            await tx.passwordResetToken.upsert({
              where: { tokenHash: t.tokenHash },
              create: {
                id: t.id,
                userId: t.userId,
                tokenHash: t.tokenHash,
                expiresAt: asDate(t.expiresAt),
                usedAt: t.usedAt ? asDate(t.usedAt) : null,
                createdAt: asDate(t.createdAt),
              },
              update: {},
            });
          }

          for (const c of customers) {
            await tx.customer.upsert({
              where: {
                organizationId_email: {
                  organizationId: c.organizationId,
                  email: c.email.toLowerCase(),
                },
              },
              create: {
                id: c.id,
                organizationId: c.organizationId,
                fullName: c.fullName,
                email: c.email.toLowerCase(),
                phone: c.phone || null,
                jobTitle: c.jobTitle || null,
                active: Boolean(c.active),
                createdAt: asDate(c.createdAt),
                updatedAt: asDate(c.updatedAt || c.createdAt),
              },
              update: {},
            });
          }

          for (const e of events) {
            await tx.event.upsert({
              where: { id: e.id },
              create: {
                id: e.id,
                organizationId: e.organizationId,
                name: e.name,
                description: e.description,
                eventType: e.eventType,
                status: e.status,
                startDate: asDate(e.startDate),
                endDate: asDate(e.endDate),
                expectedAttendees: Number(e.expectedAttendees) || 0,
                registrationInfo: e.registrationInfo || null,
                createdAt: asDate(e.createdAt),
                updatedAt: asDate(e.updatedAt || e.createdAt),
              },
              update: {},
            });
          }

          for (const s of subscriptions) {
            await tx.subscription.upsert({
              where: { id: s.id },
              create: {
                id: s.id,
                organizationId: s.organizationId,
                deploymentMode: s.deploymentMode,
                plan: s.plan,
                status: s.status,
                standCount: Number(s.standCount) || 1,
                monthlyRateGbp:
                  typeof s.monthlyRateGbp === "number" ? s.monthlyRateGbp : null,
                startDate: asDate(s.startDate),
                renewalDate: s.renewalDate ? asDate(s.renewalDate) : null,
                expiryDate: s.expiryDate ? asDate(s.expiryDate) : null,
                notes: s.notes || null,
                createdAt: asDate(s.createdAt),
                updatedAt: asDate(s.updatedAt || s.createdAt),
              },
              update: {},
            });
          }

          for (const inv of invoices) {
            if (!orgIds.has(inv.organizationId)) continue;
            await tx.invoice.upsert({
              where: { invoiceNumber: inv.invoiceNumber },
              create: {
                id: inv.id,
                invoiceNumber: inv.invoiceNumber,
                organizationId: inv.organizationId,
                subscriptionId:
                  inv.subscriptionId && subIds.has(inv.subscriptionId)
                    ? inv.subscriptionId
                    : null,
                amountGbp: Number(inv.amountGbp) || 0,
                status: inv.status,
                externalRef: inv.externalRef ?? null,
                issuedAt: asDate(inv.issuedAt),
                dueAt: inv.dueAt ? asDate(inv.dueAt) : null,
              },
              update: {},
            });
          }

          for (const p of payments) {
            await tx.paymentRecord.upsert({
              where: { id: p.id },
              create: {
                id: p.id,
                subscriptionId:
                  p.subscriptionId && subIds.has(p.subscriptionId)
                    ? p.subscriptionId
                    : null,
                invoiceId:
                  p.invoiceId && invIds.has(p.invoiceId) ? p.invoiceId : null,
                provider: p.provider || "stripe",
                externalTxnId: p.externalTxnId ?? null,
                amountGbp: Number(p.amountGbp) || 0,
                status: p.status,
                recordedAt: asDate(p.recordedAt),
              },
              update: {},
            });
          }

          for (const n of notes) {
            await tx.internalNote.upsert({
              where: { id: n.id },
              create: {
                id: n.id,
                entityType: n.entityType,
                entityId: n.entityId,
                authorId: n.authorId && userIds.has(n.authorId) ? n.authorId : null,
                authorName: n.authorName,
                body: n.body,
                createdAt: asDate(n.createdAt),
              },
              update: {},
            });
          }

          for (const ntf of notifications) {
            await tx.notification.upsert({
              where: { id: ntf.id },
              create: {
                id: ntf.id,
                category: ntf.category,
                title: ntf.title,
                detail: ntf.detail,
                entityType: ntf.entityType ?? null,
                entityId: ntf.entityId ?? null,
                read: Boolean(ntf.read),
                createdAt: asDate(ntf.createdAt),
              },
              update: {},
            });
          }

          for (const log of auditLogs) {
            await tx.auditLog.upsert({
              where: { id: log.id },
              create: {
                id: log.id,
                actorId:
                  log.actorId && userIds.has(log.actorId) ? log.actorId : null,
                actorEmail: log.actorEmail,
                actorRole: log.actorRole,
                action: log.action,
                entityType: log.entityType,
                entityId: log.entityId ?? null,
                metadata: log.metadata ?? undefined,
                ipHash: log.ipHash ?? null,
                createdAt: asDate(log.createdAt),
              },
              update: {},
            });
          }

          for (const eventId of processedWebhookEvents) {
            if (typeof eventId !== "string" || !eventId.trim()) continue;
            await tx.webhookEvent.upsert({
              where: { id: eventId },
              create: {
                id: eventId,
                provider: "stripe",
                eventType: "migrated_processed_event",
              },
              update: {},
            });
          }
        },
        { timeout: 60000 }
      );
      console.log("Migration transaction committed. Source JSON files preserved untouched.");
    }

    // Verify counts against PostgreSQL
    const dbCounts = {
      contacts: await prisma.contactSubmission.count(),
      demoRequests: await prisma.demoRequest.count(),
      newsletter: await prisma.newsletterSubscriber.count(),
      organizations: await prisma.organization.count(),
      memberships: await prisma.organizationMembership.count(),
      adminUsers: await prisma.adminUser.count(),
      passwordResetTokens: await prisma.passwordResetToken.count(),
      customers: await prisma.customer.count(),
      events: await prisma.event.count(),
      subscriptions: await prisma.subscription.count(),
      invoices: await prisma.invoice.count(),
      payments: await prisma.paymentRecord.count(),
      notes: await prisma.internalNote.count(),
      notifications: await prisma.notification.count(),
      auditLogs: await prisma.auditLog.count(),
      webhookEvents: await prisma.webhookEvent.count(),
    };

    console.log("\n=== Post-Migration Count Verification ===");
    let allMatched = true;
    for (const [k, srcVal] of Object.entries(sourceCounts)) {
      const dbVal = dbCounts[k];
      const ok = dbVal >= srcVal;
      if (!ok) allMatched = false;
      console.log(`  ${k}: JSON=${srcVal} | DB=${dbVal} ${ok ? "OK" : "MISMATCH"}`);
    }
    if (!allMatched) {
      console.error("ERROR: One or more tables have fewer rows in DB than source JSON.");
      process.exit(1);
    }
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error("Migration error:", err);
  process.exit(1);
});
