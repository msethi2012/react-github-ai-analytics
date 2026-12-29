# React GitHub AI Analytics

**MERN stack** (MongoDB, Express, React 18 TypeScript, Node.js) engineering velocity dashboard featuring a GitHub-style SVG activity heatmap and **Anthropic Claude** executive sprint summaries, with deterministic offline mock mode.

## Architecture

```mermaid
flowchart LR
  UI[React 18 SVG Heatmap UI] -->|REST| API[Node / Express API]
  API --> STORE[(MongoDB / Snapshot Store)]
  API --> CALC[Velocity & Streak Engine]
  CALC --> CLAUDE[Anthropic Claude Client / Mock]
```

## Quickstart

```bash
cp .env.example .env
npm test
npm start
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API health, mock mode flag, and tracked user count |
| `POST` | `/api/activity` | Store a daily contribution snapshot for a GitHub user |
| `GET` | `/api/analytics/:username` | Compute heatmap cells, streak metrics, and Claude executive summary |

## Test Results

- **Suite:** `npm test` (`node --test tests/*.test.ts`)
- **Result:** **2/2 tests passing** (heatmap intensity & streak metrics + live HTTP ingest and Anthropic Claude mock summary)

## License

MIT — see [LICENSE](./LICENSE).
