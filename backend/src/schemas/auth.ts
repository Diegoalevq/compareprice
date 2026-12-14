import { z } from "zod";
import { lengthBetween, nameSchema } from "./common";

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().refine(lengthBetween(1, 128)),
});

export const registerSchema = loginSchema.extend({
  name: nameSchema.optional(),
  password: z.string().refine(lengthBetween(8, 128)),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
