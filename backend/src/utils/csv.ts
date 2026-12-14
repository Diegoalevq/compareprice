import type { ObjectId } from "mongodb";
import type { Price } from "../db/collections";
import { day, priceCents } from "../schemas/prices";
import { AppError } from "./errors";

const header = "producto,supermercado,precio,fecha";
type Reference = { _id: ObjectId; name: string };
type Reason = "INVALID_ROW" | "UNKNOWN_PRODUCT" | "AMBIGUOUS_PRODUCT" | "UNKNOWN_STORE" |
  "AMBIGUOUS_STORE" | "INVALID_PRICE" | "INVALID_DATE" | "FUTURE_DATE";

export function parseRow(line: string) {
  if (/[\r\n]/.test(line)) return null;
  const fields: string[] = [];
  let start = 0;
  while (fields.length < 4) {
    let end = start;
    let value: string;
    if (line[start] === '"') {
      end++;
      while (true) {
        end = line.indexOf('"', end);
        if (end === -1) return null;
        if (line[end + 1] !== '"') break;
        end += 2;
      }
      value = line.slice(start + 1, end).replaceAll('""', '"');
      end++;
    } else {
      end = line.indexOf(",", start);
      if (end === -1) end = line.length;
      value = line.slice(start, end);
      if (value.includes('"')) return null;
    }
    value = value.trim();
    if (!value) return null;
    fields.push(value);
    if (end === line.length) break;
    if (line[end] !== "," || fields.length === 4) return null;
    start = end + 1;
  }
  const [product, store, amount, date] = fields;
  return product && store && amount && date ? { product, store, amount, date } : null;
}

export function parseCsv(bytes: Uint8Array) {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new AppError("INVALID_CSV");
  }
  // Quitar solo el terminador final. Limitar también el número de fragmentos en memoria.
  const lines = text.replace(/\r?\n$/, "").split(/\r?\n/, 1002);
  if (lines.length > 1001) throw new AppError("TOO_LARGE");
  if (lines.length < 2 || lines[0] !== header) throw new AppError("INVALID_CSV");
  return lines.slice(1).map(parseRow);
}

export function parseCents(text: string) {
  const value = text.trim();
  if (!/^[0-9]+(?:[.][0-9]{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const digits = (whole + fraction.padEnd(2, "0")).replace(/^0+/, "");
  if (!digits || digits.length > 9) return null;
  const cents = BigInt(digits);
  if (cents < 1n || cents > 100_000_000n) return null;
  return priceCents.parse(Number(cents));
}

function byName(entries: Reference[]) {
  const names = new Map<string, ObjectId | null>();
  for (const entry of entries) {
    const key = entry.name.trim();
    names.set(key, names.has(key) ? null : entry._id);
  }
  return names;
}

export function evaluateRows(
  rows: ReturnType<typeof parseCsv>, products: Reference[], stores: Reference[], today: string,
) {
  const productIds = byName(products);
  const storeIds = byName(stores);
  const prices: Omit<Price, "_id">[] = [];
  const errors: { row: number; reason: Reason }[] = [];

  rows.forEach((input, index) => {
    const reject = (reason: Reason) => errors.push({ row: index + 2, reason });
    if (!input) return reject("INVALID_ROW");
    const productId = productIds.get(input.product);
    if (!productId) return reject(productId === null ? "AMBIGUOUS_PRODUCT" : "UNKNOWN_PRODUCT");
    const storeId = storeIds.get(input.store);
    if (!storeId) return reject(storeId === null ? "AMBIGUOUS_STORE" : "UNKNOWN_STORE");
    const amount = parseCents(input.amount);
    if (amount === null) return reject("INVALID_PRICE");
    if (!day.safeParse(input.date).success) return reject("INVALID_DATE");
    if (input.date > today) return reject("FUTURE_DATE");
    prices.push({ productId, storeId, priceCents: amount, date: input.date });
  });

  const report = { processed: rows.length, accepted: prices.length, rejected: errors.length, errors };
  return { prices, report };
}
