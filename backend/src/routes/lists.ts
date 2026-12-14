import { Hono, type MiddlewareHandler } from "hono";
import type { Db } from "mongodb";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, requireMethod } from "../middleware/input";
import { listService } from "../services/lists";
import { catalogId, readName } from "./catalog";

export function listRoutes(db: Db, auth: MiddlewareHandler<AuthEnvironment>, now: () => Date) {
  const routes = new Hono<AuthEnvironment>();
  const lists = listService(db, now);
  const consumer = requireRole("consumer");

  routes.all("/", requireMethod("GET", "POST"), auth, consumer, noQuery);
  routes.get("/", noBody, async (c) => c.json(await lists.list(c.get("user")._id)));
  routes.post("/", async (c) => {
    const list = await lists.create(c.get("user")._id, await readName(c.req.raw));
    return c.json(list, 201);
  });

  routes.all("/:id", requireMethod("GET", "PUT", "DELETE"), auth, consumer, noQuery);
  routes.get("/:id", noBody, async (c) =>
    c.json(await lists.get(c.get("user")._id, catalogId(c.req.param("id")))));
  routes.put("/:id", async (c) => {
    const id = catalogId(c.req.param("id"));
    return c.json(await lists.rename(c.get("user")._id, id, await readName(c.req.raw)));
  });
  routes.delete("/:id", noBody, async (c) =>
    c.json(await lists.remove(c.get("user")._id, catalogId(c.req.param("id")))));
  return routes;
}
