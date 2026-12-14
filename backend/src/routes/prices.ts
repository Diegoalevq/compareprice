import { Hono, type MiddlewareHandler } from "hono";
import type { Db } from "mongodb";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, readJson, requireMethod } from "../middleware/input";
import { priceInput, priceQuery, priceUpdate } from "../schemas/prices";
import { priceService, serializePrice } from "../services/prices";
import { AppError } from "../utils/errors";
import { catalogId } from "./catalog";
import { readCsvFile } from "../middleware/multipart";
import { importPrices } from "../services/csv";

export function priceRoutes(db: Db, auth: MiddlewareHandler<AuthEnvironment>, now: () => Date) {
  const routes = new Hono<AuthEnvironment>();
  const prices = priceService(db, now);
  const admin = requireRole("admin");

  routes.all("/", requireMethod("GET", "POST"), auth, admin);
  routes.get("/", noBody, async (c) => {
    const params = new URL(c.req.url).searchParams;
    const query = priceQuery.safeParse(Object.fromEntries(params));
    if (!query.success || params.size !== Object.keys(query.data).length) throw new AppError("INVALID_INPUT");
    return c.json((await prices.list(query.data)).map(serializePrice));
  });
  routes.post("/", noQuery, async (c) => {
    const input = priceInput.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    const { price, inserted } = await prices.save(input.data);
    return c.json(serializePrice(price), inserted ? 201 : 200);
  });

  routes.all("/import", requireMethod("POST"), auth, admin, noQuery, async (c) => {
    const file = await readCsvFile(c.req.raw);
    return c.json(await importPrices(db, file, now));
  });

  routes.all("/:id", requireMethod("PUT", "DELETE"), auth, admin);
  routes.put("/:id", noQuery, async (c) => {
    const id = catalogId(c.req.param("id"));
    const input = priceUpdate.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    return c.json(serializePrice(await prices.update(id, input.data.priceCents)));
  });
  routes.delete("/:id", noQuery, noBody, async (c) =>
    c.json(await prices.remove(catalogId(c.req.param("id")))));
  return routes;
}
