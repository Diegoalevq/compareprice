import { z } from "zod";

export function lengthBetween(min: number, max: number) {
  return (value: string) => {
    if (value.length > max * 2 || !value.isWellFormed()) return false;
    const length = [...value].length;
    return length >= min && length <= max;
  };
}

export const nameSchema = z.string().trim().refine(lengthBetween(1, 120)).regex(/^\P{Cc}+$/u);
export const idSchema = z.string().regex(/^[0-9a-f]{24}$/);
