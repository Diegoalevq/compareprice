import { ObjectId, type ClientSession, type Filter, type MongoServerError } from "mongodb";
import type { PriceQuery } from "../schemas/prices";
import { AppError } from "../utils/errors";
import type { Collections, Price } from "./collections";

export function isPriceCollision(error: MongoServerError) {
  return error.code === 11000 &&
    JSON.stringify(error.keyPattern) === JSON.stringify({ productId: 1, storeId: 1, date: -1 });
}

export function priceRepository({ products, stores, prices }: Collections) {
  function list({ productId, storeId, from, to }: PriceQuery) {
    const filter: Filter<Price> = {};
    if (productId) filter.productId = new ObjectId(productId);
    if (storeId) filter.storeId = new ObjectId(storeId);
    if (from || to) filter.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
    return prices.find(filter).sort({ date: -1, productId: 1, storeId: 1 }).toArray();
  }

  async function get(_id: ObjectId, session: ClientSession) {
    const price = await prices.findOne({ _id }, { session });
    if (!price) throw new AppError("NOT_FOUND");
    return price;
  }

  async function references(session: ClientSession) {
    type Reference = { _id: ObjectId; name: string };
    const options = { session, projection: { _id: 1, name: 1 } };
    const productNames = await products.find<Reference>({}, options).toArray();
    const storeNames = await stores.find<Reference>({}, options).toArray();
    return { productNames, storeNames };
  }

  async function touchProduct(productId: ObjectId, session: ClientSession) {
    const product = await products.updateOne({ _id: productId }, { $set: { revision: new ObjectId() } }, { session });
    if (!product.matchedCount) throw new AppError("NOT_FOUND");
  }

  async function touchStore(storeId: ObjectId, session: ClientSession) {
    const store = await stores.updateOne({ _id: storeId }, { $set: { revision: new ObjectId() } }, { session });
    if (!store.matchedCount) throw new AppError("NOT_FOUND");
  }

  async function touchParents({ productId, storeId }: Pick<Price, "productId" | "storeId">, session: ClientSession) {
    await touchProduct(productId, session);
    await touchStore(storeId, session);
  }

  async function upsert({ priceCents, ...key }: Omit<Price, "_id">, session: ClientSession) {
    const result = await prices.findOneAndUpdate(key, { $set: { priceCents } }, {
      session, upsert: true, returnDocument: "after", includeResultMetadata: true,
    });
    if (!result.value || typeof result.lastErrorObject?.updatedExisting !== "boolean") {
      throw new AppError("INTERNAL_ERROR");
    }
    return { price: result.value, inserted: !result.lastErrorObject.updatedExisting };
  }

  async function update(_id: ObjectId, priceCents: number, session: ClientSession) {
    const result = await prices.updateOne({ _id }, { $set: { priceCents } }, { session });
    if (!result.matchedCount) throw new AppError("WRITE_CONFLICT");
  }

  async function remove(_id: ObjectId, session: ClientSession) {
    const result = await prices.deleteOne({ _id }, { session });
    if (!result.deletedCount) throw new AppError("WRITE_CONFLICT");
  }

  return { list, get, references, touchProduct, touchStore, touchParents, upsert, update, remove };
}
