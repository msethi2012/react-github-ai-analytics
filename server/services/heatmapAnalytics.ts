import type { DailyContribution } from "../models/activity.ts";

export interface HeatmapCell {
  date: string;
  total: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface VelocityMetrics {
  totalCommits: number;
  totalPrsMerged: number;
  totalReviews: number;
  activeDays: number;
  longestStreakDays: number;
  peakDay: { date: string; total: number } | null;
  cells: HeatmapCell[];
}

export function computeVelocityMetrics(days: DailyContribution[]): VelocityMetrics {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let totalCommits = 0;
  let totalPrsMerged = 0;
  let totalReviews = 0;
  let activeDays = 0;
  let currentStreak = 0;
  let longestStreakDays = 0;
  let peakDay: { date: string; total: number } | null = null;

  const totals = sorted.map((d) => d.commits + d.prsMerged * 2 + d.reviews);
  const maxTotal = Math.max(...totals, 1);

  const cells: HeatmapCell[] = sorted.map((d, idx) => {
    const total = totals[idx];
    totalCommits += d.commits;
    totalPrsMerged += d.prsMerged;
    totalReviews += d.reviews;

    if (total > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreakDays) longestStreakDays = currentStreak;
      if (!peakDay || total > peakDay.total) peakDay = { date: d.date, total };
    } else {
      currentStreak = 0;
    }

    const ratio = total / maxTotal;
    const intensity: 0 | 1 | 2 | 3 | 4 =
      total === 0 ? 0 : ratio <= 0.25 ? 1 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 3 : 4;

    return { date: d.date, total, intensity };
  });

  return {
    totalCommits,
    totalPrsMerged,
    totalReviews,
    activeDays,
    longestStreakDays,
    peakDay,
    cells
  };
}
