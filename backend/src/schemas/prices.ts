import { z } from "zod";
import { idSchema } from "./common";

export const priceCents = z.int().min(1).max(100_000_000);
export const day = z.iso.date().refine(value => !value.startsWith("0000"));
export const range = z.strictObject({ from: day.optional(), to: day.optional() });
export const historyQuery = range.extend({ storeId: idSchema.optional() });
export type HistoryQuery = z.infer<typeof historyQuery>;

export const priceQuery = range.extend({
  productId: idSchema.optional(),
  storeId: idSchema.optional(),
});

export const dashboardQuery = priceQuery.extend({ categoryId: idSchema.optional() });
export type DashboardQuery = z.infer<typeof dashboardQuery>;

export const priceUpdate = z.strictObject({ priceCents });
export const priceInput = priceUpdate.extend({ productId: idSchema, storeId: idSchema, date: day });

export type PriceInput = z.infer<typeof priceInput>;
export type PriceQuery = z.infer<typeof priceQuery>;
