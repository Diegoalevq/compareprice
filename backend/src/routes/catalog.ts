import { Hono, type MiddlewareHandler } from "hono";
import { ObjectId, type Db } from "mongodb";
import type { Category, Product } from "../db/collections";
import { requireRole, type AuthEnvironment } from "../middleware/auth";
import { noBody, noQuery, readJson, requireMethod } from "../middleware/input";
import { confirmSchema, namedSchema, productQuery, productSchema } from "../schemas/catalog";
import { productService } from "../services/products";
import { historyQuery } from "../schemas/prices";
import { readHistory } from "../services/history";
import { idSchema } from "../schemas/common";
import { categoryService } from "../services/catalog";
import { AppError } from "../utils/errors";

function serializeCategory(category: Category) {
  return { id: category._id.toHexString(), name: category.name };
}

export function catalogId(value: string) {
  const id = idSchema.safeParse(value);
  if (!id.success) throw new AppError("INVALID_INPUT");
  return new ObjectId(id.data);
}

export async function readName(request: Request) {
  const input = namedSchema.safeParse(await readJson(request));
  if (!input.success) throw new AppError("INVALID_INPUT");
  return input.data.name;
}

export function confirmation(url: string) {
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
    const category = await categories.get(catalogId(c.req.param("id")));
    return c.json(serializeCategory(category));
  });
  routes.put("/:id", admin, noQuery, async (c) => {
    const category = await categories.update(catalogId(c.req.param("id")), await readName(c.req.raw));
    return c.json(serializeCategory(category));
  });
  routes.delete("/:id", admin, noBody, async (c) => {
    const result = await categories.remove(catalogId(c.req.param("id")), confirmation(c.req.url));
    return c.json(result);
  });
  return routes;
}

export function serializeProduct(product: Product) {
  const { name, categoryId, brand, unit } = product;
  return { id: product._id.toHexString(), name, categoryId: categoryId.toHexString(), brand, unit };
}

async function readProduct(request: Request) {
  const input = productSchema.safeParse(await readJson(request));
  if (!input.success) throw new AppError("INVALID_INPUT");
  return input.data;
}

export function productRoutes(db: Db, auth: MiddlewareHandler<AuthEnvironment>, now: () => Date) {
  const routes = new Hono<AuthEnvironment>();
  const products = productService(db);
  const reader = requireRole("admin", "consumer");
  const admin = requireRole("admin");

  routes.all("/", requireMethod("GET", "POST"), auth);
  routes.get("/", reader, noBody, async (c) => {
    const params = new URL(c.req.url).searchParams;
    const query = productQuery.safeParse(Object.fromEntries(params));
    if (!query.success || params.size !== Object.keys(query.data).length) throw new AppError("INVALID_INPUT");
    return c.json((await products.list(query.data)).map(serializeProduct));
  });
  routes.post("/", admin, noQuery, async (c) => {
    const product = await products.create(await readProduct(c.req.raw));
    return c.json(serializeProduct(product), 201);
  });

  routes.all("/:id/history", requireMethod("GET"), auth, requireRole("consumer"), noBody, async (c) => {
    const id = catalogId(c.req.param("id"));
    const params = new URL(c.req.url).searchParams;
    const query = historyQuery.safeParse(Object.fromEntries(params));
    if (!query.success || params.size !== Object.keys(query.data).length) throw new AppError("INVALID_INPUT");
    const { product, series } = await readHistory(db, id, query.data, now);
    return c.json({ product: serializeProduct(product), series });
  });

  routes.all("/:id", requireMethod("GET", "PUT", "DELETE"), auth);
  routes.get("/:id", reader, noQuery, noBody, async (c) =>
    c.json(serializeProduct(await products.get(catalogId(c.req.param("id"))))));
  routes.put("/:id", admin, noQuery, async (c) => {
    const product = await products.update(catalogId(c.req.param("id")), await readProduct(c.req.raw));
    return c.json(serializeProduct(product));
  });
  routes.delete("/:id", admin, noBody, async (c) =>
    c.json(await products.remove(catalogId(c.req.param("id")), confirmation(c.req.url))));
  return routes;
}
