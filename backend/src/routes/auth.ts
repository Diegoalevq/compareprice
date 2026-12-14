import type { Handler } from "hono";
import type { Collections, User } from "../db/collections";
import { readJson } from "../middleware/input";
import { registerSchema } from "../schemas/register";
import { register } from "../services/auth";
import { AppError } from "../utils/errors";

function serializeUser(user: User) {
  return {
    id: user._id.toHexString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export function registerRoute(users: Collections["users"], now: () => Date): Handler {
  return async (c) => {
    const input = registerSchema.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    const user = await register(users, input.data, now);
    return c.json(serializeUser(user), 201);
  };
}
