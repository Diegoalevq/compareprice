import { expect, test } from "bun:test";
import { ObjectId, type Db } from "mongodb";
import { createApp } from "../src/app";
import { collections } from "../src/db/collections";
import { createIndexes } from "../src/db/indexes";
import { createMongoClient, hasPrimary } from "../src/db/mongo";
import { hashPassword } from "../src/utils/password";
import { issueToken } from "../src/utils/jwt";

const uri = process.env.MONGO_URI_TEST;
if (!uri) console.warn("Falta MONGO_URI_TEST. Se omiten 8 pruebas de integración.");
const today = "2025-05-05";
const now = () => new Date(today + "T18:00:00Z");
const origin = "http://localhost:5173";
const password = crypto.randomUUID().slice(0, 8);

function integration(name: string, scenario: (context: Awaited<ReturnType<typeof setup>>) => Promise<void>) {
  test.skipIf(!uri)(name, async () => {
    if (!uri || !/^mongodb:\/\/127\.0\.0\.1:2701[78]\/\?replicaSet=rs0&directConnection=true$/.test(uri)) {
      throw new Error("MONGO_URI_TEST debe ser la URI local sin base del README");
    }
    const client = createMongoClient(uri);
    const database = "cp_test_" + crypto.randomUUID().replaceAll("-", "");
    const db = client.db(database);
    const owner = new ObjectId();
    try {
      await client.connect();
      if (!await hasPrimary(db)) throw new Error("Se requiere el primario de rs0");
      const existing = await db.admin().listDatabases({ filter: { name: database }, nameOnly: true });
      if (existing.databases.length) throw new Error("Base temporal ya existente");
      const marker = db.collection("qa_owner");
      await marker.insertOne({ _id: owner });
      try {
        await createIndexes(collections(db));
        await scenario(await setup(db));
      } finally {
        if (db.databaseName !== database || !/^cp_test_[a-f0-9]{32}$/.test(database) ||
            !await marker.findOne({ _id: owner }) || !await hasPrimary(db)) {
          throw new Error("No se pudo verificar la propiedad de " + database);
        }
        await db.dropDatabase();
      }
    } finally {
      await client.close();
    }
  }, 30000);
}

async function setup(db: Db) {
  const tables = collections(db);
  const jwt = { secret: crypto.randomUUID(), expiresIn: 3600 };
  const app = createApp({ db, jwt, corsOrigin: origin, now });
  const passwordHash = await hashPassword(password);
  async function account(role: "consumer" | "admin", email: string) {
    const _id = new ObjectId();
    await tables.users.insertOne({ _id, email, passwordHash, role, name: null, createdAt: now() });
    return issueToken(String(_id), now(), jwt);
  }
  const admin = await account("admin", "admin@example.com");
  const consumer = await account("consumer", "owner@example.com");
  function client(token?: string) {
    return async (path: string, method = "GET", data?: unknown, status = 200) => {
      const headers = new Headers({ Origin: origin });
      if (token) headers.set("Authorization", "Bearer " + token);
      if (data !== undefined && !(data instanceof FormData)) headers.set("Content-Type", "application/json");
      const body = data instanceof FormData ? data : JSON.stringify(data);
      const res = await app.request("/api/" + path, { method, headers, body });
      expect(res.status, method + " " + path).toBe(status);
      // JSON externo, las aserciones verifican la forma de cada respuesta.
      return await res.json() as any;
    };
  }
  const write = client(admin), read = client(consumer);
  const create = (path: string, data: unknown) => write(path, "POST", data, 201);
  const product = (name: string, categoryId: string) => create("products", { name, categoryId });
  const save = (productId: string, storeId: string, priceCents: number, date = today) =>
    create("prices", { productId, storeId, priceCents, date });
  return { app, tables, account, client, write, read, guest: client(), create, product, save };
}

const header = "producto,supermercado,precio,fecha\n";
function csv(text: string) {
  const form = new FormData();
  form.set("file", new File([text], "precios.csv", { type: "text/csv" }));
  return form;
}

