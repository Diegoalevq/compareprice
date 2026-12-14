import { Hono, type Handler, type MiddlewareHandler } from "hono";
import type { Db } from "mongodb";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, readJson, requireMethod } from "../middleware/input";
import { itemSchema, quantitySchema } from "../schemas/lists";
import { listService } from "../services/lists";
import { AppError } from "../utils/errors";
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

  routes.all("/:id/compare", requireMethod("GET"), auth, consumer, noQuery, noBody, async (c) =>
    c.json(await lists.compare(c.get("user")._id, catalogId(c.req.param("id")))));

  routes.all("/:id/items", requireMethod("POST"), auth, consumer, noQuery, async (c) => {
    const id = catalogId(c.req.param("id"));
    const input = itemSchema.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    const { productId, quantity } = input.data;
    return c.json(await lists.addItem(c.get("user")._id, id, catalogId(productId), quantity));
  });

  const line = "/:id/items/:productId";
  routes.all(line, requireMethod("PUT", "DELETE"), auth, consumer, noQuery);
  routes.put(line, async (c) => {
    const id = catalogId(c.req.param("id"));
    const productId = catalogId(c.req.param("productId"));
    const input = quantitySchema.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    return c.json(await lists.setQuantity(c.get("user")._id, id, productId, input.data.quantity));
  });
  routes.delete(line, noBody, async (c) => {
    const id = catalogId(c.req.param("id"));
    const productId = catalogId(c.req.param("productId"));
    return c.json(await lists.removeItem(c.get("user")._id, id, productId));
  });
  return routes;
}

export function storeRankingRoute(db: Db, now: () => Date): Handler<AuthEnvironment> {
  const lists = listService(db, now);
  return async c => {
    const params = new URL(c.req.url).searchParams;
    const listId = params.get("listId");
    if (params.size !== 1 || !listId) throw new AppError("INVALID_INPUT");
    return c.json(await lists.compare(c.get("user")._id, catalogId(listId)));
  };
}
