import { Hono } from "hono";
import type { Db } from "mongodb";
import { collections } from "./db/collections";
import { isReady } from "./db/mongo";
import { cors } from "./middleware/cors";
import { noQuery, requireMethod } from "./middleware/input";
import { rateLimit, type Environment } from "./middleware/limits";
import { loginRoute, registerRoute } from "./routes/auth";
import type { JwtConfig } from "./utils/jwt";
import { healthRoute } from "./routes/health";
import { AppError, errorResponse } from "./utils/errors";

interface Dependencies {
  db: Db;
  jwt: JwtConfig;
  corsOrigin: string;
  now?: () => Date;
}

export function createApp({ db, corsOrigin, jwt, now = () => new Date() }: Dependencies) {
  const { users } = collections(db);
  const app = new Hono<Environment>();
  app.onError(errorResponse);
  app.notFound((c) => errorResponse(new AppError("NOT_FOUND"), c));
  app.use(cors(corsOrigin), rateLimit(now));
  app.all("/api/health", requireMethod("GET"), noQuery, healthRoute(() => isReady(db)));
  app.all("/api/auth/register", requireMethod("POST"), noQuery, registerRoute(users, now));
  app.all("/api/auth/login", requireMethod("POST"), noQuery, loginRoute(users, now, jwt));
  return app;
}
