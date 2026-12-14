import { expect, test } from "bun:test";
import { Hono } from "hono";
import { ObjectId } from "mongodb";
import { requireRole, type AuthEnvironment } from "../src/middleware/auth";
import { day, priceCents } from "../src/schemas/prices";
import { buildSeedData } from "../src/seed/data";
import { validateSeedData } from "../src/seed/validate";
import { buildListComparison, buildOffers, summarizeAmounts } from "../src/services/compare";
import { buildSummary } from "../src/services/dashboard";
import { changePercent, summarizePoints } from "../src/services/history";
import { evaluateRows, parseCents, parseCsv } from "../src/utils/csv";
import { errorResponse } from "../src/utils/errors";
import { issueToken, verifyToken } from "../src/utils/jwt";

const rice = new ObjectId(), milk = new ObjectId();
const stores = ["A", "B", "C"].map(name => ({ _id: new ObjectId(), name }));
const a = String(stores[0]!._id), b = String(stores[1]!._id), c = String(stores[2]!._id);
const list = { _id: new ObjectId(), items: [{ productId: rice, quantity: 2 }, { productId: milk, quantity: 1 }] };
function price(index: number, productId: ObjectId, priceCents: number, date = "2025-05-05") {
  return { _id: new ObjectId(), storeId: stores[index]!._id, productId, priceCents, date };
}
const basket = [price(0, rice, 10), price(0, milk, 10), price(1, rice, 10), price(1, milk, 11), price(2, rice, 5)];

test("U01 BR-14 BR-28 último precio hasta hoy en ambos órdenes", () => {
  const seed = buildSeedData();
  validateSeedData(seed, "2025-06-30");
  const product = { ...seed.products[0]!, _id: rice };
  const rows = [price(0, rice, 300), price(0, rice, 100, "2025-05-02"), price(1, rice, 200)];
  // Periodo completo hasta hoy. I08 verifica además la selección de MongoDB en /compare.
  for (const order of [rows, rows.toReversed()]) {
    const bars = buildSummary([product], stores, order).products[0]!.bars;
    expect(bars.map(p => [p.priceCents, p.date])).toEqual([[300, "2025-05-05"], [200, "2025-05-05"], [null, null]]);
  }
});

test("U02 BR-16 extremos y todos los mínimos", () => {
  expect(summarizeAmounts([{ storeId: "A", cents: 200 }, { storeId: "B", cents: 200 }, { storeId: "C", cents: 300 }]))
    .toMatchObject({ minCents: 200, maxCents: 300, winnerStoreIds: ["A", "B"] });
});

test("U03 BR-15 BR-17 cero, ahorro y ausencia", () => {
  const summary = (...values: number[]) => summarizeAmounts(values.map((cents, i) => ({ storeId: String(i), cents })));
  expect(summary(210, 275).savingsCents).toBe(65);
  expect(summary(210, 210).savingsCents).toBe(0);
  expect(summary(210)).toMatchObject({ status: "insufficient", savingsCents: null, minCents: 210, maxCents: 210 });
  expect(summary()).toEqual({ status: "noData", savingsCents: null, minCents: null, maxCents: null, winnerStoreIds: [] });
  expect(buildOffers(stores, [price(0, rice, 210)]).map(p => p.priceCents)).toEqual([210, null, null]);
});

test("U04 BR-25 variación y mitades en ambas direcciones", () => {
  expect(changePercent(300, 400)).toBe(33.33);
  expect(changePercent(400, 300)).toBe(-25);
  expect(changePercent(32, 33)).toBe(3.13);
  expect(changePercent(32, 31)).toBe(-3.13);
  expect(changePercent(300, 300)).toBe(0);
});

test("U05 BR-26 sin puntos y observación única", () => {
  const points = [{ date: "2025-01-01", priceCents: 12 }];
  expect(summarizePoints(points)).toEqual({ points, status: "insufficient", changePercent: null });
  expect(summarizePoints([])).toEqual({ points: [], status: "noData", changePercent: null });
});

test("U06 BR-21 totales al centavo", () => {
  const result = buildListComparison(list, stores, basket);
  expect(result.ranking.map(r => r.totalCents)).toEqual([30, 31]);
  expect(result.winnerStoreIds).toEqual([a]);
  expect(result.savingsCents).toBe(1);
});

test("U07 BR-21 incompleto sin total parcial", () => {
  expect(buildListComparison(list, stores, basket).incomplete)
    .toEqual([{ store: { id: c, name: "C" }, missingProductIds: [String(milk)] }]);
});

