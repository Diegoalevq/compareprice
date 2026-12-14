import { z } from "zod";
import { idSchema, lengthBetween, nameSchema } from "./common";

export function catalogText(max: number) {
  return z.string().regex(/^\P{Cc}*$/u).trim().refine(lengthBetween(1, max));
}

export const productSchema = z.strictObject({
  name: catalogText(180),
  categoryId: idSchema,
  brand: catalogText(80).optional(),
  unit: catalogText(60).optional(),
});

export const productQuery = z.strictObject({
  q: z.string().regex(/^\P{Cc}*$/u).trim().refine(lengthBetween(0, 180)).optional(),
  categoryId: idSchema.optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductQuery = z.infer<typeof productQuery>;

export const namedSchema = z.strictObject({
  name: z.string().regex(/^\P{Cc}*$/u).pipe(nameSchema),
});

export const confirmSchema = z.strictObject({
  confirm: z.literal("true"),
  revision: idSchema,
});
