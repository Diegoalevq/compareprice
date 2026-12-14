import type { MiddlewareHandler } from "hono";
import { AppError } from "../utils/errors";

const methods = ["GET", "POST", "PUT", "DELETE"];
const headers = ["Authorization", "Content-Type"];

export function cors(allowedOrigin: string): MiddlewareHandler {
  return async (c, next) => {
    const origin = c.req.header("Origin");
    if (origin === undefined) return next();
    if (origin !== allowedOrigin) throw new AppError("ORIGIN_DENIED");

    c.header("Access-Control-Allow-Origin", allowedOrigin);
    c.header("Vary", "Origin");
    const method = c.req.header("Access-Control-Request-Method");
    if (c.req.method !== "OPTIONS" || method === undefined) return next();

    const requested = c.req.header("Access-Control-Request-Headers")?.split(",") ?? [];
    if (!methods.includes(method) || requested.some((key) =>
      !headers.some((allowed) => allowed.toLowerCase() === key.trim().toLowerCase())
    )) {
      throw new AppError("ORIGIN_DENIED");
    }
    c.header("Access-Control-Allow-Methods", methods.join(", "));
    c.header("Access-Control-Allow-Headers", headers.join(", "));
    return c.body(null, 204);
  };
}
