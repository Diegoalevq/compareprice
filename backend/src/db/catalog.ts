import { MongoServerError, type ClientSession, type ObjectId } from "mongodb";
import { AppError } from "../utils/errors";
import type { Category, Collections } from "./collections";

type Categories = Collections["categories"];

export function listCategories(categories: Categories) {
  return categories.find().collation({ locale: "simple" }).sort({ nameKey: 1, _id: 1 }).toArray();
}

export function findCategory(categories: Categories, _id: ObjectId, session?: ClientSession) {
  return categories.findOne({ _id }, { session });
}

export function catalogWriteError(error: unknown): never {
  if (error instanceof MongoServerError) {
    if (error.hasErrorLabel("TransientTransactionError")) throw error;
    if (error.code === 11000 && error.keyPattern?.nameKey === 1 &&
        Object.keys(error.keyPattern).length === 1) {
      throw new AppError("DUPLICATE_NAME");
    }
    if (error.code === 112) throw new AppError("WRITE_CONFLICT");
  }
  throw error;
}

export async function insertCategory(categories: Categories, category: Category) {
  await categories.insertOne(category).catch(catalogWriteError);
}

export function updateCategory(categories: Categories, _id: ObjectId, changes: Omit<Category, "_id">) {
  return categories.findOneAndUpdate({ _id }, { $set: changes }, { returnDocument: "after" })
    .catch(catalogWriteError);
}

export function findCategoryProduct(products: Collections["products"], categoryId: ObjectId, session: ClientSession) {
  return products.findOne({ categoryId }, { projection: { _id: 1 }, session });
}

export function deleteCategory(categories: Categories, { _id, revision }: Category, session: ClientSession) {
  return categories.deleteOne({ _id, revision }, { session });
}
