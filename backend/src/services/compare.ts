import type { Db, ObjectId } from "mongodb";
import { collections, type Price, type Store } from "../db/collections";
import { currentPrices } from "../db/compare";
import { productRepository } from "../db/products";
import { listStoreRefs } from "../db/stores";
import { runTransaction } from "../db/transaction";
import { businessDay } from "../utils/calendar";
import { serializeStoreRef } from "./stores";

export function buildOffers(stores: readonly Pick<Store, "_id" | "name">[], prices: readonly Price[]) {
  const byStore = new Map(prices.map(price => [price.storeId.toHexString(), price]));
  return stores.map(entry => {
    const store = serializeStoreRef(entry);
    const price = byStore.get(store.id);
    return { store, priceCents: price?.priceCents ?? null, date: price?.date ?? null };
  });
}

export function summarizeAmounts(amounts: readonly { storeId: string; cents: number }[]) {
  let minCents: number | null = null;
  let maxCents: number | null = null;
  for (const { cents } of amounts) {
    if (minCents === null || cents < minCents) minCents = cents;
    if (maxCents === null || cents > maxCents) maxCents = cents;
  }
  const winnerStoreIds = amounts.filter(item => item.cents === minCents).map(item => item.storeId);
  const status = amounts.length === 0 ? "noData" : amounts.length === 1 ? "insufficient" : "sufficient";
  const savingsCents = amounts.length >= 2 && maxCents !== null && minCents !== null ? maxCents - minCents : null;
  return { minCents, maxCents, winnerStoreIds, savingsCents, status };
}

export async function compareProduct(db: Db, id: ObjectId, now: () => Date) {
  const today = businessDay(now());
  const tables = collections(db);
  const { product, stores, prices } = await runTransaction(db.client, async session => {
    const product = await productRepository(tables).get(id, session);
    const stores = await listStoreRefs(tables.stores, session);
    const prices = await currentPrices(tables.prices, [id], today, session);
    return { product, stores, prices };
  });

  const offers = buildOffers(stores, prices);
  const amounts = offers.flatMap(({ store, priceCents }) =>
    priceCents === null ? [] : [{ storeId: store.id, cents: priceCents }]);
  return { product, offers, ...summarizeAmounts(amounts) };
}
