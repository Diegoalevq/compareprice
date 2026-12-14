import { Hono } from "hono";
import type { Db } from "mongodb";
import { collections } from "./db/collections";
import { isReady } from "./db/mongo";
import { authenticate, requireRole } from "./middleware/auth";
import { cors } from "./middleware/cors";
import { noBody, noQuery, requireMethod } from "./middleware/input";
import { rateLimit, type Environment } from "./middleware/limits";
import { loginRoute, meRoute, registerRoute } from "./routes/auth";
import { categoryRoutes, productRoutes } from "./routes/catalog";
import { storeRoutes } from "./routes/stores";
import { priceRoutes } from "./routes/prices";
import { compareRoute } from "./routes/compare";
import { dashboardRoute } from "./routes/dashboard";
import { listRoutes, storeRankingRoute } from "./routes/lists";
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
  const auth = authenticate(users, now, jwt);
  const app = new Hono<Environment>();
  app.onError(errorResponse);
  app.notFound((c) => errorResponse(new AppError("NOT_FOUND"), c));
  app.use(cors(corsOrigin), rateLimit(now));
  app.all("/api/health", requireMethod("GET"), noQuery, noBody, healthRoute(() => isReady(db)));
  app.all("/api/auth/register", requireMethod("POST"), noQuery, registerRoute(users, now));
  app.all("/api/auth/login", requireMethod("POST"), noQuery, loginRoute(users, now, jwt));
  app.all(
    "/api/auth/me",
    requireMethod("GET"),
    auth,
    requireRole("admin", "consumer"),
    noQuery,
    noBody,
    meRoute,
  );
  app.route("/api/categories", categoryRoutes(db, auth));
  app.route("/api/products", productRoutes(db, auth, now));
  app.route("/api/stores", storeRoutes(db, auth));
  app.route("/api/prices", priceRoutes(db, auth, now));
  app.route("/api/lists", listRoutes(db, auth, now));
  app.all(
    "/api/dashboard/summary",
    requireMethod("GET"),
    auth,
    requireRole("consumer"),
    noBody,
    dashboardRoute(db, now, "summary"),
  );
  app.all(
    "/api/dashboard/top-changes",
    requireMethod("GET"),
    auth,
    requireRole("consumer"),
    noBody,
    dashboardRoute(db, now, "top-changes"),
  );
  app.all(
    "/api/dashboard/store-ranking",
    requireMethod("GET"),
    auth,
    requireRole("consumer"),
    noBody,
    storeRankingRoute(db, now),
  );
  app.all(
    "/api/compare/:productId",
    requireMethod("GET"),
    auth,
    requireRole("consumer"),
    noQuery,
    noBody,
    compareRoute(db, now),
  );
  return app;
}
