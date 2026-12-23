import path from "node:path";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { connect, syncContent } from "./db.js";

// npm runs workspace scripts from server/, so the client sits next door.
const clientDir = path.resolve(process.cwd(), "../client/dist");
const port = Number(process.env.PORT ?? 4000);

const server = createApp(clientDir).listen(port, (error?: Error) => {
  if (error) throw error;
  console.log(`Listening on http://localhost:${port}`);
});

// The site still works without the database, so keep trying in the background.
let stopping = false;
async function start() {
  try {
    await connect();
    await syncContent();
  } catch (error) {
    if (stopping) return;
    console.error("MongoDB is not available, trying again in 10 s:", (error as Error).message);
    setTimeout(start, 10_000).unref();
  }
}
void start();

function stop() {
  stopping = true;
  server.close(() => void mongoose.disconnect().finally(() => process.exit(0)));
  server.closeIdleConnections();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
