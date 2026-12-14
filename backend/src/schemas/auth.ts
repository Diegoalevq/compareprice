import { z } from "zod";

function lengthBetween(min: number, max: number) {
  return (value: string) => {
    if (value.length > max * 2 || !value.isWellFormed()) return false;
    const length = [...value].length;
    return length >= min && length <= max;
  };
}

export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().refine(lengthBetween(1, 128)),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().refine(lengthBetween(1, 120)).regex(/^\P{Cc}+$/u).optional(),
  password: z.string().refine(lengthBetween(8, 128)),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
