import { ObjectId, type ClientSession } from "mongodb";
import type { Collections, Product } from "./collections";
import { catalogWriteError } from "./catalog";
import { AppError } from "../utils/errors";

export function productRepository({ categories, products, prices, shoppingLists, stores }: Collections) {
  function list(categoryId?: ObjectId) {
    return products.find(categoryId ? { categoryId } : {})
      .collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
  }

  function names(session?: ClientSession) {
    return products.find<Pick<Product, "_id" | "nameKey" | "unit">>({}, {
      session, projection: { _id: 1, nameKey: 1, unit: 1 },
    }).toArray();
  }

  async function get(_id: ObjectId, session?: ClientSession) {
    const product = await products.findOne({ _id }, { session });
    if (!product) throw new AppError("NOT_FOUND");
    return product;
  }

  async function touchCategory(_id: ObjectId, session: ClientSession) {
    const result = await categories.updateOne({ _id }, { $set: { revision: new ObjectId() } }, { session });
    if (!result.matchedCount) throw new AppError("NOT_FOUND");
  }

  async function insert(product: Product, session: ClientSession) {
    await products.insertOne(product, { session }).catch(catalogWriteError);
  }

  async function replace(previous: Product, product: Product, session?: ClientSession) {
    const { _id, categoryId, revision } = previous;
    const result = await products.replaceOne({ _id, categoryId, revision }, product, { session })
      .catch(catalogWriteError);
    if (!result.matchedCount) {
      await get(_id, session);
      throw new AppError("WRITE_CONFLICT");
    }
  }

  function inList(productId: ObjectId, session: ClientSession) {
    return shoppingLists.findOne({ "items.productId": productId }, { session, projection: { _id: 1 } });
  }

  function history(productId: ObjectId, session: ClientSession) {
    return prices.find({ productId }, { session }).sort({ date: -1, productId: 1, storeId: 1 }).toArray();
  }

  async function remove({ _id, revision }: Product, session: ClientSession) {
    const result = await products.deleteOne({ _id, revision }, { session });
    if (!result.deletedCount) throw new AppError("WRITE_CONFLICT");
  }

  async function touchStore(_id: ObjectId, session: ClientSession) {
    const result = await stores.updateOne({ _id }, { $set: { revision: new ObjectId() } }, { session });
    if (!result.matchedCount) throw new AppError("INTERNAL_ERROR");
  }

  function removePrices(productId: ObjectId, session: ClientSession) {
    return prices.deleteMany({ productId }, { session });
  }

  return { list, names, get, touchCategory, insert, replace, inList, history, remove, touchStore, removePrices };
}
