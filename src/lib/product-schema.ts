import { FEATURES } from "@/data/features";
import type { Product, SupportFeatureKey } from "@/lib/types";

const FEATURE_KEYS = FEATURES.map((f) => f.key);

export type SchemaIssue = { productId: string; field: string; message: string };

/** Validate a product catalog against the expected schema (shared client/server). */
export function validateProducts(products: unknown): { ok: boolean; issues: SchemaIssue[] } {
  const issues: SchemaIssue[] = [];

  if (!Array.isArray(products)) {
    return { ok: false, issues: [{ productId: "—", field: "root", message: "Products must be an array." }] };
  }

  const seenIds = new Set<string>();

  products.forEach((raw, index) => {
    const p = raw as Partial<Product>;
    const id = typeof p.id === "string" && p.id ? p.id : `#${index}`;

    const str = (field: keyof Product) => {
      if (typeof p[field] !== "string" || !(p[field] as string).trim()) {
        issues.push({ productId: id, field: String(field), message: `Missing or empty "${String(field)}".` });
      }
    };

    str("id");
    str("name");
    str("description");

    if (typeof p.id === "string") {
      if (seenIds.has(p.id)) issues.push({ productId: id, field: "id", message: "Duplicate product id." });
      seenIds.add(p.id);
    }

    if (typeof p.price !== "number" || Number.isNaN(p.price) || p.price < 0) {
      issues.push({ productId: id, field: "price", message: "Price must be a number >= 0." });
    }

    if (p.currency !== "CAD") {
      issues.push({ productId: id, field: "currency", message: 'Currency must be "CAD".' });
    }

    if (!Array.isArray(p.bestFor) || p.bestFor.length === 0) {
      issues.push({ productId: id, field: "bestFor", message: "bestFor must be a non-empty array." });
    } else if (!p.bestFor.every((t) => typeof t === "string")) {
      issues.push({ productId: id, field: "bestFor", message: "bestFor must contain only strings." });
    }

    if (typeof p.supports !== "object" || p.supports === null) {
      issues.push({ productId: id, field: "supports", message: "supports must be an object." });
    } else {
      const supports = p.supports as Record<string, unknown>;
      for (const key of FEATURE_KEYS) {
        if (typeof supports[key] !== "boolean") {
          issues.push({ productId: id, field: `supports.${key}`, message: "Must be a boolean (missing/invalid)." });
        }
      }
      for (const key of Object.keys(supports)) {
        if (!FEATURE_KEYS.includes(key as SupportFeatureKey)) {
          issues.push({ productId: id, field: `supports.${key}`, message: "Unknown feature key." });
        }
      }
    }
  });

  return { ok: issues.length === 0, issues };
}
