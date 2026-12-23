import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3001";
const TOKEN = process.env.ADMIN_API_TOKEN || "qa-test-super-secret-token";

function getCookie(res) {
  const raw = res.headers.get("set-cookie");
  if (!raw) return "";
  return raw.split(";")[0];
}

async function run() {
  console.log(`Running Tillu Enterprise SaaS Admin & RBAC tests against ${BASE}...`);

  // 1. Unauthenticated API rejection
  const unauthDash = await fetch(`${BASE}/api/admin/dashboard`);
  assert.equal(unauthDash.status, 401, `Expected 401 unauth dashboard, got ${unauthDash.status}`);
  const unauthOrgs = await fetch(`${BASE}/api/admin/organizations`);
  assert.equal(unauthOrgs.status, 401);
  console.log("✓ Unauthenticated /api/admin/* endpoints rejected (401)");

  // 2. Invalid token rejection
  const badLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: "wrong-token" }),
  });
  assert.equal(badLogin.status, 401);
  console.log("✓ Invalid operator token login rejected (401)");

  // 3. Super Admin token login
  const goodLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: TOKEN }),
  });
  assert.equal(goodLogin.status, 200);
  const superCookie = getCookie(goodLogin);
  assert.ok(superCookie.startsWith("tillu_admin_session="));
  console.log("✓ Super Admin login succeeded with signed HTTP-only cookie");

  // 4. Organization CRUD
  const orgRes = await fetch(`${BASE}/api/admin/organizations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "QA Summit Group",
      industry: "Events",
      country: "United Kingdom",
      status: "active",
      primaryEmail: "ops@qasummit.example",
    }),
  });
  assert.equal(orgRes.status, 201);
  const orgId = (await orgRes.json()).data.id;

  const orgSuspend = await fetch(`${BASE}/api/admin/organizations/${orgId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({ status: "suspended" }),
  });
  assert.equal(orgSuspend.status, 200);
  console.log("✓ Organization create & status toggle verified");

  // 5. Customer CRUD
  const cusRes = await fetch(`${BASE}/api/admin/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgId,
      fullName: "QA Customer",
      email: "customer@qasummit.example",
      phone: "+44 20 7946 0000",
      jobTitle: "Producer",
      active: true,
    }),
  });
  assert.equal(cusRes.status, 201);
  console.log("✓ Customer create linked to organization verified");

  // 6. Event CRUD & status lifecycle
  const evtRes = await fetch(`${BASE}/api/admin/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgId,
      name: "QA Hybrid Expo",
      description: "Automated test event metadata record.",
      eventType: "hybrid",
      status: "draft",
      startDate: "2027-03-10",
      endDate: "2027-03-12",
      expectedAttendees: 800,
      registrationInfo: "Internal QA test",
    }),
  });
  assert.equal(evtRes.status, 201);
  const evtId = (await evtRes.json()).data.id;

  const evtPub = await fetch(`${BASE}/api/admin/events/${evtId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({ status: "published" }),
  });
  assert.equal(evtPub.status, 200);
  console.log("✓ Event create & publish transition verified");

  // 7. Subscription (verified Essential rate = £199, Self Managed = null)
  const subHosted = await fetch(`${BASE}/api/admin/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgId,
      deploymentMode: "hosted_by_tillu",
      plan: "essential",
      status: "active",
      standCount: 3,
      startDate: "2027-01-01",
      renewalDate: "2027-02-01",
      expiryDate: null,
      notes: "QA test",
    }),
  });
  assert.equal(subHosted.status, 201);
  assert.equal((await subHosted.json()).data.monthlyRateGbp, 199);

  const subSelf = await fetch(`${BASE}/api/admin/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      organizationId: orgId,
      deploymentMode: "self_managed",
      plan: "custom",
      status: "pending",
      standCount: 1,
      startDate: "2027-01-01",
      renewalDate: null,
      expiryDate: null,
      notes: "Custom licensing quote pending",
    }),
  });
  assert.equal(subSelf.status, 201);
  assert.equal((await subSelf.json()).data.monthlyRateGbp, null);
  console.log("✓ Subscription verified pricing rates (£199 hosted / null self-managed) verified");

  // 8. RBAC: create Support Staff user and verify server enforces 403
  const userRes = await fetch(`${BASE}/api/admin/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: superCookie },
    body: JSON.stringify({
      name: "Support QA",
      email: "support-qa@tillu.co.uk",
      role: "support_staff",
      password: "StrongPassword123!",
      organizationId: null,
    }),
  });
  assert.equal(userRes.status, 201);

  const staffLogin = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "support-qa@tillu.co.uk",
      password: "StrongPassword123!",
    }),
  });
  assert.equal(staffLogin.status, 200);
  const staffCookie = getCookie(staffLogin);

  const forbiddenUsers = await fetch(`${BASE}/api/admin/users`, {
    headers: { Cookie: staffCookie },
  });
  assert.equal(forbiddenUsers.status, 403);

  const forbiddenOrgCreate = await fetch(`${BASE}/api/admin/organizations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: staffCookie },
    body: JSON.stringify({
      name: "Should Fail",
      industry: "",
      country: "UK",
      status: "active",
      primaryEmail: "no@example.com",
    }),
  });
  assert.equal(forbiddenOrgCreate.status, 403);

  const forbiddenExport = await fetch(`${BASE}/api/admin/enquiries/export?type=demos`, {
    headers: { Cookie: staffCookie },
  });
  assert.equal(forbiddenExport.status, 403);

  const allowedDash = await fetch(`${BASE}/api/admin/dashboard`, {
    headers: { Cookie: staffCookie },
  });
  assert.equal(allowedDash.status, 200);
  console.log("✓ Server-side RBAC enforcement verified (403 on restricted routes, 200 on allowed)");

  // 9. Super Admin CSV Export & Audit Log verification
  const csvRes = await fetch(`${BASE}/api/admin/enquiries/export?type=demos`, {
    headers: { Cookie: superCookie },
  });
  assert.equal(csvRes.status, 200);
  assert.match(csvRes.headers.get("content-type") || "", /text\/csv/);

  const dashData = await (
    await fetch(`${BASE}/api/admin/dashboard`, { headers: { Cookie: superCookie } })
  ).json();
  assert.ok(dashData.kpis.totalRevenueGbp === null, "Revenue MUST remain null with zero payments");
  assert.ok(dashData.data.auditLogs.length >= 5, "Audit logs must capture admin actions");
  console.log("✓ CSV export, null unpopulated revenue, and Audit Logs verified");

  // 10. Clean up temporary JSON stores created by test
  const dataDir = path.join(process.cwd(), "data");
  await fs.rm(path.join(dataDir, "saas-admin.json"), { force: true });
  await fs.rm(path.join(dataDir, "submissions.json"), { force: true });
  console.log("✓ Cleaned up temporary test stores");
  console.log("\nALL ENTERPRISE SAAS ADMIN & RBAC TESTS PASSED.");
}

run().catch((err) => {
  console.error("ADMIN QA FAILED:", err);
  process.exit(1);
});
