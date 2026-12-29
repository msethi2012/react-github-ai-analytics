import { createAnalyticsApp } from "./app.ts";

const port = Number(process.env.PORT ?? 4004);
const { server } = createAnalyticsApp();
server.listen(port, () => console.log(`GitHub AI Analytics API listening on http://localhost:${port}`));
