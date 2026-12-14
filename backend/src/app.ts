import { Hono } from "hono";
import type { Db } from "mongodb";
import { collections } from "./db/collections";
import { isReady } from "./db/mongo";
import { cors } from "./middleware/cors";
import { noQuery, requireMethod } from "./middleware/input";
import { rateLimit, type Environment } from "./middleware/limits";
import { registerRoute } from "./routes/auth";
import { healthRoute } from "./routes/health";
import { AppError, errorResponse } from "./utils/errors";

interface Dependencies {
  db: Db;
  corsOrigin: string;
  now?: () => Date;
}

export function createApp({ db, corsOrigin, now = () => new Date() }: Dependencies) {
  const app = new Hono<Environment>();
  app.onError(errorResponse);
  app.notFound((c) => errorResponse(new AppError("NOT_FOUND"), c));
  app.use(cors(corsOrigin), rateLimit(now));
  app.all("/api/health", requireMethod("GET"), noQuery, healthRoute(() => isReady(db)));
  app.all("/api/auth/register", requireMethod("POST"), noQuery, registerRoute(collections(db).users, now));
  return app;
}
