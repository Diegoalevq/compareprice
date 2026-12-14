import type { IndexDescription, IndexDescriptionInfo } from "mongodb";
import type { Collections } from "./collections";

const indexes: Record<keyof Collections, IndexDescription[]> = {
  users: [
    { key: { email: 1 }, name: "uq_email", unique: true },
  ],
  categories: [
    { key: { nameKey: 1 }, name: "uq_category_name", unique: true },
  ],
  products: [
    { key: { nameKey: 1 }, name: "uq_product_name", unique: true },
    { key: { categoryId: 1 }, name: "by_category" },
  ],
  stores: [
    { key: { nameKey: 1 }, name: "uq_store_name", unique: true },
  ],
  prices: [
    { key: { productId: 1, storeId: 1, date: -1 }, name: "uq_product_store_date", unique: true },
    { key: { productId: 1, date: 1 }, name: "by_product_date" },
    { key: { storeId: 1 }, name: "by_store" },
  ],
  shoppingLists: [
    { key: { userId: 1, createdAt: -1, _id: 1 }, name: "by_owner" },
    { key: { "items.productId": 1 }, name: "by_item_product" },
  ],
};

const names = Object.keys(indexes) as (keyof Collections)[];

export async function createIndexes(db: Collections) {
  for (const name of names) {
    await db[name].createIndexes(indexes[name].map((index) => ({
      ...index,
      collation: { locale: "simple" },
    })));
  }
}

function matches(actual: IndexDescriptionInfo, expected: IndexDescription) {
  // El orden de las claves forma parte del índice compuesto.
  return actual.name === expected.name &&
    JSON.stringify(actual.key) === JSON.stringify(expected.key) &&
    !!actual.unique === !!expected.unique &&
    !actual.sparse && !actual.partialFilterExpression && actual.expireAfterSeconds === undefined &&
    (!actual.collation || actual.collation.locale === "simple");
}

export async function indexesReady(db: Collections) {
  const checks = await Promise.all(names.map(async (name) => {
    const actual = await db[name].listIndexes().toArray();
    return actual.some((index) => index.name === "_id_") &&
      indexes[name].every((expected) => actual.some((index) => matches(index, expected)));
  }));
  return checks.every(Boolean);
}
