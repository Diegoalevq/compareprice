import type { Handler } from "hono";
import type { Db } from "mongodb";
import type { AuthEnvironment } from "../middleware/auth";
import { dashboardQuery } from "../schemas/prices";
import { buildChanges, readSummary } from "../services/dashboard";
import { AppError } from "../utils/errors";

export function dashboardRoute(
  db: Db, now: () => Date, report: "summary" | "top-changes",
): Handler<AuthEnvironment> {
  return async c => {
    const params = new URL(c.req.url).searchParams;
    const input = dashboardQuery.safeParse(Object.fromEntries(params));
    if (!input.success || params.size !== Object.keys(input.data).length) throw new AppError("INVALID_INPUT");
    const summary = await readSummary(db, input.data, now);
    return c.json(report === "summary" ? summary : buildChanges(summary));
  };
}
