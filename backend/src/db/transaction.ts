import { MongoError, MongoServerError, type ClientSession, type MongoClient } from "mongodb";
import { AppError } from "../utils/errors";

const retryWindow = 30_000;

// En mongodb 6.22 timeoutMS no tiene efecto en withTransaction. Confirmar dentro
// del callback permite limitar también los reintentos del mismo commit.
async function commit(session: ClientSession, deadline: number) {
  let uncertain = false;
  while (performance.now() < deadline) {
    try {
      await session.commitTransaction();
      return;
    } catch (error) {
      if (error instanceof MongoError && error.hasErrorLabel("UnknownTransactionCommitResult")) {
        uncertain = true;
        continue;
      }
      if (uncertain) throw new MongoError("Resultado de confirmación incierto");
      throw error;
    }
  }
  throw new MongoError("Plazo de confirmación agotado");
}

export async function runTransaction<T>(
  client: MongoClient,
  work: (session: ClientSession) => Promise<T>,
  isCollision?: (error: MongoServerError) => boolean,
) {
  // El plazo limita el inicio de reintentos, sin cancelar operaciones de red en curso.
  const deadline = performance.now() + retryWindow;
  let collision: "none" | "pending" | "retried" = "none";
  const outcome = await client.withSession((session) => session.withTransaction(async () => {
    // El driver puede iniciar localmente otro intento entre la decisión y este callback.
    if (performance.now() >= deadline) {
      throw new AppError(collision === "pending" ? "WRITE_CONFLICT" : "INTERNAL_ERROR");
    }
    if (collision === "pending") collision = "retried";
    let committing = false;
    try {
      const result = await work(session);
      committing = true;
      await commit(session, deadline);
      return { result };
    } catch (error) {
      if (!(error instanceof MongoError)) throw error;
      if (!committing && error instanceof MongoServerError && isCollision?.(error)) {
        await session.abortTransaction();
        if (collision === "retried" || performance.now() >= deadline) {
          return { error: new AppError("WRITE_CONFLICT") };
        }
        // Tras el aborto, delegar al mismo bucle del driver un único reintento por colisión.
        collision = "pending";
        error.addErrorLabel("TransientTransactionError");
        throw error;
      }
      const transient = error.hasErrorLabel("TransientTransactionError");
      const conflict = error instanceof MongoServerError && error.code === 112;
      if (!transient && !conflict) throw error;

      // El aborto también puede consumir el tiempo restante. Solo el driver reintenta.
      if (session.inTransaction()) await session.abortTransaction();
      if (transient && performance.now() < deadline) throw error;

      // Lanzar AppError aquí haría que withTransaction intentara abortar otra vez.
      return { error: new AppError(conflict ? "WRITE_CONFLICT" : "INTERNAL_ERROR") };
    }
  }, {
    readPreference: "primary",
    readConcern: { level: "snapshot" },
    writeConcern: { w: "majority" },
    maxCommitTimeMS: retryWindow,
  }));
  if (outcome.error) throw outcome.error;
  return outcome.result;
}
