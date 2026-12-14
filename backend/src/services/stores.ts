import { ObjectId, type Db } from "mongodb";
import { collections, type Branch, type Store } from "../db/collections";
import { storeRepository } from "../db/stores";
import { runTransaction } from "../db/transaction";
import type { StoreCreate, StoreUpdate } from "../schemas/stores";
import { AppError, ConfirmationRequired } from "../utils/errors";
import { serializePrice } from "./prices";

function serializeBranch({ _id, name, address }: Branch) {
  return { id: _id.toHexString(), name, address };
}

export function serializeStoreRef({ _id, name }: Pick<Store, "_id" | "name">) {
  return { id: _id.toHexString(), name };
}

export function serializeStore(store: Store) {
  return { ...serializeStoreRef(store), revision: store.revision.toHexString(), branches: store.branches.map(serializeBranch) };
}

function buildStore({ name, branches }: StoreCreate | StoreUpdate, previous?: Store): Store {
  const available = new Set(previous?.branches.map(branch => branch._id.toHexString()));
  return {
    _id: previous?._id ?? new ObjectId(),
    name,
    nameKey: name.toLowerCase(),
    revision: new ObjectId(),
    branches: branches.map(branch => {
      const id = "id" in branch ? branch.id : undefined;
      if (id && !available.delete(id)) throw new AppError("INVALID_INPUT");
      return { _id: new ObjectId(id), name: branch.name, address: branch.address };
    }),
  };
}

export function storeService(db: Db) {
  const repo = storeRepository(collections(db));

  async function create(input: StoreCreate) {
    const store = buildStore(input);
    await repo.insert(store);
    return store;
  }

  async function update(id: ObjectId, input: StoreUpdate) {
    const previous = await repo.get(id);
    if (!previous.revision.equals(input.revision)) throw new AppError("WRITE_CONFLICT");
    const store = buildStore(input, previous);
    await repo.replace(store, previous.revision);
    return store;
  }

  function remove(id: ObjectId, revision?: string) {
    return runTransaction(db.client, async session => {
      const store = await repo.get(id, session);
      const prices = await repo.history(id, session);
      const hasDependencies = prices.length > 0 || store.branches.length > 0;
      if (revision ? !store.revision.equals(revision) : hasDependencies) {
        throw new ConfirmationRequired(
          id.toHexString(), store.revision.toHexString(), prices.map(serializePrice), store.branches.map(serializeBranch),
        );
      }

      // Mantener el mismo orden de escritura que la baja de productos.
      const products = new Set(prices.map(price => price.productId.toHexString()));
      for (const productId of [...products].sort()) {
        await repo.touchProduct(new ObjectId(productId), session);
      }
      await repo.remove(store, prices.length, session);
      return { id: id.toHexString(), deleted: true };
    });
  }

  return { list: repo.list, get: repo.get, create, update, remove };
}
