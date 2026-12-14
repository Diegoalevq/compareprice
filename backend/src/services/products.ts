import { ObjectId, type Db } from "mongodb";
import { collections, type Product } from "../db/collections";
import { serializePrice } from "./prices";
import { findCategory } from "../db/catalog";
import { productRepository } from "../db/products";
import { runTransaction } from "../db/transaction";
import type { ProductInput, ProductQuery } from "../schemas/catalog";
import { AppError, ConfirmationRequired } from "../utils/errors";

export function serializeProduct(product: Product) {
  const { name, categoryId, brand, unit } = product;
  return { id: product._id.toHexString(), name, categoryId: categoryId.toHexString(), brand, unit };
}

function buildProduct(input: ProductInput, _id = new ObjectId()): Product {
  return {
    ...input, _id, nameKey: input.name.trim().toLowerCase(),
    categoryId: new ObjectId(input.categoryId), revision: new ObjectId(),
  };
}

function validateName(product: Product, existing: Pick<Product, "_id" | "nameKey" | "unit">[]) {
  const { _id, nameKey, brand, unit } = product;
  if (existing.some(p => p.nameKey === nameKey && !p._id.equals(_id))) {
    throw new AppError("DUPLICATE_NAME");
  }

  for (const value of [brand, unit]) {
    if (value && !(" " + nameKey + " ").includes(" " + value.toLowerCase() + " ")) {
      throw new AppError("AMBIGUOUS_NAME");
    }
  }

  // La versión anterior del propio producto también cuenta como variante.
  const prefix = nameKey + " ";
  for (const variant of existing) {
    if (!variant.nameKey.startsWith(prefix)) continue;
    const suffix = variant.nameKey.slice(prefix.length);
    if (/^[0-9]/.test(suffix) || suffix === variant.unit?.trim().toLowerCase()) {
      throw new AppError("AMBIGUOUS_NAME");
    }
  }
}

export function productService(db: Db) {
  const tables = collections(db);
  const repo = productRepository(tables);

  async function list({ categoryId, q }: ProductQuery) {
    const candidates = await repo.list(categoryId ? new ObjectId(categoryId) : undefined);
    const term = q?.toLowerCase();
    return term ? candidates.filter(product => product.nameKey.includes(term)) : candidates;
  }

  function create(input: ProductInput) {
    return runTransaction(db.client, async (session) => {
      const product = buildProduct(input);
      await repo.touchCategory(product.categoryId, session);
      validateName(product, await repo.names(session));
      await repo.insert(product, session);
      return product;
    });
  }

  async function update(id: ObjectId, input: ProductInput) {
    const previous = await repo.get(id);
    const product = buildProduct(input, id);
    if (previous.categoryId.equals(product.categoryId)) {
      if (!await findCategory(tables.categories, product.categoryId)) throw new AppError("NOT_FOUND");
      validateName(product, await repo.names());
      await repo.replace(previous, product);
      return product;
    }

    return runTransaction(db.client, async (session) => {
      const current = await repo.get(id, session);
      if (!current.revision.equals(previous.revision)) throw new AppError("WRITE_CONFLICT");
      await repo.touchCategory(product.categoryId, session);
      validateName(product, await repo.names(session));
      await repo.replace(current, product, session);
      return product;
    });
  }

  function remove(id: ObjectId, revision?: string) {
    return runTransaction(db.client, async (session) => {
      const product = await repo.get(id, session);
      if (await repo.inList(id, session)) throw new AppError("PRODUCT_IN_LIST");
      const prices = await repo.history(id, session);
      if (revision ? !product.revision.equals(revision) : prices.length > 0) {
        throw new ConfirmationRequired(id.toHexString(), product.revision.toHexString(), prices.map(serializePrice));
      }

      await repo.remove(product, session);
      const stores = new Set(prices.map(price => price.storeId.toHexString()));
      for (const storeId of [...stores].sort()) {
        await repo.touchStore(new ObjectId(storeId), session);
      }
      if (prices.length) {
        const result = await repo.removePrices(id, session);
        if (result.deletedCount !== prices.length) throw new AppError("WRITE_CONFLICT");
      }
      return { id: id.toHexString(), deleted: true };
    });
  }

  return { list, get: repo.get, create, update, remove };
}
