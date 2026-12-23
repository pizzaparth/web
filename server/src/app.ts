import { existsSync } from "node:fs";
import path from "node:path";
import compression from "compression";
import express, { type ErrorRequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";
import { projects } from "../../shared/content.js";
import { Message, Site } from "./db.js";

const note = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(200).pipe(z.email()),
  message: z.string().trim().min(10).max(4000),
  website: z.string().optional(),
});

const PAGES = new Set([
  "/",
  "/projects",
  "/project",
  "/about",
  "/contact",
  ...projects.map((p) => `/projects/${p.slug}`),
]);

export function createApp(clientDir: string) {
  const app = express();
  // Behind a hosting proxy, set TRUST_PROXY=1 so rate limits see real visitors.
  app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 0));
  app.use(
    helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }),
    compression(),
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/content", async (_req, res) => {
    const site = await Site.findById("site").lean();
    if (!site) {
      res.status(404).json({ error: "No content yet" });
      return;
    }
    res.set("Cache-Control", "public, max-age=60").json(site.content);
  });

  app.post(
    "/api/messages",
    rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false }),
    express.json({ limit: "20kb" }),
    async (req, res) => {
      const parsed = note.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Check your name, email and message" });
        return;
      }
      const { website, ...message } = parsed.data;
      // Only bots fill in the hidden field. Answer as usual and store nothing.
      if (!website) await Message.create(message);
      res.status(201).json({ ok: true });
    },
  );

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  if (existsSync(clientDir)) {
    app.use(
      "/assets",
      express.static(path.join(clientDir, "assets"), {
        immutable: true,
        maxAge: "1y",
        fallthrough: false,
      }),
    );
    app.use(express.static(clientDir, { index: false, maxAge: "1h" }));
    app.get("/{*page}", (req, res) => {
      const page = req.path.replace(/(.)\/+$/, "$1");
      res
        .status(PAGES.has(page) ? 200 : 404)
        .set("Cache-Control", "no-cache")
        .sendFile(path.join(clientDir, "index.html"), { cacheControl: false });
    });
  }

  const onError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    const status = Number(error.status) || 503;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? "Try again later" : "Bad request" });
  };
  app.use(onError);
  return app;
}
