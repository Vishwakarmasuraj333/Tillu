import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

async function run() {
  console.log(`Running Tillu automated QA suite against ${BASE}...`);

  // 1. Verify all public routes return 200 and contain expected markers
  const routes = [
    "/",
    "/features",
    "/pricing",
    "/about",
    "/gallery",
    "/blog",
    "/blog/10-tips-for-hosting-successful-online-events-that-drive-engagement",
    "/blog/why-businesses-in-london-are-embracing-virtual-exhibitions",
    "/blog/the-future-of-trade-shows-hybrid-events-and-their-benefits",
    "/contact",
    "/request-demo",
    "/admin",
    "/privacy",
    "/terms",
    "/robots.txt",
    "/sitemap.xml",
  ];

  for (const route of routes) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
  }
  console.log(`✓ All ${routes.length} routes returned 200 OK`);

  // 2. Verify unknown route returns 404
  const res404 = await fetch(`${BASE}/definitely-does-not-exist-404`);
  assert.equal(res404.status, 404, "Expected 404 for unknown route");
  console.log("✓ Unknown route returns 404");

  // 3. Verify SEO markers on homepage
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert.match(homeHtml, /<title>.*Tillu.*<\/title>/);
  assert.match(homeHtml, /name="description"/);
  assert.match(homeHtml, /property="og:title"/);
  assert.match(homeHtml, /application\/ld\+json/);
  assert.match(homeHtml, /rel="canonical"/);
  console.log("✓ Homepage SEO metadata, canonical, OG & JSON-LD present");

  // 4. Verify contact API validation & honeypot
  const badContact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "A",
      email: "invalid",
      subject: "Hi",
      message: "short",
      source: "contact_page",
    }),
  });
  assert.equal(badContact.status, 400);

  const spamContact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Spam Bot",
      email: "bot@example.com",
      subject: "Buy links",
      message: "Spam message long enough to pass min length.",
      source: "contact_page",
      companyWebsite: "https://spam.example",
    }),
  });
  assert.equal(spamContact.status, 400);

  const goodContact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Automated QA",
      email: "autoqa@example.com",
      subject: "QA Verification Enquiry",
      message: "Automated integration test verifying Zod + persistence.",
      source: "contact_page",
      companyWebsite: "",
    }),
  });
  assert.equal(goodContact.status, 201);
  const contactJson = await goodContact.json();
  assert.equal(contactJson.ok, true);
  assert.equal(contactJson.persisted, true);
  assert.match(contactJson.id, /^cnt_/);
  console.log("✓ Contact API validates, blocks honeypot spam, and persists");

  // 5. Verify demo-request API
  const goodDemo = await fetch(`${BASE}/api/demo-request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "QA Demo Lead",
      businessEmail: "demoqa@example.com",
      company: "Tillu Test Suite",
      role: "QA",
      phone: "+44 23 8097 0305",
      eventType: "hybrid",
      expectedAttendees: "500-1000",
      targetTimeline: "1-3-months",
      preferredContact: "video-call",
      goals: "Integration test",
      companyWebsite: "",
    }),
  });
  assert.equal(goodDemo.status, 201);
  const demoJson = await goodDemo.json();
  assert.match(demoJson.id, /^dmo_/);
  console.log("✓ Demo request API validates and persists");

  // 6. Verify newsletter subscribe, duplicate check, and unsubscribe
  const testEmail = "newsletter-qa@example.com";
  const sub1 = await fetch(`${BASE}/api/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, source: "test", companyWebsite: "" }),
  });
  assert.equal(sub1.status, 201);
  const sub1Json = await sub1.json();
  assert.equal(sub1Json.duplicate, false);

  const sub2 = await fetch(`${BASE}/api/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, source: "test", companyWebsite: "" }),
  });
  assert.equal(sub2.status, 200);
  const sub2Json = await sub2.json();
  assert.equal(sub2Json.duplicate, true);

  const unsub = await fetch(`${BASE}/api/newsletter/unsubscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail }),
  });
  assert.equal(unsub.status, 200);
  const unsubJson = await unsub.json();
  assert.equal(unsubJson.removed, true);
  console.log("✓ Newsletter subscribe, duplicate detection & unsubscribe work");

  // 7. Verify protected admin APIs do not leak publicly
  const adminRes = await fetch(`${BASE}/api/submissions`);
  assert.ok(
    adminRes.status === 401 || adminRes.status === 503,
    `Expected 401 or 503 for unauthenticated /api/submissions, got ${adminRes.status}`
  );
  console.log(`✓ Protected /api/submissions blocked (${adminRes.status})`);

  // 8. Clean up synthetic ledger written by test
  const dataPath = path.join(process.cwd(), "data", "submissions.json");
  await fs.rm(dataPath, { force: true });
  console.log("✓ Cleaned up temporary test data ledger");
  console.log("\nALL AUTOMATED QA CHECKS PASSED.");
}

run().catch((err) => {
  console.error("QA FAILED:", err);
  process.exit(1);
});
