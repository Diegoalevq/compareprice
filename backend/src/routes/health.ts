import type { Handler } from "hono";
import { AppError } from "../utils/errors";

export function healthRoute(ready: () => Promise<boolean>): Handler {
  return async (c) => {
    if (c.req.raw.body || Number(c.req.header("Content-Length")) > 0 || c.req.header("Transfer-Encoding")) {
      throw new AppError("INVALID_INPUT");
    }
    if (!await ready().catch(() => false)) throw new AppError("NOT_READY");
    return c.json({ status: "ok" });
  };
}
