import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { ActivityRepository, type DailyContribution } from "./models/activity.ts";
import { computeVelocityMetrics } from "./services/heatmapAnalytics.ts";
import { ClaudeAnalyticsClient } from "./ai/claudeClient.ts";
import { sampleContributions } from "./services/seedData.ts";

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const bufs: Buffer[] = [];
  for await (const c of req) bufs.push(Buffer.from(c));
  return bufs.length ? (JSON.parse(Buffer.concat(bufs).toString("utf8")) as Record<string, unknown>) : {};
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createAnalyticsApp() {
  const repo = new ActivityRepository();
  const claude = new ClaudeAnalyticsClient();
  repo.saveSnapshot({ username: "msethi2012", windowDays: 7, days: sampleContributions() });

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const method = req.method ?? "GET";

    try {
      if (method === "GET" && url.pathname === "/health") {
        return sendJson(res, 200, { status: "ok", mockMode: claude.isMock, trackedUsers: repo.listUsers().length });
      }
      if (method === "POST" && url.pathname === "/api/activity") {
        const body = await readJson(req);
        if (typeof body.username !== "string" || !Array.isArray(body.days)) {
          return sendJson(res, 400, { error: "username and days array are required" });
        }
        const saved = repo.saveSnapshot({
          username: body.username.trim(),
          windowDays: typeof body.windowDays === "number" ? body.windowDays : body.days.length,
          days: body.days as DailyContribution[]
        });
        return sendJson(res, 201, { username: saved.username, daysStored: saved.days.length });
      }
      if (method === "GET" && url.pathname.startsWith("/api/analytics/")) {
        const username = decodeURIComponent(url.pathname.slice("/api/analytics/".length));
        const snapshot = repo.getSnapshot(username);
        if (!snapshot) return sendJson(res, 404, { error: "user snapshot not found" });
        const metrics = computeVelocityMetrics(snapshot.days);
        const summary = await claude.summarize(snapshot.username, metrics);
        return sendJson(res, 200, { username: snapshot.username, metrics, summary });
      }
      return sendJson(res, 404, { error: "not found" });
    } catch (err) {
      return sendJson(res, 500, { error: err instanceof Error ? err.message : "server error" });
    }
  });

  return { server, repo, claude };
}
