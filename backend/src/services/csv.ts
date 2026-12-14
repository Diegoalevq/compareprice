import { ObjectId, type Db } from "mongodb";
import { collections } from "../db/collections";
import { isPriceCollision, priceRepository } from "../db/prices";
import { runTransaction } from "../db/transaction";
import { businessDay } from "../utils/calendar";
import { evaluateRows, parseCsv } from "../utils/csv";

function distinctIds(ids: ObjectId[]) {
  return [...new Set(ids.map(id => id.toHexString()))].sort();
}

export function importPrices(db: Db, file: Uint8Array, now: () => Date) {
  const rows = parseCsv(file);
  const today = businessDay(now());
  const repo = priceRepository(collections(db));

  return runTransaction(db.client, async session => {
    const { productNames, storeNames } = await repo.references(session);
    const { prices, report } = evaluateRows(rows, productNames, storeNames, today);

    for (const id of distinctIds(prices.map(price => price.productId))) {
      await repo.touchProduct(new ObjectId(id), session);
    }
    for (const id of distinctIds(prices.map(price => price.storeId))) {
      await repo.touchStore(new ObjectId(id), session);
    }
    for (const price of prices) await repo.upsert(price, session);
    return report;
  }, isPriceCollision);
}
