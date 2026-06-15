/**
 * MongoDB connection helper.
 *
 * Uses a single cached `MongoClient` across hot-reloads in development (via a
 * global) and a normal module-scoped client in production. This prevents the
 * connection pool from being exhausted by Next.js recompiling on every change.
 *
 * Configure via environment variables (see `.env.example`):
 *   - MONGODB_URI : the full SRV connection string from your Atlas cluster
 *   - MONGODB_DB  : the database name (defaults to "taxadvisor")
 *
 * NOTE: import this only from server code (API routes / server components).
 */

import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "taxadvisor";

if (!uri) {
  throw new Error(
    "Missing MONGODB_URI environment variable. Add your MongoDB Atlas connection string to .env.local (see .env.example).",
  );
}

let clientPromise: Promise<MongoClient>;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (process.env.NODE_ENV === "development") {
  // Reuse the client across HMR reloads in dev.
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri).connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  clientPromise = new MongoClient(uri).connect();
}

/** Resolve the connected client. */
export async function getClient(): Promise<MongoClient> {
  return clientPromise;
}

/** Resolve the configured database. */
export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}

export { dbName };
