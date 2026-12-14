import type { Db, ObjectId } from "mongodb";
import { collections, type Price, type ShoppingList, type Store } from "../db/collections";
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

export function indexCurrentPrices(prices: readonly Price[]) {
  const byStore = new Map<string, Map<string, number>>();
  for (const { storeId, productId, priceCents } of prices) {
    const key = storeId.toHexString();
    let products = byStore.get(key);
    if (!products) {
      products = new Map<string, number>();
      byStore.set(key, products);
    }
    products.set(productId.toHexString(), priceCents);
  }
  return byStore;
}

export function buildListComparison(
  list: Pick<ShoppingList, "_id" | "items">,
  stores: readonly Pick<Store, "_id" | "name">[],
  prices: readonly Price[],
) {
  const listId = list._id.toHexString();
  type StoreRef = ReturnType<typeof serializeStoreRef>;
  const ranking: { store: StoreRef; totalCents: number }[] = [];
  const incomplete: { store: StoreRef; missingProductIds: string[] }[] = [];
  if (!list.items.length) {
    return { listId, status: "empty", ranking, incomplete, winnerStoreIds: [], savingsCents: null };
  }

  const byStore = indexCurrentPrices(prices);
  for (const entry of stores) {
    const store = serializeStoreRef(entry);
    const products = byStore.get(store.id);
    const missingProductIds: string[] = [];
    // Los límites de precio, cantidad y líneas acotan la suma a 10^15 centavos.
    let totalCents = 0;
    for (const item of list.items) {
      const productId = item.productId.toHexString();
      const cents = products?.get(productId);
      if (cents === undefined) missingProductIds.push(productId);
      else totalCents += cents * item.quantity;
    }
    if (missingProductIds.length) incomplete.push({ store, missingProductIds });
    else ranking.push({ store, totalCents });
  }

  // El orden estable conserva el desempate binario por nameKey e id de listStoreRefs.
  ranking.sort((a, b) => a.totalCents - b.totalCents);
  const { winnerStoreIds, savingsCents } = summarizeAmounts(
    ranking.map(({ store, totalCents }) => ({ storeId: store.id, cents: totalCents })),
  );
  const status = ranking.length >= 2 ? "sufficient" : "insufficient";
  return { listId, status, ranking, incomplete, winnerStoreIds, savingsCents };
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
