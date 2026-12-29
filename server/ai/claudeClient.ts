import type { VelocityMetrics } from "../services/heatmapAnalytics.ts";

export interface ExecutiveSummary {
  headline: string;
  insights: string[];
  recommendations: string[];
  provider: "anthropic" | "anthropic-mock";
  model: string;
}

export class ClaudeAnalyticsClient {
  private readonly apiKey?: string;
  private readonly model: string;
  private readonly mockMode: boolean;

  constructor(opts?: { apiKey?: string; model?: string; mockMode?: boolean }) {
    const apiKey = opts?.apiKey ?? process.env.ANTHROPIC_API_KEY;
    const isPlaceholder = !apiKey || apiKey.startsWith("your-");
    this.apiKey = isPlaceholder ? undefined : apiKey;
    this.model = opts?.model ?? process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-20241022";
    this.mockMode = opts?.mockMode ?? (process.env.AI_MOCK_MODE !== "false" || isPlaceholder);
  }

  get isMock(): boolean {
    return this.mockMode;
  }

  async summarize(username: string, metrics: VelocityMetrics): Promise<ExecutiveSummary> {
    if (this.mockMode) {
      const reviewRatio = metrics.totalPrsMerged > 0
        ? (metrics.totalReviews / metrics.totalPrsMerged).toFixed(1)
        : "0.0";
      return {
        headline: `${username} logged ${metrics.totalCommits} commits and ${metrics.totalPrsMerged} merged PRs across ${metrics.activeDays} active days.`,
        insights: [
          `Longest consecutive shipping streak: ${metrics.longestStreakDays} day(s).`,
          `Peer code review ratio: ${reviewRatio} reviews per merged PR.`,
          metrics.peakDay ? `Peak output occurred on ${metrics.peakDay.date} (weighted score ${metrics.peakDay.total}).` : "No active peak day recorded."
        ],
        recommendations: [
          metrics.totalReviews < metrics.totalPrsMerged
            ? "Increase peer review bandwidth to avoid PR queue bottlenecks."
            : "Review-to-PR balance is healthy; keep PR batch sizes compact."
        ],
        provider: "anthropic-mock",
        model: this.model
      };
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey ?? "",
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 300,
        messages: [{ role: "user", content: `Summarize GitHub metrics for ${username}: ${JSON.stringify(metrics)}` }]
      })
    });
    if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);
    const data = (await res.json()) as { content: { text: string }[] };
    return {
      headline: data.content[0].text.slice(0, 140),
      insights: [data.content[0].text],
      recommendations: [],
      provider: "anthropic",
      model: this.model
    };
  }
}
