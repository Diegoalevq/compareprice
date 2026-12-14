import { ObjectId } from "mongodb";
import type { Collections, User } from "../db/collections";
import { findUserByEmail, insertUser } from "../db/users";
import type { LoginInput, RegisterInput } from "../schemas/auth";
import { AppError } from "../utils/errors";
import { issueToken, type JwtConfig } from "../utils/jwt";

function hashPassword(password: string) {
  return Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 65536,
    timeCost: 2,
  });
}

// El módulo se inicializa una vez antes de escuchar solicitudes.
const dummyHash = await hashPassword(crypto.randomUUID());

export async function login(
  users: Collections["users"],
  input: LoginInput,
  now: () => Date,
  jwt: JwtConfig,
) {
  const user = await findUserByEmail(users, input.email);
  const valid = await Bun.password.verify(input.password, user ? user.passwordHash : dummyHash);
  if (!user || !valid) throw new AppError("INVALID_CREDENTIALS");

  const token = await issueToken(user._id.toHexString(), now(), jwt);
  return { user, token, expiresIn: jwt.expiresIn };
}

export async function register(
  users: Collections["users"],
  input: RegisterInput,
  now: () => Date,
) {
  const passwordHash = await hashPassword(input.password);
  const user: User = {
    _id: new ObjectId(),
    name: input.name ?? null,
    email: input.email,
    passwordHash,
    role: "consumer",
    createdAt: now(),
  };
  await insertUser(users, user);
  return user;
}
