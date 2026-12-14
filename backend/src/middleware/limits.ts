import type { MiddlewareHandler } from "hono";
import { AppError } from "../utils/errors";

export type Environment = { Bindings: { ip: string } };

const windowMs = 60_000;

export function rateLimit(now: () => Date): MiddlewareHandler<Environment> {
  const counts = new Map<string, { total: number; auth: number; imports: number }>();
  let windowStart = -1;

  return async (c, next) => {
    if (c.req.path === "/api/health" && c.req.method === "GET") return next();

    const time = now().getTime();
    const start = Math.floor(time / windowMs) * windowMs;
    if (start !== windowStart) {
      counts.clear();
      windowStart = start;
    }

    const ip = c.env?.ip ?? "unknown";
    const count = counts.get(ip) ?? { total: 0, auth: 0, imports: 0 };
    counts.set(ip, count);
    count.total++;
    const isAuth = c.req.method === "POST" &&
      (c.req.path === "/api/auth/register" || c.req.path === "/api/auth/login");
    if (isAuth) count.auth++;
    const isImport = c.req.method === "POST" && c.req.path === "/api/prices/import";
    if (isImport) count.imports++;

    if (count.total > 300 || (isAuth && count.auth > 10) || (isImport && count.imports > 5)) {
      c.header("Retry-After", String(Math.ceil((start + windowMs - time) / 1000)));
      throw new AppError("RATE_LIMITED");
    }
    await next();
  };
}
