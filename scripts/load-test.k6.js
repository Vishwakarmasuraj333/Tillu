/**
 * Reproducible k6 Load Testing Script for Tillu SaaS (staging / local only).
 * NEVER run uncontrolled load tests against production.
 *
 * Usage (requires k6 installed):
 *   k6 run -e BASE_URL=http://127.0.0.1:3001 scripts/load-test.k6.js
 */
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://127.0.0.1:3001";

export const options = {
  stages: [
    { duration: "15s", target: 10 },
    { duration: "30s", target: 50 },
    { duration: "30s", target: 100 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.02"],
    http_req_duration: ["p(95)<500", "p(99)<1200"],
  },
};

export default function tilluLoadScenario() {
  const health = http.get(`${BASE}/api/health`);
  check(health, { "health 200": (r) => r.status === 200 });

  const ready = http.get(`${BASE}/api/health/ready`);
  check(ready, { "ready 200": (r) => r.status === 200 });

  const home = http.get(`${BASE}/`);
  check(home, { "home 200": (r) => r.status === 200 });

  const features = http.get(`${BASE}/features`);
  check(features, { "features 200": (r) => r.status === 200 });

  const pricing = http.get(`${BASE}/pricing`);
  check(pricing, { "pricing 200": (r) => r.status === 200 });

  // Confirm unauthenticated admin APIs stay blocked under load
  const adminUnauth = http.get(`${BASE}/api/admin/dashboard`);
  check(adminUnauth, { "admin blocked 401": (r) => r.status === 401 });

  // Optional auth endpoint check (set TEST_AUTH=true only on isolated staging)
  if (__ENV.TEST_AUTH === "true") {
    const badLogin = http.post(
      `${BASE}/api/admin/login`,
      JSON.stringify({ email: "probe@invalid.example", password: "invalid-probe-password" }),
      { headers: { "Content-Type": "application/json" } }
    );
    check(badLogin, {
      "auth rejects or rate-limits": (r) => r.status === 401 || r.status === 429,
    });
  }

  sleep(0.5);
}
