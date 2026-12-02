/**
 * Database connections.
 *
 * We talk to ONE MongoDB Atlas database in two ways:
 *   1. `mongoClient` (official MongoDB driver) – used by Better Auth.
 *   2. `connectDB()` (Mongoose) – used by our own models in src/models.
 *
 * In development Next.js reloads files on every save. If we created a new
 * connection each time we would quickly hit Atlas' connection limit, so we
 * keep the connections on `globalThis` and reuse them.
 */
import mongoose from "mongoose";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  // We do not throw here so that `next build` can run without secrets.
  console.warn("[db] MONGODB_URI is not set. Add it to .env.local (see README).");
}

// Fallback lets the app compile; real requests will fail until the URI is set.
// (`||` also covers an empty value like `MONGODB_URI=` in .env.local)
const uri = MONGODB_URI || "mongodb://127.0.0.1:27017/portfolio-builder";

type Cache = {
  mongoClient?: MongoClient;
  mongoosePromise?: Promise<typeof mongoose>;
};

const globalCache = globalThis as unknown as { __db?: Cache };
const cache: Cache = (globalCache.__db ??= {});

/* ---------- 1. MongoDB driver client (for Better Auth) ---------- */

function createMongoClient() {
  const client = new MongoClient(uri, { maxPoolSize: 10 });

  // If the very first connection fails (a network hiccup while a server starts),
  // the driver keeps that closed connection and answers every later query with
  // "Topology is closed" until a restart. Forgetting it makes the next query
  // connect again. (client.close() cannot be used: a closed client stays closed.)
  const connect = client.connect.bind(client);
  client.connect = (async () => {
    try {
      return await connect();
    } catch (error) {
      (client as unknown as { topology?: unknown }).topology = undefined;
      throw error;
    }
  }) as typeof client.connect;

  return client;
}

// The driver connects lazily on the first query, so no `await` is needed here.
cache.mongoClient ??= createMongoClient();

export const mongoClient = cache.mongoClient;
export const authDb = mongoClient.db(); // database name comes from the URI

/* ---------- 2. Mongoose (for our own models) ---------- */

export async function connectDB() {
  cache.mongoosePromise ??= mongoose.connect(uri, { maxPoolSize: 10 });

  try {
    return await cache.mongoosePromise;
  } catch (error) {
    // Reset so the next request can try again.
    cache.mongoosePromise = undefined;
    throw error;
  }
}
