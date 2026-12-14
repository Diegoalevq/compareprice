import { ObjectId, type Db } from "mongodb";
import { collections, type Price } from "../db/collections";
import { isPriceCollision, priceRepository } from "../db/prices";
import { runTransaction } from "../db/transaction";
import type { PriceInput, PriceQuery } from "../schemas/prices";
import { businessDay } from "../utils/calendar";
import { AppError } from "../utils/errors";

export function serializePrice(price: Price) {
  return {
    id: price._id.toHexString(), productId: price.productId.toHexString(),
    storeId: price.storeId.toHexString(), priceCents: price.priceCents, date: price.date,
  };
}

export function priceService(db: Db, now: () => Date) {
  const repo = priceRepository(collections(db));

  function list(query: PriceQuery) {
    if (query.from && query.to && query.from > query.to) throw new AppError("INVALID_RANGE");
    return repo.list(query);
  }

  function save(input: PriceInput) {
    if (input.date > businessDay(now())) throw new AppError("INVALID_INPUT");
    const price = { ...input, productId: new ObjectId(input.productId), storeId: new ObjectId(input.storeId) };
    return runTransaction(db.client, async session => {
      await repo.touchParents(price, session);
      return repo.upsert(price, session);
    }, isPriceCollision);
  }

  function update(id: ObjectId, priceCents: number) {
    return runTransaction(db.client, async session => {
      const price = await repo.get(id, session);
      await repo.touchParents(price, session);
      await repo.update(id, priceCents, session);
      return { ...price, priceCents };
    });
  }

  function remove(id: ObjectId) {
    return runTransaction(db.client, async session => {
      const price = await repo.get(id, session);
      await repo.touchParents(price, session);
      await repo.remove(id, session);
      return { id: id.toHexString(), deleted: true };
    });
  }

  return { list, save, update, remove };
}