integration("I01 BR-01 BR-02 BR-03 identidad, registro, hash y login", async ({ guest, client, tables }) => {
  const credentials = { email: " ANA@Example.com ", password };
  const register = (body: unknown, status = 400) => guest("auth/register", "POST", body, status);
  const user = await register(credentials, 201);
  expect(user).toMatchObject({ role: "consumer", email: "ana@example.com" });
  expect((await register(credentials, 409)).error.code).toBe("DUPLICATE_EMAIL");
  const other = { email: "free@example.com", password };
  await register({ ...other, role: "admin" });
  await register({ ...other, password: password.slice(1) });
  await register({ ...other, email: "bad" });
  await register({ ...other, email: { $ne: null } });
  expect(await tables.users.countDocuments()).toBe(3);
  for (const [email, role] of [[" ANA@Example.com ", "consumer"], [" ADMIN@example.com ", "admin"]] as const) {
    const session = await guest("auth/login", "POST", { email, password });
    expect(session.user.role).toBe(role);
    const me = await client(session.token)("auth/me");
    expect(me).toEqual(session.user);
    const stored = await tables.users.findOne({ _id: new ObjectId(me.id) });
    expect(stored!.passwordHash.startsWith("$argon2id$")).toBeTrue();
    expect(await Bun.password.verify(password, stored!.passwordHash)).toBeTrue();
    expect(stored).not.toHaveProperty("password");
    expect(JSON.stringify([user, session, me])).not.toMatch(/password|argon2/i);
  }
  const unknown = await guest("auth/login", "POST", other, 401);
  expect(unknown.error.code).toBe("INVALID_CREDENTIALS");
  expect(await guest("auth/login", "POST", { ...credentials, password: crypto.randomUUID() }, 401)).toEqual(unknown);
  await guest("auth/login", "POST", credentials, 429);
});

integration("I02 BR-03 BR-04 BR-05 BR-29 permisos, CORS y sesión ausente", async ({ app, guest, read, write, tables }) => {
  const category = await write("categories", "POST", { name: "Granos" }, 201);
  for (const path of ["products", "stores", "categories", "prices"]) {
    await read(path, "POST", { name: "Arroz", categoryId: category.id }, 403);
  }
  await read("prices/import", "POST", csv(header + "Arroz,A,1,2025-01-01"), 403);
  await guest("lists", "GET", undefined, 401);
  await guest("categories/" + category.id, "DELETE", undefined, 401);
  await write("lists", "GET", undefined, 403);
  expect(await read("categories")).toEqual([category]);
  for (const table of [tables.products, tables.stores, tables.prices]) expect(await table.countDocuments()).toBe(0);
  const preflight = (value: string) => app.request("/api/products", {
    method: "OPTIONS", headers: { Origin: value, "Access-Control-Request-Method": "GET" },
  });
  expect((await preflight(origin + ".invalid")).status).toBe(403);
  const allowed = await preflight(origin);
  expect(allowed.status).toBe(204);
  expect(allowed.headers.get("Access-Control-Allow-Origin")).toBe(origin);
  await tables.users.updateOne({ email: "owner@example.com" }, { $set: { role: "admin" } });
  await read("lists", "GET", undefined, 403);
});

integration("I03 BR-03 BR-05 BR-09 BR-18 privacidad y bloqueo aun con confirmación", async ({ account, client, read, write, create, product, save }) => {
  const other = client(await account("consumer", "other@example.com"));
  const p = await product("Arroz", (await create("categories", { name: "Granos" })).id);
  const price = await save(p.id, (await create("stores", { name: "A" })).id, 200);
  const path = "lists/" + (await read("lists", "POST", { name: "Privada" }, 201)).id;
  const item = { productId: p.id, quantity: 1 };
  const list = await read(path + "/items", "POST", item);
  const missing = await other("lists/" + new ObjectId(), "GET", undefined, 404);
  const line = path + "/items/" + p.id;
  for (const [route, method, body] of [
    [path, "GET"], [path + "/compare", "GET"], ["dashboard/store-ranking?listId=" + list.id, "GET"],
    [path, "PUT", { name: "Otra" }], [path, "DELETE"], [path + "/items", "POST", item],
    [line, "PUT", { quantity: 4 }], [line, "DELETE"],
  ] as const) expect(await other(route, method, body, 404)).toEqual(missing);
  expect(await other("lists")).toEqual([]);
  const blocked = await write("products/" + p.id + "?confirm=true&revision=" + new ObjectId(), "DELETE", undefined, 409);
  expect(blocked.error.code).toBe("PRODUCT_IN_LIST");
  expect(await read(path)).toEqual(list);
  expect(await read("products/" + p.id)).toEqual(p);
  expect(await write("prices")).toEqual([price]);
});

