import { ObjectId } from "mongodb";
import { namedSchema, productSchema } from "../schemas/catalog";
import { priceInput } from "../schemas/prices";
import { storeCreate } from "../schemas/stores";
import { adminId, type SeedData } from "./data";

export class SeedDataError extends Error {}

function check(valid: boolean) {
  if (!valid) throw new SeedDataError();
}

export function validateSeedData({ categories, stores, products, prices }: SeedData, today: string) {
  check(categories.length === 5 && products.length === 30 && stores.length === 3 && prices.length === 499);
  const ids = new Set<string>();
  function unique(id: ObjectId) {
    check(id instanceof ObjectId && !ids.has(id.toHexString()));
    ids.add(id.toHexString());
  }
  unique(adminId);
  for (const entries of [categories, stores, products]) {
    const names = new Set<string>();
    for (const entry of entries) {
      unique(entry._id);
      check(entry.revision instanceof ObjectId);
      check(entry.name === entry.name.trim() && entry.nameKey === entry.name.toLowerCase());
      check(!names.has(entry.nameKey));
      names.add(entry.nameKey);
    }
  }
  for (const { _id, name } of categories) {
    check(namedSchema.safeParse({ name }).success);
    check(products.filter(p => p.categoryId.equals(_id)).length === 6);
  }
  for (const { name, brand, unit, categoryId } of products) {
    check(categoryId instanceof ObjectId && categories.some(c => c._id.equals(categoryId)));
    check(productSchema.safeParse({ name, brand, unit, categoryId: categoryId.toHexString() }).success);
    check(!!brand && !!unit && name.endsWith(` ${brand} ${unit}`));
  }
  for (const { name, branches } of stores) {
    const locations = branches.map(({ _id, name, address }) => {
      unique(_id);
      return { name, address };
    });
    check(locations.length > 0 && storeCreate.safeParse({ name, branches: locations }).success);
  }

  const keys = new Set<string>();
  for (const { _id, productId, storeId, date, priceCents } of prices) {
    unique(_id);
    check(productId instanceof ObjectId && products.some(p => p._id.equals(productId)));
    check(storeId instanceof ObjectId && stores.some(s => s._id.equals(storeId)));
    check(priceInput.safeParse({
      productId: productId.toHexString(), storeId: storeId.toHexString(), date, priceCents,
    }).success);
    check(date >= "2025-01-01" && date <= "2025-06-30" && date <= today);
    const key = `${productId}:${storeId}:${date}`;
    check(!keys.has(key));
    keys.add(key);
  }

  let monthly = 0;
  let single = 0;
  const trends = new Set<number>();
  const latest = products.map(product => stores.map(store => {
    const rows = prices.filter(p => p.productId.equals(product._id) && p.storeId.equals(store._id))
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!rows.length) return null;
    if (rows.length === 1) single++;
    if (new Set(rows.map(p => p.date.slice(0, 7))).size === 6) monthly++;
    const last = rows.at(-1)!.priceCents;
    if (rows.length > 1) trends.add(Math.sign(last - rows[0]!.priceCents));
    return last;
  }));
  check(monthly > products.length * stores.length / 2 && single > 0 && trends.size === 3);
  const complete = latest.filter(row => row.every(v => v !== null));
  check(complete.length >= 10);
  check(complete.some(([a, b, c]) => a === b && b === c));
  check(complete.some(([a, b, c]) => a === b && a! < c!));
  check(latest.some(row => row.every(v => v === null)));
  check(latest.some(row => row.filter(v => v !== null).length === 1));

  const rice = latest[products.findIndex(p => p.name.startsWith("Arroz "))];
  const milk = latest[products.findIndex(p => p.name.startsWith("Leche "))];
  check(rice?.[0] === 10 && rice[1] === 10 && rice[2] === 5);
  check(milk?.[0] === 10 && milk[1] === 11 && milk[2] === null);
}
