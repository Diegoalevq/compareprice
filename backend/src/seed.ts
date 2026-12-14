import { MongoParseError, MongoServerError, ObjectId, type Db } from "mongodb";
import { z } from "zod";
import { collections, type User } from "./db/collections";
import { createIndexes, indexesReady } from "./db/indexes";
import { createMongoClient, hasPrimary } from "./db/mongo";
import { runTransaction } from "./db/transaction";
import { registerSchema } from "./schemas/auth";
import { namedSchema } from "./schemas/catalog";
import { ConfigurationError, mongoUri } from "./schemas/environment";
import { adminId, buildSeedData } from "./seed/data";
import { SeedDataError, validateSeedData } from "./seed/validate";
import { businessDay } from "./utils/calendar";
import { hashPassword } from "./utils/password";

const seedEnvironment = z.object({
  MONGODB_URI: mongoUri,
  ADMIN_NAME: namedSchema.shape.name,
  ADMIN_EMAIL: registerSchema.shape.email,
  ADMIN_PASSWORD: registerSchema.shape.password,
});

class IncompatibleState extends Error {}

export function readSeedEnvironment(source: NodeJS.ProcessEnv) {
  const result = seedEnvironment.safeParse(source);
  if (!result.success) {
    const keys = new Set(result.error.issues.map(issue => issue.path[0]));
    throw new ConfigurationError("Configuración inválida o ausente en " + [...keys].join(", "));
  }
  return result.data;
}

async function prepare(db: Db) {
  if (!await hasPrimary(db)) throw new Error("Primario de rs0 no disponible");
  const tables = collections(db);
  const existing = await db.listCollections({}, { nameOnly: true }).toArray();
  // Preparar solo una base nueva. No reparar una instalación existente.
  if (!existing.length) await createIndexes(tables);
  if (!await indexesReady(tables)) throw new IncompatibleState();
  // listCollections se ejecuta fuera de la transacción. Mantener estable el catálogo
  // durante la carga, con la API detenida y sin cambios externos de colecciones.
  const names = new Set(Object.values(tables).map(table => table.collectionName));
  for (const { name } of existing) names.add(name);
  return { tables, names };
}

async function initialize(db: Db, config: z.infer<typeof seedEnvironment>) {
  const now = new Date();
  const data = buildSeedData();
  validateSeedData(data, businessDay(now));
  const { tables, names } = await prepare(db);
  const passwordHash = await hashPassword(config.ADMIN_PASSWORD);
  if (!passwordHash.startsWith("$argon2id$v=19$m=65536,t=2,p=1$")) {
    throw new Error("Parámetros de Argon2id inesperados");
  }
  const admin: User = {
    _id: adminId, name: config.ADMIN_NAME, email: config.ADMIN_EMAIL,
    passwordHash, role: "admin", createdAt: now,
  };

  return runTransaction(db.client, async session => {
    const candidates = await tables.users.find({
      $or: [{ _id: adminId }, { role: "admin" }, { email: admin.email }],
    }, { session, projection: { _id: 1, role: 1, email: 1 } }).limit(2).toArray();
    const [marker] = candidates;
    if (marker) {
      if (candidates.length !== 1 || !(marker._id instanceof ObjectId) || !adminId.equals(marker._id) ||
          marker.role !== "admin" || marker.email !== admin.email) throw new IncompatibleState();
      return "unchanged" as const;
    }

    // Sin marca, comprobar también las colecciones ajenas al modelo.
    for (const name of names) {
      if (await db.collection(name).findOne({}, { session, projection: { _id: 1 } })) throw new IncompatibleState();
    }
    await tables.categories.insertMany(data.categories, { session });
    await tables.stores.insertMany(data.stores, { session });
    await tables.products.insertMany(data.products, { session });
    await tables.prices.insertMany(data.prices, { session });
    await tables.users.insertOne(admin, { session });
    return "created" as const;
  }, error => error.code === 11000 && error.keyPattern?._id === 1);
}

// El proceso de carga posee su conexión y nunca comparte el cliente de la API.
export async function seed(source: NodeJS.ProcessEnv) {
  const config = readSeedEnvironment(source);
  const client = createMongoClient(config.MONGODB_URI);
  try {
    const db = client.db();
    if (["admin", "config", "local"].includes(db.databaseName.toLowerCase())) {
      throw new ConfigurationError("Base de datos reservada en MONGODB_URI.");
    }
    await client.connect();
    return await initialize(db, config);
  } finally {
    await client.close();
  }
}

export function seedErrorMessage(error: unknown) {
  if (error instanceof ConfigurationError) return error.message;
  if (error instanceof MongoParseError) return "Configuración inválida en MONGODB_URI.";
  if (error instanceof SeedDataError) return "Datos simulados incompatibles. Revise el catálogo y las fechas.";
  if (error instanceof IncompatibleState ||
      (error instanceof MongoServerError && [26, 85, 86, 11000].includes(Number(error.code)))) {
    return "Estado o índices incompatibles. Se requiere conciliación humana.";
  }
  return "Fallo de infraestructura. Verifique rs0 y la marca de carga antes de determinar el resultado.";
}

if (import.meta.main) {
  try {
    const result = await seed(process.env);
    console.info(result === "created" ? "Carga inicial completada." : "Carga ya realizada, sin cambios.");
  } catch (error) {
    console.error(seedErrorMessage(error));
    process.exitCode = 1;
  }
}
