import { z } from "zod";

const environment = z.object({
  PORT: z.string().regex(/^\d+$/).transform(Number).pipe(z.int().min(1).max(65535)),
  MONGODB_URI: z.string().refine((value) => {
    const uri = URL.parse(value);
    return value === value.trim() && uri?.protocol === "mongodb:" && !!uri.hostname &&
      /^\/[^/\s]+$/.test(uri.pathname) && uri.searchParams.get("replicaSet") === "rs0";
  }),
  JWT_SECRET: z.string().regex(/^[0-9a-f]{64}$/),
  JWT_EXPIRES_IN: z.literal("3600").transform(Number),
  CORS_ORIGIN: z.string().refine((value) => {
    const url = URL.parse(value);
    return url !== null && ["http:", "https:"].includes(url.protocol) && url.origin === value;
  }),
});

export const mongoUri = environment.shape.MONGODB_URI;

export class ConfigurationError extends Error {}

export function readEnvironment(source: NodeJS.ProcessEnv) {
  const result = environment.safeParse(source);
  if (!result.success) {
    const keys = result.error.issues.map((issue) => issue.path[0]);
    throw new ConfigurationError("Configuración inválida o ausente en " + keys.join(", "));
  }
  return result.data;
}
