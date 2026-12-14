import { Hono, type MiddlewareHandler } from "hono";
import type { Db } from "mongodb";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, readJson, requireMethod } from "../middleware/input";
import { storeCreate, storeUpdate } from "../schemas/stores";
import { serializeStore, storeService } from "../services/stores";
import { AppError } from "../utils/errors";
import { catalogId, confirmation } from "./catalog";

export function storeRoutes(db: Db, auth: MiddlewareHandler<AuthEnvironment>) {
  const routes = new Hono<AuthEnvironment>();
  const stores = storeService(db);
  const reader = requireRole("admin", "consumer");
  const admin = requireRole("admin");

  routes.all("/", requireMethod("GET", "POST"), auth);
  routes.get("/", reader, noQuery, noBody, async (c) =>
    c.json((await stores.list()).map(serializeStore)));
  routes.post("/", admin, noQuery, async (c) => {
    const input = storeCreate.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    return c.json(serializeStore(await stores.create(input.data)), 201);
  });

  routes.all("/:id", requireMethod("GET", "PUT", "DELETE"), auth);
  routes.get("/:id", reader, noQuery, noBody, async (c) =>
    c.json(serializeStore(await stores.get(catalogId(c.req.param("id"))))));
  routes.put("/:id", admin, noQuery, async (c) => {
    const id = catalogId(c.req.param("id"));
    const input = storeUpdate.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    return c.json(serializeStore(await stores.update(id, input.data)));
  });
  routes.delete("/:id", admin, noBody, async (c) =>
    c.json(await stores.remove(catalogId(c.req.param("id")), confirmation(c.req.url))));
  return routes;
}
