import { Hono, type MiddlewareHandler } from "hono";
import { ObjectId, type Db } from "mongodb";
import type { Category } from "../db/collections";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, readJson, requireMethod } from "../middleware/input";
import { confirmSchema, namedSchema } from "../schemas/catalog";
import { idSchema } from "../schemas/common";
import { categoryService } from "../services/catalog";
import { AppError } from "../utils/errors";

function serializeCategory(category: Category) {
  return { id: category._id.toHexString(), name: category.name };
}

function categoryId(value: string) {
  const id = idSchema.safeParse(value);
  if (!id.success) throw new AppError("INVALID_INPUT");
  return new ObjectId(id.data);
}

async function readName(request: Request) {
  const input = namedSchema.safeParse(await readJson(request));
  if (!input.success) throw new AppError("INVALID_INPUT");
  return input.data.name;
}

function confirmation(url: string) {
  const params = new URL(url).searchParams;
  if (!params.size) return;
  const input = confirmSchema.safeParse(Object.fromEntries(params));
  if (params.size !== 2 || !input.success) throw new AppError("INVALID_INPUT");
  return input.data.revision;
}

export function categoryRoutes(db: Db, auth: MiddlewareHandler<AuthEnvironment>) {
  const routes = new Hono<AuthEnvironment>();
  const categories = categoryService(db);
  const reader = requireRole("admin", "consumer");
  const admin = requireRole("admin");

  routes.all("/", requireMethod("GET", "POST"), auth);
  routes.get("/", reader, noQuery, noBody, async (c) =>
    c.json((await categories.list()).map(serializeCategory)));
  routes.post("/", admin, noQuery, async (c) => {
    const category = await categories.create(await readName(c.req.raw));
    return c.json(serializeCategory(category), 201);
  });

  routes.all("/:id", requireMethod("GET", "PUT", "DELETE"), auth);
  routes.get("/:id", reader, noQuery, noBody, async (c) => {
    const category = await categories.get(categoryId(c.req.param("id")));
    return c.json(serializeCategory(category));
  });
  routes.put("/:id", admin, noQuery, async (c) => {
    const category = await categories.update(categoryId(c.req.param("id")), await readName(c.req.raw));
    return c.json(serializeCategory(category));
  });
  routes.delete("/:id", admin, noBody, async (c) => {
    const result = await categories.remove(categoryId(c.req.param("id")), confirmation(c.req.url));
    return c.json(result);
  });
  return routes;
}