integration("I04 BR-06 BR-07 BR-10 catálogo, filtros y cascada con revisión obsoleta", async ({ create, write, read, product, save }) => {
  const category = await create("categories", { name: "Otros" });
  const cat = "categories/" + category.id;
  await write(cat, "PUT", { name: "Granos" });
  expect(await read(cat)).toEqual({ id: category.id, name: "Granos" });
  const rice = await product("Arroz blanco", category.id);
  const path = "products/" + rice.id;
  await product("Pan blanco", (await create("categories", { name: "Pan" })).id);
  expect(await read("products?q=BLANCO&categoryId=" + category.id)).toEqual([rice]);
  expect(await read("products?q=xyz")).toEqual([]);
  expect(await read("products")).toHaveLength(2);
  const updated = await write(path, "PUT", { categoryId: category.id, name: "Arroz Sol 1 kg", brand: "Sol", unit: "1 kg" });
  expect(await read(path)).toEqual(updated);
  expect((await write(cat, "DELETE", undefined, 409)).error.code).toBe("CATEGORY_IN_USE");
  const second = await product("Arroz Sol 2 kg", category.id);
  const edit = "products/" + second.id;
  for (const [name, categoryId, status] of [
    [" ", category.id, 400], ["Arroz Sol", category.id, 400], [" ARROZ sol 1 KG ", category.id, 409],
    ["Arroz Sol 3 kg", String(new ObjectId()), 404],
  ] as const) {
    await write("products", "POST", { name, categoryId }, status);
    await write(edit, "PUT", { name, categoryId }, status);
  }
  expect(await read(edit)).toEqual(second);
  await write(edit, "PUT", { categoryId: category.id, name: "Arroz Sol 3 kg" });
  expect((await read(edit)).name).toBe("Arroz Sol 3 kg");
  await write(edit, "DELETE");
  await read(edit, "GET", undefined, 404);
  const store = await create("stores", { name: "Sur" });
  await save(rice.id, store.id, 100, "2025-01-01");
  const impact = (await write(path, "DELETE", undefined, 409)).error.details;
  expect(impact.prices).toHaveLength(1);
  expect(await write("prices")).toHaveLength(1);
  await save(rice.id, store.id, 200);
  const confirm = (revision: string, status: number) => write(path + "?confirm=true&revision=" + revision, "DELETE", undefined, status);
  const stale = await confirm(impact.revision, 409);
  expect(stale.error.code).toBe("CONFIRM_REQUIRED");
  expect(stale.error.details.prices).toHaveLength(2);
  expect(await write("prices")).toHaveLength(2);
  await confirm(stale.error.details.revision, 200);
  expect(await write("prices")).toEqual([]);
  await read(path, "GET", undefined, 404);
  await write(cat, "DELETE");
  await read(cat, "GET", undefined, 404);
});

integration("I05 BR-08 BR-10 sucursales, conflicto y cascada de tienda", async ({ create, write, read, product, save }) => {
  const branch = { name: "Centro", address: "Calle 1" };
  const store = await create("stores", { name: "Sur", branches: [branch] });
  const path = "stores/" + store.id;
  const changes = { name: "Mercado Sur", revision: store.revision, branches: [{ ...store.branches[0], name: "Parque" }, branch] };
  const updated = await write(path, "PUT", changes);
  expect(updated.branches[0]).toEqual(changes.branches[0]);
  expect(updated.name).toBe("Mercado Sur");
  expect((await write(path, "PUT", changes, 409)).error.code).toBe("WRITE_CONFLICT");
  const north = await create("stores", { name: "Mercado Norte", branches: [branch] });
  expect(await read("stores")).toEqual([north, updated]);
  for (const [name, status] of [[" ", 400], [" MERCADO sur ", 409]] as const) {
    await write("stores", "POST", { name }, status);
    await write("stores/" + north.id, "PUT", { name, branches: [], revision: north.revision }, status);
  }
  await write("stores/" + new ObjectId(), "PUT", changes, 404);
  expect(await read("stores/" + north.id)).toEqual(north);
  const p = await product("Leche", (await create("categories", { name: "Lácteos" })).id);
  const price = await save(p.id, store.id, 10, "2025-01-01");
  const current = await read(path);
  await write(path, "PUT", { ...changes, revision: current.revision, branches: [current.branches[1]] });
  expect((await read(path)).branches).toEqual([current.branches[1]]);
  expect(await write("prices")).toEqual([price]);
  const impact = (await write(path, "DELETE", undefined, 409)).error.details;
  expect(impact).toMatchObject({ prices: [price], branches: [current.branches[1]] });
  await save(p.id, store.id, 20);
  const url = path + "?confirm=true&revision=";
  const stale = (await write(url + impact.revision, "DELETE", undefined, 409)).error;
  expect(stale.code).toBe("CONFIRM_REQUIRED");
  expect(stale.details.prices).toHaveLength(2);
  expect((await read(path)).branches).toHaveLength(1);
  await write(url + stale.details.revision, "DELETE");
  expect(await read("stores")).toEqual([north]);
  expect(await write("prices")).toEqual([]);
});

