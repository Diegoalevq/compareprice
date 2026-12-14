import { ObjectId, type Db } from "mongodb";
import { collections, type ShoppingList } from "../db/collections";
import { listRepository } from "../db/lists";
import { currentPrices } from "../db/compare";
import { listStoreRefs } from "../db/stores";
import { priceRepository } from "../db/prices";
import { runTransaction } from "../db/transaction";
import { maxQuantity } from "../schemas/lists";
import { AppError } from "../utils/errors";
import { businessDay } from "../utils/calendar";
import { buildListComparison } from "./compare";

const maxItems = 1_000;

export function serializeList(list: ShoppingList) {
  return {
    id: list._id.toHexString(),
    name: list.name,
    items: list.items.map(({ productId, quantity }) => ({
      productId: productId.toHexString(),
      quantity,
    })),
    createdAt: list.createdAt.toISOString(),
  };
}

export function listService(db: Db, now: () => Date) {
  const tables = collections(db);
  const lists = listRepository(tables.shoppingLists);
  const { touchProduct } = priceRepository(tables);
  return {
    async list(userId: ObjectId) {
      return (await lists.list(userId)).map(serializeList);
    },

    async create(userId: ObjectId, name: string) {
      const list = await lists.insert({ _id: new ObjectId(), userId, name, items: [], createdAt: now() });
      return serializeList(list);
    },

    async get(userId: ObjectId, id: ObjectId) {
      return serializeList(await lists.getOwned(userId, id));
    },

    async compare(userId: ObjectId, id: ObjectId) {
      const today = businessDay(now());
      const { list, stores, prices } = await runTransaction(db.client, async session => {
        const list = await lists.getOwned(userId, id, session);
        if (!list.items.length) return { list, stores: [], prices: [] };
        const stores = await listStoreRefs(tables.stores, session);
        const productIds = list.items.map(item => item.productId);
        const prices = await currentPrices(tables.prices, productIds, today, session);
        return { list, stores, prices };
      });
      return buildListComparison(list, stores, prices);
    },

    async rename(userId: ObjectId, id: ObjectId, name: string) {
      return serializeList(await lists.rename(userId, id, name));
    },

    addItem(userId: ObjectId, id: ObjectId, productId: ObjectId, quantity: number) {
      return runTransaction(db.client, async (session) => {
        const list = await lists.getOwned(userId, id, session);
        // La escritura de revisión hace que el alta compita con el borrado del producto.
        await touchProduct(productId, session);
        const item = list.items.find(line => line.productId.equals(productId));
        if (item) {
          if (item.quantity + quantity > maxQuantity) throw new AppError("INVALID_INPUT");
          item.quantity += quantity;
        } else {
          if (list.items.length >= maxItems) throw new AppError("INVALID_INPUT");
          list.items.push({ productId, quantity });
        }
        await lists.saveItems(list, session);
        return serializeList(list);
      });
    },

    async setQuantity(userId: ObjectId, id: ObjectId, productId: ObjectId, quantity: number) {
      return serializeList(await lists.setQuantity(userId, id, productId, quantity));
    },

    async removeItem(userId: ObjectId, id: ObjectId, productId: ObjectId) {
      return serializeList(await lists.removeItem(userId, id, productId));
    },

    async remove(userId: ObjectId, id: ObjectId) {
      await lists.remove(userId, id);
      return { id: id.toHexString(), deleted: true };
    },
  };
}
