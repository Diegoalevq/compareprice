import { createApp } from "./app";
import { connect, disconnect } from "./db/mongo";
import { ConfigurationError, readEnvironment } from "./schemas/environment";

async function main() {
  const config = readEnvironment(process.env);
  const db = await connect(config.MONGODB_URI);
  const app = createApp({
    db,
    corsOrigin: config.CORS_ORIGIN,
    jwt: { secret: config.JWT_SECRET, expiresIn: config.JWT_EXPIRES_IN },
  });
  const server = Bun.serve({
    hostname: "0.0.0.0",
    port: config.PORT,
    development: false,
    fetch(request, server) {
      const ip = server.requestIP(request)?.address ?? "unknown";
      return app.fetch(request, { ip });
    },
  });

  async function shutdown() {
    await server.stop();
    await disconnect();
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  console.info("API disponible en el puerto " + server.port);
}

main().catch(async (error: unknown) => {
  if (error instanceof ConfigurationError) console.error(error.message);
  else console.error("No se pudo iniciar la API. Revise MongoDB, el primario de rs0, los índices y el puerto.");
  process.exitCode = 1;
  await disconnect();
});