integration("I06 BR-11 BR-12 BR-13 BR-14 BR-29 BR-30 BR-31 BR-32 BR-33 precios e importación", async ({ create, write, read, product, save, tables }) => {
  const category = await create("categories", { name: "Granos" });
  const rice = await product("Arroz Sol 1 kg", category.id);
  const pasta = await product("Pasta", category.id);
  const store = await create("stores", { name: "Mercado Sur", branches: [{ name: "Centro", address: "Calle 1" }] });
  const key = { productId: rice.id, storeId: store.id, date: today };
  const first = await save(rice.id, store.id, 215);
  for (const invalid of [{ priceCents: 0 }, { priceCents: -1 }, { priceCents: 123.4 }, { date: "2025-02-29" }, { date: "2025-05-06" }]) {
    await write("prices", "POST", { ...key, priceCents: 100, ...invalid }, 400);
  }
  await write("prices", "POST", { ...key, priceCents: 100, storeId: store.branches[0].id }, 404);
  expect(await write("prices")).toEqual([first]);
  const old = await save(rice.id, store.id, 100, "2025-05-02");
  const replaced = await write("prices", "POST", { ...key, priceCents: 230 });
  expect(replaced).toEqual({ ...first, priceCents: 230 });
  expect(await write("prices")).toHaveLength(2);
  await write("prices/" + first.id, "PUT", { priceCents: 240 });
  expect((await read("compare/" + rice.id)).minCents).toBe(240);
  await write("prices/" + first.id, "DELETE");
  expect((await read("compare/" + rice.id)).minCents).toBe(100);
  expect(await write("prices")).toEqual([old]);

  const upload = (text: string, status = 200) => write("prices/import", "POST", csv(text), status);
  await upload("producto,supermercado,precio\nPasta,Mercado Sur,1", 400);
  // Simula datos heredados ambiguos sin quitar índices únicos.
  const legacy = { categoryId: new ObjectId(category.id), name: "Duplicado", revision: new ObjectId() };
  await tables.products.insertMany(["legacy1", "legacy2"].map(nameKey => ({ ...legacy, nameKey, _id: new ObjectId() })));
  const invalid = await upload(header + [
    "Pasta,X,1,2025-01-01", "Pasta,Mercado Sur,1,2026-01-01", "Pasta,Mercado Sur,1,31/12/2020",
    "Duplicado,Mercado Sur,1,2025-01-01", "pasta,Mercado Sur,1,2025-01-01",
  ].join("\n"));
  expect(invalid).toEqual({ processed: 5, accepted: 0, rejected: 5, errors: [
    { row: 2, reason: "UNKNOWN_STORE" }, { row: 3, reason: "FUTURE_DATE" }, { row: 4, reason: "INVALID_DATE" },
    { row: 5, reason: "AMBIGUOUS_PRODUCT" }, { row: 6, reason: "UNKNOWN_PRODUCT" },
  ] });
  expect(await write("prices")).toEqual([old]);
  expect(await read("products")).toHaveLength(4);
  expect(await read("stores")).toEqual([await read("stores/" + store.id)]);
  const mixed = await upload(header + [
    " Arroz Sol 1 kg , Mercado Sur ,2.15,2025-05-05", "X,Mercado Sur,1,2025-05-05",
    "Pasta,Mercado Sur,0,2025-05-05", "Pasta,Mercado Sur,3,2025-05-05",
  ].join("\n"));
  expect(mixed).toEqual({ processed: 4, accepted: 2, rejected: 2, errors: [
    { row: 3, reason: "UNKNOWN_PRODUCT" }, { row: 4, reason: "INVALID_PRICE" },
  ] });
  expect((await read("compare/" + pasta.id)).minCents).toBe(300);
  expect((await read("compare/" + rice.id)).minCents).toBe(215);
  const duplicates = await upload(header + ["2.00", "2.50", "-1"].map(amount =>
    "Arroz Sol 1 kg,Mercado Sur," + amount + ",2025-05-05").join("\n"));
  expect(duplicates).toEqual({ processed: 3, accepted: 2, rejected: 1, errors: [{ row: 4, reason: "INVALID_PRICE" }] });
  const rows = await write("prices?productId=" + rice.id + "&from=" + today);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ ...key, priceCents: 250 });
  await upload("x".repeat(1024 * 1024 + 1), 413);
  await upload(header, 429);
});

