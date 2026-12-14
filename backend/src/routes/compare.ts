import type { Handler } from "hono";
import type { Db } from "mongodb";
import type { AuthEnvironment } from "../middleware/auth";
import { compareProduct } from "../services/compare";
import { serializeProduct } from "../services/products";
import { catalogId } from "./catalog";

export function compareRoute(db: Db, now: () => Date): Handler<AuthEnvironment, "/api/compare/:productId"> {
  return async c => {
    const id = catalogId(c.req.param("productId"));
    const { product, ...comparison } = await compareProduct(db, id, now);
    return c.json({ product: serializeProduct(product), ...comparison });
  };
}
