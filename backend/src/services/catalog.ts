import { ObjectId, type ClientSession, type Db } from "mongodb";
import * as catalog from "../db/catalog";
import { collections, type Category } from "../db/collections";
import { runTransaction } from "../db/transaction";
import { AppError, ConfirmationRequired } from "../utils/errors";

function categoryFields(name: string) {
  return { name, nameKey: name.trim().toLowerCase(), revision: new ObjectId() };
}

export function categoryService(db: Db) {
  const { categories, products } = collections(db);

  async function get(id: ObjectId, session?: ClientSession) {
    const category = await catalog.findCategory(categories, id, session);
    if (!category) throw new AppError("NOT_FOUND");
    return category;
  }

  async function create(name: string) {
    const category: Category = { _id: new ObjectId(), ...categoryFields(name) };
    await catalog.insertCategory(categories, category);
    return category;
  }

  async function update(id: ObjectId, name: string) {
    const category = await catalog.updateCategory(categories, id, categoryFields(name));
    if (!category) throw new AppError("NOT_FOUND");
    return category;
  }

  function remove(id: ObjectId, revision?: string) {
    return runTransaction(db.client, async (session) => {
      const category = await get(id, session);
      // HU-05 debe renovar la revisión de la categoría destino en la transacción del producto.
      if (await catalog.findCategoryProduct(products, id, session)) {
        throw new AppError("CATEGORY_IN_USE");
      }
      if (revision && !category.revision.equals(revision)) {
        throw new ConfirmationRequired(id.toHexString(), category.revision.toHexString());
      }
      const result = await catalog.deleteCategory(categories, category, session);
      if (!result.deletedCount) throw new AppError("WRITE_CONFLICT");
      return { id: id.toHexString(), deleted: true };
    });
  }

  return { list: () => catalog.listCategories(categories), get, create, update, remove };
}
