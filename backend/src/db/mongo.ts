import { MongoClient, type Db } from "mongodb";
import { collections } from "./collections";
import { createIndexes, indexesReady } from "./indexes";

let client: MongoClient | undefined;

export function createMongoClient(uri: string) {
  return new MongoClient(uri, { serverSelectionTimeoutMS: 3000, socketTimeoutMS: 5000 });
}

export async function hasPrimary(db: Db) {
  const hello = await db.command({ hello: 1 });
  return hello.setName === "rs0" && hello.isWritablePrimary === true;
}

export async function isReady(db: Db) {
  return await hasPrimary(db) && await indexesReady(collections(db));
}

export async function connect(uri: string) {
  client ??= createMongoClient(uri);
  await client.connect();
  const db = client.db();
  if (!await hasPrimary(db)) throw new Error("Primario no disponible");
  await createIndexes(collections(db));
  if (!await isReady(db)) throw new Error("Base de datos no preparada");
  return db;
}

export async function disconnect() {
  await client?.close();
  client = undefined;
}
