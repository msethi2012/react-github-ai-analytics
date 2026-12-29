import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createAnalyticsApp } from "../server/app.ts";

test("Analytics API stores snapshots and returns Claude mock velocity summary", async () => {
  const { server } = createAnalyticsApp();
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const base = `http://127.0.0.1:${port}`;

  try {
    const seeded = await fetch(`${base}/api/analytics/msethi2012`).then(
      (r) => r.json() as Promise<{ metrics: { totalCommits: number }; summary: { provider: string; headline: string } }>
    );
    assert.equal(seeded.metrics.totalCommits, 26);
    assert.equal(seeded.summary.provider, "anthropic-mock");
    assert.ok(seeded.summary.headline.includes("msethi2012"));

    const ingest = await fetch(`${base}/api/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "team-architect",
        days: [{ date: "2026-12-28", commits: 9, prsMerged: 3, reviews: 4 }]
      })
    });
    assert.equal(ingest.status, 201);

    const custom = await fetch(`${base}/api/analytics/team-architect`).then(
      (r) => r.json() as Promise<{ metrics: { longestStreakDays: number } }>
    );
    assert.equal(custom.metrics.longestStreakDays, 1);
  } finally {
    server.close();
  }
});
