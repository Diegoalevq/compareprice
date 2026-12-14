import { z } from "zod";
import { idSchema } from "./common";

export const maxQuantity = 10_000;
const quantity = z.int().min(1).max(maxQuantity);

export const itemSchema = z.strictObject({ productId: idSchema, quantity });
export const quantitySchema = z.strictObject({ quantity });
