import { ObjectId, type ClientSession } from "mongodb";
import type { DashboardQuery } from "../schemas/prices";
import type { Collections } from "./collections";
import { listStoreRefs } from "./stores";

export async function dashboardSnapshot(
  tables: Collections, query: DashboardQuery, end: string, session: ClientSession,
) {
  const { productId, categoryId, storeId, from } = query;
  const products = await tables.products.find({
    ...(productId && { _id: new ObjectId(productId) }),
    ...(categoryId && { categoryId: new ObjectId(categoryId) }),
  }, { session }).collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
  if (!products.length) return { products, stores: [], prices: [] };

  const stores = await listStoreRefs(tables.stores, session, storeId ? new ObjectId(storeId) : undefined);
  if (!stores.length) return { products, stores, prices: [] };

  const prices = await tables.prices.find({
    productId: { $in: products.map(product => product._id) },
    storeId: { $in: stores.map(store => store._id) },
    date: { ...(from && { $gte: from }), $lte: end },
  }, { session }).toArray();
  return { products, stores, prices };
}
