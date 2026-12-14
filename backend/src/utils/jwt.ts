import { sign } from "hono/jwt";

export interface JwtConfig {
  secret: string;
  expiresIn: number;
}

export function issueToken(sub: string, now: Date, jwt: JwtConfig) {
  const iat = Math.floor(now.getTime() / 1000);
  return sign({ sub, iat, exp: iat + jwt.expiresIn }, jwt.secret, "HS256");
}
