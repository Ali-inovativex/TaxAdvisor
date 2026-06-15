/**
 * Server-side product catalog store (MongoDB-backed).
 *
 * The seed catalog lives in `src/data/products.ts`. Products are stored in the
 * `products` collection in MongoDB. On first access, if the collection is empty
 * it is automatically seeded from the seed catalog, so a fresh database becomes
 * usable with no manual migration step.
 *
 * All server-side product reads should go through `getCatalog()` so admin edits
 * persisted in the database are reflected across the app.
 *
 * NOTE: import this only from server code (API routes / server components).
 */

import { getDb } from "@/lib/mongodb";
import { PRODUCTS } from "@/data/products";
import type { Product } from "@/lib/types";

const COLLECTION = "products";

/** Strip MongoDB's internal `_id` so we return clean `Product` objects. */
function stripId(doc: Record<string, unknown>): Product {
  const { _id, ...rest } = doc;
  void _id;
  return rest as unknown as Product;
}

async function productsCollection() {
  const db = await getDb();
  return db.collection(COLLECTION);
}

/**
 * Ensure the collection has data. Seeds from the static catalog on first run.
 * A unique index on `id` keeps product ids distinct.
 */
async function ensureSeeded(): Promise<void> {
  const col = await productsCollection();
  await col.createIndex({ id: 1 }, { unique: true });
  const count = await col.countDocuments();
  if (count === 0) {
    await col.insertMany(PRODUCTS.map((p) => ({ ...p })));
  }
}

/** Read the full catalog (seeds on first run). Falls back to the seed on error. */
export async function getCatalog(): Promise<Product[]> {
  try {
    await ensureSeeded();
    const col = await productsCollection();
    const docs = await col.find({}).toArray();
    if (docs.length > 0) return docs.map(stripId);
  } catch (err) {
    console.error("getCatalog: falling back to seed catalog —", err);
  }
  return PRODUCTS;
}

/** Persist a new catalog, replacing the existing collection contents. */
export async function saveCatalog(products: Product[]): Promise<void> {
  const col = await productsCollection();
  await col.deleteMany({});
  if (products.length > 0) {
    await col.insertMany(products.map((p) => ({ ...p })));
  }
}

/** Revert the catalog to the static seed data. */
export async function resetCatalog(): Promise<void> {
  await saveCatalog(PRODUCTS);
}

/** Look up a single product by id from the persisted catalog. */
export async function getCatalogProductById(id: string): Promise<Product | undefined> {
  try {
    await ensureSeeded();
    const col = await productsCollection();
    const doc = await col.findOne({ id });
    if (doc) return stripId(doc);
  } catch (err) {
    console.error("getCatalogProductById: falling back to seed —", err);
    return PRODUCTS.find((p) => p.id === id);
  }
  return undefined;
}
