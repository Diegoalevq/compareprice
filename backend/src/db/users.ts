import { MongoServerError } from "mongodb";
import { AppError } from "../utils/errors";
import type { Collections, User } from "./collections";

export function findUserByEmail(users: Collections["users"], email: string) {
  return users.findOne({ email });
}

export async function insertUser(users: Collections["users"], user: User) {
  try {
    await users.insertOne(user);
  } catch (error) {
    if (error instanceof MongoServerError) {
      if (error.code === 11000 && error.keyPattern?.email === 1) {
        throw new AppError("DUPLICATE_EMAIL");
      }
      if (error.code === 112) throw new AppError("WRITE_CONFLICT");
    }
    throw error;
  }
}
