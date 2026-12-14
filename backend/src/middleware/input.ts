import type { MiddlewareHandler } from "hono";
import { AppError } from "../utils/errors";

const maxJsonBytes = 2 * 1024 * 1024;

export function requireMethod(...methods: string[]): MiddlewareHandler {
  return async (c, next) => {
    if (!methods.includes(c.req.method)) {
      c.header("Allow", methods.join(", "));
      throw new AppError("METHOD_NOT_ALLOWED");
    }
    await next();
  };
}

export const noQuery: MiddlewareHandler = async (c, next) => {
  if (new URL(c.req.url).search) throw new AppError("INVALID_INPUT");
  await next();
};

export const noBody: MiddlewareHandler = async (c, next) => {
  if (c.req.raw.body || Number(c.req.header("Content-Length")) > 0 || c.req.header("Transfer-Encoding")) {
    throw new AppError("INVALID_INPUT");
  }
  await next();
};

export async function readJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("Content-Length")) > maxJsonBytes) {
    throw new AppError("TOO_LARGE");
  }
  const type = request.headers.get("Content-Type") ?? "";
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type) || !request.body) {
    throw new AppError("INVALID_INPUT");
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxJsonBytes) throw new AppError("TOO_LARGE");
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    if (error instanceof AppError) throw error;
    throw new AppError("INVALID_INPUT");
  } finally {
    reader.releaseLock();
  }
}
