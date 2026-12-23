/**
 * Comprehensive SaaS Verification Suite:
 *   - Multi-tenant isolation across two organizations (Org A vs Org B)
 *   - Workspace auth separation (workspace cookie rejected on /api/admin/*)
 *   - Live session revocation after account deactivation
 *   - Stripe HMAC-SHA256 webhook signature verification, idempotency & lifecycle
 *   - CSV formula injection neutralization
 *   - Duplicate customer email uniqueness enforcement (409)
 *   - Cascade delete on organization removal
 *   - HTTP security headers presence
 *
 * Requires running server with ADMIN_API_TOKEN & STRIPE_WEBHOOK_SECRET set.
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const TOKEN = process.env.ADMIN_API_TOKEN || "qa-test-super-secret-token";
const WEBHOOK_SECRET =
  process.env.STRIPE_WEBHOOK_SECRET || "whsec_qa_test_secret_12345";

function getCookie(res) {
  const raw = res.headers.get("set-cookie");
  if (!raw) return "";
  return raw.split(";")[0];
}

function signStripeWebhook(rawBody, secret, timestampSec = Math.floor(Date.now() / 1000)) {
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${timestampSec}.${rawBody}`, "utf8")
    .digest("hex");
  return `t=${timestampSec},v1=${sig}`;
}

async function run() {
  console.log(`Running Tillu SaaS Isolation, Billing & Security tests against ${BASE}...`);

  // 1. Security Headers check
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.status, 200);
  assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
  assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(homeRes.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(homeRes.headers.get("strict-transport-security")?.includes("max-age="));
  assert.equal(homeRes.headers.get("x-powered-by"), null);
  console.log("✓ Production HTTP security headers verified");

  // 2. Super Admin login
  const adminLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: TOKEN }),
  });
  assert.equal(adminLogin.status, 200);
  const superCookie = getCookie(adminLogin);
  assert.ok(superCookie.startsWith("tillu_admin_session="));

  // 3. Create Org A & Org B
  const orgARes = await fetch(`${BASE}/api/admin/organizations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "Alpha Events Ltd",
      industry: "Tech",
      country: "United Kingdom",
      status: "active",
      primaryEmail: "alpha@example.com",
    }),
  });
  assert.equal(orgARes.status, 201);
  const orgAId = (await orgARes.json()).data.id;

  const orgBRes = await fetch(`${BASE}/api/admin/organizations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "Beta Expos PLC",
      industry: "Healthcare",
      country: "United Kingdom",
      status: "active",
      primaryEmail: "beta@example.com",
    }),
  });
  assert.equal(orgBRes.status, 201);
  const orgBId = (await orgBRes.json()).data.id;

  // 4. Duplicate customer email uniqueness inside same org
  const cus1 = await fetch(`${BASE}/api/admin/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgAId,
      fullName: "Alice Alpha",
      email: "dup@alpha.example",
      phone: "",
      jobTitle: "Lead",
      active: true,
    }),
  });
  assert.equal(cus1.status, 201);
  const cusDup = await fetch(`${BASE}/api/admin/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgAId,
      fullName: "Alice Duplicate",
      email: "DUP@alpha.example",
      phone: "",
      jobTitle: "Lead",
      active: true,
    }),
  });
  assert.equal(cusDup.status, 409, "Expected 409 on duplicate customer email in same org");
  // Same email in Org B MUST succeed
  const cusOtherOrg = await fetch(`${BASE}/api/admin/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgBId,
      fullName: "Bob SameEmail",
      email: "dup@alpha.example",
      phone: "",
      jobTitle: "Lead",
      active: true,
    }),
  });
  assert.equal(cusOtherOrg.status, 201);
  console.log("✓ Per-organization customer email uniqueness enforced (409 within org, allowed across orgs)");

  // 5. Provision org-scoped workspace users for Org A & Org B
  const userARes = await fetch(`${BASE}/api/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "Alice Owner",
      email: "alice@alpha.example",
      role: "event_manager",
      password: "AlphaPassword123!",
      organizationId: orgAId,
    }),
  });
  assert.equal(userARes.status, 201);
  const userAId = (await userARes.json()).data.id;

  const userBRes = await fetch(`${BASE}/api/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "Bob Owner",
      email: "bob@beta.example",
      role: "event_manager",
      password: "BetaPassword123!",
      organizationId: orgBId,
    }),
  });
  assert.equal(userBRes.status, 201);
  const userBId = (await userBRes.json()).data.id;

  // 6. Workspace login for Org A & Org B
  const wsLoginA = await fetch(`${BASE}/api/workspace/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "alice@alpha.example",
      password: "AlphaPassword123!",
    }),
  });
  assert.equal(wsLoginA.status, 200);
  const cookieA = getCookie(wsLoginA);
  assert.ok(cookieA.startsWith("tillu_workspace_session="));

  const wsLoginB = await fetch(`${BASE}/api/workspace/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "bob@beta.example",
      password: "BetaPassword123!",
    }),
  });
  assert.equal(wsLoginB.status, 200);
  const cookieB = getCookie(wsLoginB);

  // 7. Workspace cookie MUST NOT authenticate Admin endpoints
  const wsHitsAdmin = await fetch(`${BASE}/api/admin/dashboard`, {
    headers: { Cookie: cookieA },
  });
  assert.equal(wsHitsAdmin.status, 401, "Workspace cookie must never authenticate /api/admin/*");
  console.log("✓ Domain-separated session cookies block workspace->admin escalation (401)");

  // 8. Org A creates an event, Org B creates an event
  const evtARes = await fetch(`${BASE}/api/workspace/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({
      name: "Alpha Virtual Summit",
      description: "Org A private summit",
      eventType: "virtual",
      status: "draft",
      startDate: "2027-04-01",
      endDate: "2027-04-02",
      expectedAttendees: 300,
      registrationInfo: "",
      // Attempt spoofing Org B ID — server MUST ignore and use session.organizationId
      organizationId: orgBId,
    }),
  });
  assert.equal(evtARes.status, 201);
  const evtA = (await evtARes.json()).data;
  assert.equal(evtA.organizationId, orgAId, "Server must enforce session organizationId");

  const evtBRes = await fetch(`${BASE}/api/workspace/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieB },
    body: JSON.stringify({
      name: "Beta Medical Expo",
      description: "Org B private medical expo",
      eventType: "hybrid",
      status: "published",
      startDate: "2027-05-10",
      endDate: "2027-05-12",
      expectedAttendees: 900,
      registrationInfo: "",
    }),
  });
  assert.equal(evtBRes.status, 201);
  const evtB = (await evtBRes.json()).data;

  // 9. Verify strict tenant isolation on dashboard, PATCH, DELETE, team, billing
  const dashA = await (
    await fetch(`${BASE}/api/workspace/dashboard`, { headers: { Cookie: cookieA } })
  ).json();
  assert.equal(dashA.organization.id, orgAId);
  assert.equal(dashA.data.events.length, 1);
  assert.equal(dashA.data.events[0].id, evtA.id);
  assert.ok(!dashA.data.team.some((m) => m.email === "bob@beta.example"));

  const crossPatch = await fetch(`/api/workspace/events/${evtB.id}`.replace(/^/, BASE), {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({ status: "archived" }),
  });
  assert.equal(crossPatch.status, 403, "Cross-tenant PATCH must return 403");

  const crossDelete = await fetch(`${BASE}/api/workspace/events/${evtB.id}`, {
    method: "DELETE",
    headers: { Cookie: cookieA },
  });
  assert.equal(crossDelete.status, 403, "Cross-tenant DELETE must return 403");

  const crossTeam = await fetch(`${BASE}/api/workspace/team`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({ id: userBId, active: false }),
  });
  assert.equal(crossTeam.status, 403, "Cross-tenant team toggle must return 403");

  const crossCheckout = await fetch(`${BASE}/api/billing/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({
      organizationId: orgBId,
      plan: "essential",
      standCount: 2,
      returnTo: "workspace",
    }),
  });
  assert.ok(
    crossCheckout.status === 401 || crossCheckout.status === 403,
    `Expected 401/403 on cross-tenant checkout, got ${crossCheckout.status}`
  );
  console.log("✓ Multi-tenant isolation verified across dashboard, events, team & checkout");

  // 10. Stripe Webhook signature verification, idempotency & lifecycle
  const noSig = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "evt_no_sig", type: "ping", data: { object: {} } }),
  });
  assert.equal(noSig.status, 400);

  const badSig = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": "t=1700000000,v1=deadbeef",
    },
    body: JSON.stringify({ id: "evt_bad_sig", type: "ping", data: { object: {} } }),
  });
  assert.equal(badSig.status, 400);

  const staleBody = JSON.stringify({ id: "evt_stale", type: "ping", data: { object: {} } });
  const staleSig = signStripeWebhook(staleBody, WEBHOOK_SECRET, Math.floor(Date.now() / 1000) - 9999);
  const staleRes = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": staleSig },
    body: staleBody,
  });
  assert.equal(staleRes.status, 400);

  const checkoutPayload = JSON.stringify({
    id: "evt_qa_checkout_1",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_123",
        customer: "cus_test_alpha",
        subscription: "sub_stripe_alpha",
        client_reference_id: orgAId,
        metadata: {
          organizationId: orgAId,
          plan: "essential",
          standCount: "2",
        },
      },
    },
  });
  const checkoutRes = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signStripeWebhook(checkoutPayload, WEBHOOK_SECRET),
    },
    body: checkoutPayload,
  });
  assert.equal(checkoutRes.status, 200);

  // Duplicate event MUST be idempotently ignored
  const dupCheckout = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signStripeWebhook(checkoutPayload, WEBHOOK_SECRET),
    },
    body: checkoutPayload,
  });
  assert.equal(dupCheckout.status, 200);
  assert.equal((await dupCheckout.json()).duplicate, true);

  // Invoice payment succeeded (£398 = 2 × £199)
  const invPaidPayload = JSON.stringify({
    id: "evt_qa_inv_paid_1",
    type: "invoice.payment_succeeded",
    data: {
      object: {
        id: "in_test_001",
        number: "TILLU-QA-001",
        subscription: "sub_stripe_alpha",
        payment_intent: "pi_test_001",
        amount_paid: 39800,
      },
    },
  });
  const invPaidRes = await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signStripeWebhook(invPaidPayload, WEBHOOK_SECRET),
    },
    body: invPaidPayload,
  });
  assert.equal(invPaidRes.status, 200);

  const dashAfterPay = await (
    await fetch(`${BASE}/api/workspace/dashboard`, { headers: { Cookie: cookieA } })
  ).json();
  assert.equal(dashAfterPay.data.subscriptions[0].status, "active");
  assert.equal(dashAfterPay.data.invoices.length, 1);
  assert.equal(dashAfterPay.data.payments[0].amountGbp, 398);

  // Org B MUST see zero invoices/payments from Org A
  const dashBAfterPay = await (
    await fetch(`${BASE}/api/workspace/dashboard`, { headers: { Cookie: cookieB } })
  ).json();
  assert.equal(dashBAfterPay.data.invoices.length, 0);
  assert.equal(dashBAfterPay.data.payments.length, 0);

  // Invoice payment failed -> past_due
  const invFailPayload = JSON.stringify({
    id: "evt_qa_inv_fail_1",
    type: "invoice.payment_failed",
    data: {
      object: {
        id: "in_test_002",
        number: "TILLU-QA-002",
        subscription: "sub_stripe_alpha",
        payment_intent: "pi_test_002",
        amount_due: 39800,
      },
    },
  });
  await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signStripeWebhook(invFailPayload, WEBHOOK_SECRET),
    },
    body: invFailPayload,
  });

  const dashAfterFail = await (
    await fetch(`${BASE}/api/workspace/dashboard`, { headers: { Cookie: cookieA } })
  ).json();
  assert.equal(dashAfterFail.data.subscriptions[0].status, "past_due");

  // Subscription deleted -> cancelled
  const subDelPayload = JSON.stringify({
    id: "evt_qa_sub_del_1",
    type: "customer.subscription.deleted",
    data: {
      object: {
        id: "sub_stripe_alpha",
        customer: "cus_test_alpha",
        status: "canceled",
      },
    },
  });
  await fetch(`${BASE}/api/billing/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signStripeWebhook(subDelPayload, WEBHOOK_SECRET),
    },
    body: subDelPayload,
  });
  const dashAfterDel = await (
    await fetch(`${BASE}/api/workspace/dashboard`, { headers: { Cookie: cookieA } })
  ).json();
  assert.equal(dashAfterDel.data.subscriptions[0].status, "cancelled");
  console.log("✓ Stripe webhook signature verification, idempotency & full billing lifecycle verified");

  // 11. Live Session Revocation on user deactivation
  const disableUserA = await fetch(`${BASE}/api/admin/users`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({ id: userAId, active: false }),
  });
  assert.equal(disableUserA.status, 200);

  const revokedWs = await fetch(`${BASE}/api/workspace/dashboard`, {
    headers: { Cookie: cookieA },
  });
  assert.equal(revokedWs.status, 401, "Deactivated user's existing session must fail immediately");
  const revokedCheckout = await fetch(`${BASE}/api/billing/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({
      organizationId: orgAId,
      plan: "essential",
      standCount: 1,
      returnTo: "workspace",
    }),
  });
  assert.equal(revokedCheckout.status, 401, "Deactivated workspace user must be blocked from checkout");
  console.log("✓ Live session revocation immediately invalidates deactivated user cookies on dashboard & checkout (401)");

  // 12. CSV formula injection check
  await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "=CMD|' /C calc'!A0",
      email: "csv@example.com",
      subject: "Formula Test",
      message: "Testing CSV formula injection protection safely.",
      source: "contact_page",
      companyWebsite: "",
    }),
  });
  const csvRes = await fetch(`${BASE}/api/admin/enquiries/export?type=contacts`, {
    headers: { Cookie: superCookie },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes(`"'=CMD|`), "CSV formula cell must be prefixed with single quote");
  console.log("✓ CSV formula injection neutralization verified");

  // 13. Cascade delete of Org A removes its events/customers/subscriptions/invoices
  const delOrgA = await fetch(`${BASE}/api/admin/organizations/${orgAId}`, {
    method: "DELETE",
    headers: { Cookie: superCookie },
  });
  assert.equal(delOrgA.status, 200);

  const adminDashAfterDel = await (
    await fetch(`${BASE}/api/admin/dashboard`, { headers: { Cookie: superCookie } })
  ).json();
  assert.ok(!adminDashAfterDel.data.events.some((e) => e.organizationId === orgAId));
  assert.ok(!adminDashAfterDel.data.customers.some((c) => c.organizationId === orgAId));
  assert.ok(!adminDashAfterDel.data.subscriptions.some((s) => s.organizationId === orgAId));
  assert.ok(!adminDashAfterDel.data.invoices.some((i) => i.organizationId === orgAId));
  console.log("✓ Organization cascade deletion verified");

  // 14. Clean up temporary test stores
  const dataDir = path.join(process.cwd(), "data");
  await fs.rm(path.join(dataDir, "saas-admin.json"), { force: true });
  await fs.rm(path.join(dataDir, "submissions.json"), { force: true });
  console.log("✓ Cleaned up temporary test stores");
  console.log("\nALL SAAS ISOLATION, BILLING & SECURITY TESTS PASSED.");
}

run().catch((err) => {
  console.error("SAAS QA FAILED:", err);
  process.exit(1);
});
