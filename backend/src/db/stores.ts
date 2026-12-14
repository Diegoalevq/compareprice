import { ObjectId, type ClientSession } from "mongodb";
import { AppError } from "../utils/errors";
import { catalogWriteError } from "./catalog";
import type { Collections, Store } from "./collections";

export function listStoreRefs(stores: Collections["stores"], session: ClientSession, storeId?: ObjectId) {
  return stores.find<Pick<Store, "_id" | "name">>(storeId ? { _id: storeId } : {}, {
    projection: { _id: 1, name: 1 }, session,
  }).collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
}

export function storeRepository({ stores, products, prices }: Collections) {
  function list() {
    return stores.find().collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
  }

  async function get(_id: ObjectId, session?: ClientSession) {
    const store = await stores.findOne({ _id }, { session });
    if (!store) throw new AppError("NOT_FOUND");
    return store;
  }

  async function insert(store: Store) {
    await stores.insertOne(store).catch(catalogWriteError);
  }

  async function replace(store: Store, revision: ObjectId) {
    const result = await stores.replaceOne({ _id: store._id, revision }, store).catch(catalogWriteError);
    if (!result.matchedCount) {
      await get(store._id);
      throw new AppError("WRITE_CONFLICT");
    }
  }

  function history(storeId: ObjectId, session: ClientSession) {
    return prices.find({ storeId }, { session }).sort({ date: -1, productId: 1, storeId: 1 }).toArray();
  }

  async function touchProduct(_id: ObjectId, session: ClientSession) {
    const result = await products.updateOne({ _id }, { $set: { revision: new ObjectId() } }, { session });
    if (!result.matchedCount) throw new AppError("INTERNAL_ERROR");
  }

  async function remove({ _id, revision }: Store, count: number, session: ClientSession) {
    const result = await stores.deleteOne({ _id, revision }, { session });
    if (!result.deletedCount) throw new AppError("WRITE_CONFLICT");
    if (count) {
      const deleted = await prices.deleteMany({ storeId: _id }, { session });
      if (deleted.deletedCount !== count) throw new AppError("WRITE_CONFLICT");
    }
  }

  return { list, get, insert, replace, history, touchProduct, remove };
}
