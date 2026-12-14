import { ObjectId } from "mongodb";
import type { Collections, User } from "../db/collections";
import { insertUser } from "../db/users";
import type { RegisterInput } from "../schemas/register";

export async function register(
  users: Collections["users"],
  input: RegisterInput,
  now: () => Date,
) {
  const passwordHash = await Bun.password.hash(input.password, {
    algorithm: "argon2id",
    memoryCost: 65536,
    timeCost: 2,
  });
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
