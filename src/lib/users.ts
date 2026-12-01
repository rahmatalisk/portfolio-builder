/**
 * Reading Better Auth users directly from MongoDB (server only).
 * Better Auth stores each user in the "user" collection with an ObjectId `_id`.
 */
import "server-only";
import { ObjectId } from "mongodb";
import { authDb } from "./db";

type StoredUser = { _id: ObjectId; name: string; email: string; banned?: boolean | null };

export async function findUserById(id: string) {
  if (!ObjectId.isValid(id)) return null;
  return authDb.collection<StoredUser>("user").findOne({ _id: new ObjectId(id) });
}
