import test from "node:test";
import assert from "node:assert/strict";
import { computeVelocityMetrics } from "../server/services/heatmapAnalytics.ts";
import { sampleContributions } from "../server/services/seedData.ts";

test("computeVelocityMetrics calculates streaks, totals, peak day, and intensity", () => {
  const metrics = computeVelocityMetrics(sampleContributions());
  assert.equal(metrics.totalCommits, 26);
  assert.equal(metrics.totalPrsMerged, 7);
  assert.equal(metrics.totalReviews, 10);
  assert.equal(metrics.activeDays, 5);
  assert.equal(metrics.longestStreakDays, 3);
  assert.equal(metrics.peakDay?.date, "2026-12-23");
  assert.equal(metrics.cells.find((c) => c.date === "2026-12-25")?.intensity, 0);
  assert.equal(metrics.cells.find((c) => c.date === "2026-12-23")?.intensity, 4);
});
