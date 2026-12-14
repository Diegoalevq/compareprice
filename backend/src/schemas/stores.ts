import { z } from "zod";
import { catalogText } from "./catalog";
import { idSchema } from "./common";

const branch = z.strictObject({ name: catalogText(120), address: catalogText(240) });

export const storeCreate = z.strictObject({
  name: catalogText(120),
  branches: z.array(branch).max(1000).default([]),
});

export const storeUpdate = z.strictObject({
  name: catalogText(120),
  revision: idSchema,
  branches: z.array(branch.extend({ id: idSchema.optional() })).max(1000),
});

export type StoreCreate = z.infer<typeof storeCreate>;
export type StoreUpdate = z.infer<typeof storeUpdate>;
