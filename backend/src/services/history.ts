import { ObjectId, type Db } from "mongodb";
import { collections, type Price, type Store } from "../db/collections";
import { historySnapshot } from "../db/history";
import { runTransaction } from "../db/transaction";
import type { HistoryQuery } from "../schemas/prices";
import { businessDay } from "../utils/calendar";
import { AppError } from "../utils/errors";
import { serializeStoreRef } from "./stores";

type Point = Pick<Price, "date" | "priceCents">;

export function changePercent(first: number, last: number) {
  const delta = BigInt(last) - BigInt(first);
  const divisor = BigInt(first);
  const magnitude = (delta < 0n ? -delta : delta) * 10_000n;
  const rounded = magnitude / divisor + (2n * (magnitude % divisor) >= divisor ? 1n : 0n);
  return Number(delta < 0n ? -rounded : rounded) / 100;
}

function pairKey(productId: ObjectId, storeId: ObjectId) {
  return productId.toHexString() + ":" + storeId.toHexString();
}

export function groupPoints(prices: readonly Omit<Price, "_id">[]) {
  const groups = new Map<string, Point[]>();
  for (const { productId, storeId, date, priceCents } of prices) {
    const key = pairKey(productId, storeId);
    const points = groups.get(key) ?? [];
    points.push({ date, priceCents });
    groups.set(key, points);
  }
  return groups;
}

export function summarizePoints(observations: readonly Point[]) {
  const points = observations.toSorted((a, b) => a.date.localeCompare(b.date));
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return { points, changePercent: null, status: "noData" } as const;
  if (points.length === 1) return { points, changePercent: null, status: "insufficient" } as const;
  return { points, changePercent: changePercent(first.priceCents, last.priceCents), status: "sufficient" } as const;
}

export function buildSeries(
  id: ObjectId, stores: readonly Pick<Store, "_id" | "name">[], groups: ReadonlyMap<string, Point[]>,
) {
  return stores.map(entry => {
    const store = serializeStoreRef(entry);
    const points = groups.get(pairKey(id, entry._id)) ?? [];
    return { store, ...summarizePoints(points) };
  });
}

export async function readHistory(db: Db, id: ObjectId, query: HistoryQuery, now: () => Date) {
  const { from, to, storeId } = query;
  if (from && to && from > to) throw new AppError("INVALID_RANGE");
  const today = businessDay(now());
  const end = to && to < today ? to : today;
  const selected = storeId ? new ObjectId(storeId) : undefined;
  const tables = collections(db);
  const { product, stores, prices } = await runTransaction(db.client, session =>
    historySnapshot(tables, id, selected, from, end, session));
  return { product, series: buildSeries(id, stores, groupPoints(prices)) };
}
