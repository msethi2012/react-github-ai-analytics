import type { DailyContribution } from "../models/activity.ts";

export function sampleContributions(): DailyContribution[] {
  return [
    { date: "2026-12-22", commits: 5, prsMerged: 1, reviews: 2 },
    { date: "2026-12-23", commits: 8, prsMerged: 2, reviews: 3 },
    { date: "2026-12-24", commits: 3, prsMerged: 1, reviews: 1 },
    { date: "2026-12-25", commits: 0, prsMerged: 0, reviews: 0 },
    { date: "2026-12-26", commits: 6, prsMerged: 2, reviews: 2 },
    { date: "2026-12-27", commits: 4, prsMerged: 1, reviews: 2 }
  ];
}
