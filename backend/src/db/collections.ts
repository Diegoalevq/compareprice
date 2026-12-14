import type { Db, ObjectId } from "mongodb";

export interface User {
  _id: ObjectId;
  name: string | null;
  email: string;
  passwordHash: string;
  role: "admin" | "consumer";
  createdAt: Date;
}

interface CatalogEntry {
  _id: ObjectId;
  name: string;
  nameKey: string;
  revision: ObjectId;
}

export type Category = CatalogEntry;

export interface Product extends CatalogEntry {
  brand?: string;
  unit?: string;
  categoryId: ObjectId;
}

export interface Branch {
  _id: ObjectId;
  name: string;
  address: string;
}

export interface Store extends CatalogEntry {
  branches: Branch[];
}

export interface Price {
  _id: ObjectId;
  productId: ObjectId;
  storeId: ObjectId;
  priceCents: number;
  date: string;
}

interface Item {
  productId: ObjectId;
  quantity: number;
}

export interface ShoppingList {
  _id: ObjectId;
  userId: ObjectId;
  name: string;
  items: Item[];
  createdAt: Date;
}

export function collections(db: Db) {
  return {
    users: db.collection<User>("users"),
    categories: db.collection<Category>("categories"),
    products: db.collection<Product>("products"),
    stores: db.collection<Store>("stores"),
    prices: db.collection<Price>("prices"),
    shoppingLists: db.collection<ShoppingList>("shoppingLists"),
  };
}

export type Collections = ReturnType<typeof collections>;