integration("I07 BR-18 BR-19 BR-20 BR-21 BR-22 BR-23 lista, comparación y límites acumulados", async ({ read, create, product, save, tables }) => {
  const category = await create("categories", { name: "Compra" });
  const rice = await product("Arroz", category.id), milk = await product("Leche", category.id);
  const list = await read("lists", "POST", { name: "Semana" }, 201);
  const path = "lists/" + list.id;
  await read(path, "PUT", { name: "Mes" });
  await read(path, "PUT", { name: " " }, 400);
  expect(await read("lists")).toEqual([{ ...list, name: "Mes", items: [] }]);
  expect((await read(path + "/compare")).status).toBe("empty");
  const add = (productId: string, quantity: number, status = 200) =>
    read(path + "/items", "POST", { productId, quantity }, status);
  const line = path + "/items/" + rice.id;
  for (const value of [0, -1, 1.5, 10001]) await add(rice.id, value, 400);
  await add(String(new ObjectId()), 1, 404);
  expect((await read(path)).items).toEqual([]);
  await add(rice.id, 2);
  expect((await add(rice.id, 1)).items).toEqual([{ productId: rice.id, quantity: 3 }]);
  expect((await read(line, "PUT", { quantity: 4 })).items[0].quantity).toBe(4);
  expect((await read(line, "DELETE")).items).toEqual([]);
  await Promise.all([add(rice.id, 1), add(rice.id, 1)]);
  await add(milk.id, 1);
  const a = await create("stores", { name: "A" }), b = await create("stores", { name: "B" });
  const c = await create("stores", { name: "C" });
  await save(rice.id, a.id, 10);
  await save(milk.id, a.id, 10);
  await save(rice.id, b.id, 10);
  await save(milk.id, b.id, 11);
  await save(rice.id, c.id, 5);
  const report = await read(path + "/compare");
  expect(report).toEqual({ listId: list.id, status: "sufficient", winnerStoreIds: [a.id], savingsCents: 1,
    ranking: [{ store: { id: a.id, name: "A" }, totalCents: 30 }, { store: { id: b.id, name: "B" }, totalCents: 31 }],
    incomplete: [{ store: { id: c.id, name: "C" }, missingProductIds: [milk.id] }] });
  expect(await read("dashboard/store-ranking?listId=" + list.id)).toEqual(report);

  // Partir de 999 referencias reales evita confundir el límite de IP con el de líneas.
  const products = Array.from({ length: 999 }, (_, i) => ({
    _id: new ObjectId(), categoryId: new ObjectId(category.id), revision: new ObjectId(), name: "p" + i, nameKey: "p" + i,
  }));
  await tables.products.insertMany(products);
  const items = products.slice(0, 997).map(p => ({ productId: p._id, quantity: 1 }));
  await tables.shoppingLists.updateOne({ _id: new ObjectId(list.id) }, { $push: { items: { $each: items } } });
  expect((await read(path)).items).toHaveLength(999);
  const last = String(products[997]!._id);
  expect((await add(last, 10000)).items).toHaveLength(1000);
  await add(String(products[998]!._id), 1, 400);
  await add(last, 1, 400);
  await add(rice.id, 9998);
  await add(rice.id, 1, 400);
  await read(line, "PUT", { quantity: 10001 }, 400);
  const full = (await read(path)).items;
  expect(full).toHaveLength(1000);
  expect(full[0]).toEqual({ productId: rice.id, quantity: 10000 });
  expect(full[999]).toEqual({ productId: last, quantity: 10000 });
  await read(path, "DELETE");
  expect(await read("lists")).toEqual([]);
});

