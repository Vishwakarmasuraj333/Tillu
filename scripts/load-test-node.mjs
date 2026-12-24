#!/usr/bin/env node
/**
 * Zero-dependency Node.js progressive load benchmark for Tillu SaaS.
 * Safe for local/staging runs — measures real RPS, p50, p95, p99 and error rates.
 *
 * Usage:
 *   node scripts/load-test-node.mjs [baseUrl]
 */
const BASE = process.argv[2] || process.env.TEST_BASE_URL || "http://127.0.0.1:3001";

const SCENARIOS = [
  { name: "health_liveness", path: "/api/health", expectStatus: 200 },
  { name: "health_readiness", path: "/api/health/ready", expectStatus: 200 },
  { name: "home_ssr", path: "/", expectStatus: 200 },
  { name: "pricing_ssr", path: "/pricing", expectStatus: 200 },
  { name: "admin_unauth_guard", path: "/api/admin/dashboard", expectStatus: 401 },
];

const STAGES = [
  { concurrency: 10, requests: 100 },
  { concurrency: 50, requests: 250 },
  { concurrency: 100, requests: 400 },
];

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(1));
}

async function runStage(scenario, concurrency, totalRequests) {
  const latencies = [];
  let errors = 0;
  let nextIdx = 0;
  const started = performance.now();

  async function worker() {
    while (true) {
      const myIdx = nextIdx++;
      if (myIdx >= totalRequests) break;
      const t0 = performance.now();
      try {
        const res = await fetch(`${BASE}${scenario.path}`, {
          headers: { "x-load-test": "tillu-local" },
        });
        await res.arrayBuffer();
        const elapsed = performance.now() - t0;
        latencies.push(elapsed);
        if (res.status !== scenario.expectStatus) errors += 1;
      } catch {
        errors += 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalSec = Math.max(0.001, (performance.now() - started) / 1000);
  latencies.sort((a, b) => a - b);

  return {
    scenario: scenario.name,
    concurrency,
    requests: totalRequests,
    rps: Number((totalRequests / totalSec).toFixed(1)),
    p50Ms: percentile(latencies, 50),
    p95Ms: percentile(latencies, 95),
    p99Ms: percentile(latencies, 99),
    errors,
    errorRatePct: Number(((errors / totalRequests) * 100).toFixed(2)),
  };
}

async function main() {
  console.log(`=== Tillu SaaS Progressive Load Benchmark (${BASE}) ===`);
  const results = [];
  for (const scenario of SCENARIOS) {
    for (const stage of STAGES) {
      const r = await runStage(scenario, stage.concurrency, stage.requests);
      results.push(r);
      console.log(
        `${r.scenario.padEnd(20)} | c=${String(r.concurrency).padStart(3)} | n=${String(r.requests).padStart(3)} | ${String(r.rps).padStart(7)} rps | p50=${r.p50Ms}ms | p95=${r.p95Ms}ms | p99=${r.p99Ms}ms | err=${r.errorRatePct}%`
      );
    }
  }
  const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);
  if (totalErrors > 0) {
    console.error(`\nWARNING: ${totalErrors} unexpected responses/errors observed.`);
    process.exitCode = 1;
  } else {
    console.log("\nBENCHMARK COMPLETE — 0 unexpected errors.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
