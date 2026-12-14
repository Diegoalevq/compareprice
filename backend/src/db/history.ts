import type { ClientSession, ObjectId } from "mongodb";
import type { Collections } from "./collections";
import { listStoreRefs } from "./stores";
import { productRepository } from "./products";

export async function historySnapshot(
  tables: Collections, productId: ObjectId, storeId: ObjectId | undefined,
  from: string | undefined, to: string, session: ClientSession,
) {
  const product = await productRepository(tables).get(productId, session);
  const stores = await listStoreRefs(tables.stores, session, storeId);
  const prices = await tables.prices.find({
    productId, ...(storeId && { storeId }), date: { ...(from && { $gte: from }), $lte: to },
  }, { session }).toArray();
  return { product, stores, prices };
}
