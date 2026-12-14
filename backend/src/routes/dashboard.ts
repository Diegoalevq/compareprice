import type { Handler } from "hono";
import type { Db } from "mongodb";
import type { AuthEnvironment } from "../middleware/auth";
import { dashboardQuery } from "../schemas/prices";
import { readSummary } from "../services/dashboard";
import { AppError } from "../utils/errors";

export function summaryRoute(db: Db, now: () => Date): Handler<AuthEnvironment> {
  return async c => {
    const params = new URL(c.req.url).searchParams;
    const input = dashboardQuery.safeParse(Object.fromEntries(params));
    if (!input.success || params.size !== Object.keys(input.data).length) throw new AppError("INVALID_INPUT");
    return c.json(await readSummary(db, input.data, now));
  };
}
