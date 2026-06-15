/**
 * One-off database seed/migration script.
 *
 * Loads the static seed catalog from `src/data/products.ts` and writes it into
 * the MongoDB `products` collection, creating a unique index on `id`.
 *
 * Run with:
 *   npm run db:seed
 *
 * which executes:
 *   node --env-file=.env.local --experimental-strip-types scripts/seed.ts
 *
 * The type-only import of `@/lib/types` inside products.ts is erased at runtime,
 * so no path-alias resolution is required.
 */

import { MongoClient } from "mongodb";
import { PRODUCTS } from "../src/data/products.ts";

async function main() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB ?? "taxadvisor";

  if (!uri || uri.includes("<password>") || uri.includes("<user>")) {
    console.error(
      "✗ MONGODB_URI is not set to a real connection string. Edit .env.local first.",
    );
    process.exit(1);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const col = client.db(dbName).collection("products");

    await col.createIndex({ id: 1 }, { unique: true });
    await col.deleteMany({});
    const result = await col.insertMany(PRODUCTS.map((p) => ({ ...p })));

    console.log(
      `✓ Seeded ${result.insertedCount} products into "${dbName}.products".`,
    );
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("✗ Seed failed:", err);
  process.exit(1);
});
