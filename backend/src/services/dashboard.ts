import type { Db } from "mongodb";
import { collections, type Price, type Product, type Store } from "../db/collections";
import { dashboardSnapshot } from "../db/dashboard";
import { runTransaction } from "../db/transaction";
import type { DashboardQuery } from "../schemas/prices";
import { businessDay } from "../utils/calendar";
import { AppError } from "../utils/errors";
import { summarizeAmounts } from "./compare";
import { buildSeries, groupPoints } from "./history";
import { serializeProduct } from "./products";

export function buildSummary(
  products: readonly Product[], stores: readonly Pick<Store, "_id" | "name">[], prices: readonly Price[],
) {
  if (!prices.length) return { status: "noData", totals: null, products: [] } as const;

  const groups = groupPoints(prices);
  const totals = {
    productCount: new Set(prices.map(row => row.productId.toHexString())).size,
    storeCount: new Set(prices.map(row => row.storeId.toHexString())).size,
    recordCount: prices.length,
  };
  const reports = products.map(product => {
    const series = buildSeries(product._id, stores, groups);
    const bars = series.map(({ store, points }) => {
      const last = points.at(-1);
      return { store, priceCents: last?.priceCents ?? null, date: last?.date ?? null };
    });
    const { minCents, maxCents } = summarizeAmounts(bars.flatMap(({ store, priceCents }) =>
      priceCents === null ? [] : [{ storeId: store.id, cents: priceCents }]));
    return { product: serializeProduct(product), bars, minCents, maxCents, series };
  });
  return { status: "ok", totals, products: reports } as const;
}

export async function readSummary(db: Db, query: DashboardQuery, now: () => Date) {
  const { from, to } = query;
  if (from && to && from > to) throw new AppError("INVALID_RANGE");
  const today = businessDay(now());
  const end = to && to < today ? to : today;
  if (from && from > end) return buildSummary([], [], []);
  const tables = collections(db);
  const { products, stores, prices } = await runTransaction(db.client, session =>
    dashboardSnapshot(tables, query, end, session));
  return buildSummary(products, stores, prices);
}
