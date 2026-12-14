import { z } from "zod";
import { idSchema, nameSchema } from "./common";

export const namedSchema = z.strictObject({
  name: z.string().regex(/^\P{Cc}*$/u).pipe(nameSchema),
});

export const confirmSchema = z.strictObject({
  confirm: z.literal("true"),
  revision: idSchema,
});
