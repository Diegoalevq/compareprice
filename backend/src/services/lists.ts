import { ObjectId, type Db } from "mongodb";
import { collections, type ShoppingList } from "../db/collections";
import { listRepository } from "../db/lists";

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
  const lists = listRepository(collections(db).shoppingLists);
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

    async rename(userId: ObjectId, id: ObjectId, name: string) {
      return serializeList(await lists.rename(userId, id, name));
    },

    async remove(userId: ObjectId, id: ObjectId) {
      await lists.remove(userId, id);
      return { id: id.toHexString(), deleted: true };
    },
  };
}
