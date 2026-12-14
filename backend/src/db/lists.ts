import type { ClientSession, ObjectId } from "mongodb";
import { AppError } from "../utils/errors";
import type { Collections, ShoppingList } from "./collections";

function requireList(list: ShoppingList | null) {
  if (!list) throw new AppError("NOT_FOUND");
  return list;
}

export function listRepository(lists: Collections["shoppingLists"]) {
  return {
    list(userId: ObjectId) {
      return lists.find({ userId }).sort({ createdAt: -1, _id: 1 }).toArray();
    },

    async getOwned(userId: ObjectId, id: ObjectId, session?: ClientSession) {
      return requireList(await lists.findOne({ _id: id, userId }, { session }));
    },

    async insert(list: ShoppingList) {
      await lists.insertOne(list);
      return list;
    },

    async rename(userId: ObjectId, id: ObjectId, name: string) {
      const updated = await lists.findOneAndUpdate(
        { _id: id, userId },
        { $set: { name } },
        { returnDocument: "after" },
      );
      return requireList(updated);
    },

    async saveItems({ _id, userId, items }: ShoppingList, session: ClientSession) {
      const result = await lists.updateOne({ _id, userId }, { $set: { items } }, { session });
      if (!result.matchedCount) throw new AppError("NOT_FOUND");
    },

    async setQuantity(userId: ObjectId, id: ObjectId, productId: ObjectId, quantity: number) {
      return requireList(await lists.findOneAndUpdate(
        { _id: id, userId, "items.productId": productId },
        { $set: { "items.$.quantity": quantity } },
        { returnDocument: "after" },
      ));
    },

    async removeItem(userId: ObjectId, id: ObjectId, productId: ObjectId) {
      return requireList(await lists.findOneAndUpdate(
        { _id: id, userId, "items.productId": productId },
        { $pull: { items: { productId } } },
        { returnDocument: "after" },
      ));
    },

    async remove(userId: ObjectId, id: ObjectId) {
      const result = await lists.deleteOne({ _id: id, userId });
      if (!result.deletedCount) throw new AppError("NOT_FOUND");
    },
  };
}
