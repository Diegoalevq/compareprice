import { sign, verify } from "hono/jwt";
import { z } from "zod";
import { idSchema } from "../schemas/common";
import { AppError } from "./errors";

export interface JwtConfig {
  secret: string;
  expiresIn: number;
}

export function issueToken(sub: string, now: Date, jwt: JwtConfig) {
  const iat = Math.floor(now.getTime() / 1000);
  return sign({ sub, iat, exp: iat + jwt.expiresIn }, jwt.secret, "HS256");
}

const claimsSchema = z.strictObject({
  sub: idSchema,
  iat: z.int(),
  exp: z.int(),
});

export async function verifyToken(token: string, now: Date, jwt: JwtConfig) {
  // Hono usa Date.now(). El esquema excluye nbf y validamos iat y exp con el reloj inyectado.
  const payload = await verify(token, jwt.secret, {
    alg: "HS256",
    iat: false,
    exp: false,
    nbf: false,
  }).catch(() => {
    throw new AppError("UNAUTHORIZED");
  });
  const claims = claimsSchema.safeParse(payload);
  if (!claims.success) throw new AppError("UNAUTHORIZED");

  const { sub, iat, exp } = claims.data;
  const current = Math.floor(now.getTime() / 1000);
  if (exp - iat !== jwt.expiresIn || !(iat <= current && current < exp)) {
    throw new AppError("UNAUTHORIZED");
  }
  return sub;
}