test("U08 BR-22 BR-23 orden y empates", () => {
  const rows = [price(1, rice, 200), price(1, milk, 100), price(2, rice, 200), price(2, milk, 100), price(0, rice, 200)];
  const result = buildListComparison(list, stores, [...rows, price(0, milk, 200)]);
  expect(result.ranking.map(r => r.store.id)).toEqual([b, c, a]);
  expect(result.winnerStoreIds).toEqual([b, c]);
  expect(result.savingsCents).toBe(100);
  expect(buildListComparison(list, stores, [...rows, price(0, milk, 100)]))
    .toMatchObject({ winnerStoreIds: [a, b, c], savingsCents: 0 });
});

test("U09 BR-20 BR-22 BR-23 cobertura insuficiente y lista vacía", () => {
  expect(buildListComparison(list, stores, basket.slice(0, 2)))
    .toMatchObject({ status: "insufficient", winnerStoreIds: [a], savingsCents: null });
  expect(buildListComparison(list, stores, []))
    .toMatchObject({ status: "insufficient", ranking: [], winnerStoreIds: [], savingsCents: null });
  expect(buildListComparison({ ...list, items: [] }, stores, basket))
    .toMatchObject({ status: "empty", ranking: [], incomplete: [], winnerStoreIds: [], savingsCents: null });
});

test("U10 BR-11 BR-12 centavos y fechas", () => {
  for (const input of ["-1", "0", "1.234", "1,20", "1e2", "1000000.01"]) expect(parseCents(input)).toBeNull();
  for (const value of [-1, 0, 1.2, 100000001]) expect(priceCents.safeParse(value).success).toBeFalse();
  expect(parseCents("2.1")).toBe(210);
  for (const date of ["0000-01-01", "2025-02-29", "2025-04-31"]) expect(day.safeParse(date).success).toBeFalse();
  expect(day.safeParse("2024-02-29").success).toBeTrue();
});

test("U11 BR-29 BR-30 BR-31 CSV, comillas, columnas y rechazos", () => {
  const header = "producto,supermercado,precio,fecha\n";
  const parse = (text: string) => parseCsv(new TextEncoder().encode(text));
  expect(() => parse("producto,supermercado,precio\nR,A,1")).toThrow();
  expect(() => parse(header + "R,A,1,2025-01-01\n".repeat(1001))).toThrow();
  const rows = parse(header + '"R, ""Sol""",A,2.1,2025-01-01\nR,A,1\nR,A,0,2025-01-01\nR,A,1,2025-02-29\nR,A,1,2026-01-01\nX,A,1,2025-01-01');
  const refs = ['R, "Sol"', "R", "X", " X "].map(name => ({ name, _id: new ObjectId() }));
  const result = evaluateRows(rows, refs, stores, "2025-05-05");
  expect(result.prices).toEqual([{ productId: refs[0]!._id, storeId: stores[0]!._id, priceCents: 210, date: "2025-01-01" }]);
  expect(result.report.errors.map(e => e.reason)).toEqual(["INVALID_ROW", "INVALID_PRICE", "INVALID_DATE", "FUTURE_DATE", "AMBIGUOUS_PRODUCT"]);
});

test("U12 BR-03 BR-04 BR-05 firma, vigencia y rol en Hono", async () => {
  const jwt = { secret: crypto.randomUUID(), expiresIn: 3600 };
  const token = await issueToken(String(rice), new Date(1000), jwt);
  expect(await verifyToken(token, new Date(3600999), jwt)).toBe(String(rice));
  for (const ms of [999, 3601000]) await expect(verifyToken(token, new Date(ms), jwt)).rejects.toThrow();
  await expect(verifyToken(token, new Date(1000), { ...jwt, secret: crypto.randomUUID() })).rejects.toThrow();
  const app = new Hono<AuthEnvironment>();
  app.onError(errorResponse);
  app.use(async (ctx, next) => {
    ctx.set("user", { _id: rice, role: "consumer", email: "a@example.com", name: null, createdAt: new Date() });
    await next();
  });
  app.get("/admin", requireRole("admin"), ctx => ctx.text("ok"));
  app.get("/consumer", requireRole("consumer"), ctx => ctx.text("ok"));
  expect((await app.request("/admin")).status).toBe(403);
  expect((await app.request("/consumer")).status).toBe(200);
});
