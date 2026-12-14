import type { ClientSession, ObjectId } from "mongodb";
import type { Collections, Store } from "./collections";
import { productRepository } from "./products";

export async function historySnapshot(
  tables: Collections, productId: ObjectId, storeId: ObjectId | undefined,
  from: string | undefined, to: string, session: ClientSession,
) {
  const product = await productRepository(tables).get(productId, session);
  const stores = await tables.stores.find<Pick<Store, "_id" | "name">>(storeId ? { _id: storeId } : {}, {
    projection: { _id: 1, name: 1 }, session,
  }).collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
  const prices = await tables.prices.find({
    productId, ...(storeId && { storeId }), date: { ...(from && { $gte: from }), $lte: to },
  }, { session }).toArray();
  return { product, stores, prices };
}
