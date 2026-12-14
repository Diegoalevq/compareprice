import type { Handler } from "hono";
import type { Collections } from "../db/collections";
import type { PublicUser } from "../db/users";
import type { AuthEnvironment } from "../middleware/auth";
import { readJson } from "../middleware/input";
import { loginSchema, registerSchema } from "../schemas/auth";
import { login, register } from "../services/auth";
import type { JwtConfig } from "../utils/jwt";
import { AppError } from "../utils/errors";

function serializeUser(user: PublicUser) {
  return {
    id: user._id.toHexString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export const meRoute: Handler<AuthEnvironment> = (c) => c.json(serializeUser(c.get("user")));

export function loginRoute(users: Collections["users"], now: () => Date, jwt: JwtConfig): Handler {
  return async (c) => {
    const input = loginSchema.safeParse(await readJson(c.req.raw));
    if (!input.success) throw new AppError("INVALID_INPUT");
    const { user, token, expiresIn } = await login(users, input.data, now, jwt);
    return c.json({ user: serializeUser(user), token, expiresIn });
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