integration("I08 BR-14 BR-15 BR-16 BR-17 BR-24 BR-25 BR-26 BR-27 BR-28 vigencia, historial y filtros", async ({ read, create, product, save }) => {
  const category = await create("categories", { name: "Granos" });
  const rice = await product("Arroz", category.id), pasta = await product("Pasta", category.id);
  const a = await create("stores", { name: "A" }), b = await create("stores", { name: "B" });
  const c = await create("stores", { name: "C" });
  const compare = "compare/" + rice.id;
  expect(await read(compare)).toMatchObject({ status: "noData", minCents: null, maxCents: null, savingsCents: null });
  await save(rice.id, a.id, 300);
  await save(rice.id, a.id, 100, "2025-05-02");
  await save(rice.id, b.id, 200);
  const result = await read(compare);
  expect(result).toMatchObject({ minCents: 200, maxCents: 300, winnerStoreIds: [b.id], savingsCents: 100 });
  expect(result.offers.map((p: { priceCents: number | null }) => p.priceCents)).toEqual([300, 200, null]);
  await save(pasta.id, a.id, 400);
  await save(pasta.id, a.id, 350, "2025-05-03");
  await save(pasta.id, a.id, 300, "2025-05-01");
  await save(pasta.id, b.id, 600);
  const history = "products/" + pasta.id + "/history?storeId=" + a.id;
  const range = "&from=2025-05-01&to=2025-05-03";
  const series = (await read(history + range)).series;
  expect(series).toHaveLength(1);
  expect(series[0].points).toEqual([{ date: "2025-05-01", priceCents: 300 }, { date: "2025-05-03", priceCents: 350 }]);
  expect(series[0].changePercent).toBe(16.67);
  const summary = "dashboard/summary?categoryId=" + category.id;
  const day = "&from=" + today + "&to=" + today;
  const reports = (await read(summary + day)).products;
  expect(reports).toHaveLength(2);
  expect(reports[0]).toMatchObject({ product: rice, minCents: 200, maxCents: 300 });
  expect(reports[1]).toMatchObject({ product: pasta, minCents: 400, maxCents: 600 });
  expect(reports[1].bars[2]).toEqual({ store: { id: c.id, name: "C" }, priceCents: null, date: null });
  const filters = "&productId=" + pasta.id + "&storeId=" + a.id;
  const filtered = await read(summary + filters + range);
  expect(filtered.totals).toEqual({ productCount: 1, storeCount: 1, recordCount: 2 });
  expect(filtered.products[0]).toMatchObject({ product: pasta, minCents: 350, maxCents: 350, series });
  expect(filtered.products[0].bars).toEqual([{ store: { id: a.id, name: "A" }, date: "2025-05-03", priceCents: 350 }]);
  const changes = await read(summary.replace("summary", "top-changes") + filters + range);
  expect(changes.increases[0].changePercent).toBe(16.67);
  expect(changes.decreases).toEqual([]);
  const empty = { status: "noData", totals: null, products: [] };
  expect(await read(summary + "&to=2024-01-01")).toEqual(empty);
  const other = await create("categories", { name: "Otros" });
  expect(await read("dashboard/summary?categoryId=" + other.id + filters)).toEqual(empty);
  for (const route of [history, summary]) {
    expect((await read(route + "&from=2025-05-05&to=2025-05-01", "GET", undefined, 400)).error.code).toBe("INVALID_RANGE");
  }
  await save(rice.id, a.id, 80, "2024-12-31");
  await save(rice.id, a.id, 400, "2025-01-31");
  await save(rice.id, a.id, 300, "2025-01-01");
  await save(rice.id, a.id, 350, "2025-01-15");
  await save(rice.id, b.id, 400, "2025-01-01");
  await save(rice.id, b.id, 300, "2025-01-31");
  await save(pasta.id, a.id, 200, "2025-01-01");
  await save(pasta.id, a.id, 250, "2025-01-31");
  const january = await read(summary + "&from=2025-01-01&to=2025-01-31");
  expect(january.totals).toEqual({ productCount: 2, storeCount: 2, recordCount: 7 });
  const [grain, noodles] = january.products;
  expect(grain.series[0]).toMatchObject({ changePercent: 33.33, points: [
    { date: "2025-01-01", priceCents: 300 }, { date: "2025-01-15", priceCents: 350 },
    { date: "2025-01-31", priceCents: 400 },
  ] });
  expect(grain.series[1]).toMatchObject({ changePercent: -25, points: [
    { date: "2025-01-01", priceCents: 400 }, { date: "2025-01-31", priceCents: 300 },
  ] });
  expect(noodles.series[0]).toMatchObject({ changePercent: 25, points: [
    { date: "2025-01-01", priceCents: 200 }, { date: "2025-01-31", priceCents: 250 },
  ] });
  expect((await read(compare)).maxCents).toBe(300);
});
