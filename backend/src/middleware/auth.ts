import type { MiddlewareHandler } from "hono";
import { ObjectId } from "mongodb";
import type { Collections, User } from "../db/collections";
import { findPublicUserById, type PublicUser } from "../db/users";
import { AppError } from "../utils/errors";
import { verifyToken, type JwtConfig } from "../utils/jwt";

export type AuthEnvironment = { Variables: { user: PublicUser } };

export function authenticate(
  users: Collections["users"],
  now: () => Date,
  jwt: JwtConfig,
): MiddlewareHandler<AuthEnvironment> {
  return async (c, next) => {
    const authorization = c.req.header("Authorization") ?? "";
    const token = /^Bearer ([a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+)$/i.exec(authorization)?.[1];
    if (!token) throw new AppError("UNAUTHORIZED");

    const sub = await verifyToken(token, now(), jwt);
    const user = await findPublicUserById(users, new ObjectId(sub));
    if (!user || (user.role !== "admin" && user.role !== "consumer")) {
      throw new AppError("UNAUTHORIZED");
    }
    c.set("user", user);
    await next();
  };
}

export function requireRole(...allowed: User["role"][]): MiddlewareHandler<AuthEnvironment> {
  return async (c, next) => {
    const user = c.get("user");
    if (!user) throw new AppError("UNAUTHORIZED");
    if (!allowed.includes(user.role)) throw new AppError("FORBIDDEN");
    await next();
  };
}
