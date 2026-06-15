import { FEATURES } from "@/data/features";
import type { Product } from "@/lib/types";

/**
 * Human-facing "what's included / not included" copy for each product.
 *
 * This is presentational marketing copy and is intentionally kept SEPARATE from
 * the structured `supports` feature flags (which drive the recommendation engine
 * and comparison matrix). Some bullets here are descriptive sub-points that have
 * no 1:1 feature toggle (e.g. "expert chat", "progress tracking", "nil return"),
 * so they're listed verbatim instead of being derived from the feature set.
 *
 * Keyed by product id. Products without an entry fall back to a list derived
 * from their feature flags (see `getProductDetails`).
 */
export type ProductDetails = {
  highlights: string[];
  limitations: string[];
};

export const PRODUCT_DETAILS: Record<string, ProductDetails> = {
  free: {
    highlights: ["Salary income", "Student income", "Basic personal return", "Simple tax slips"],
    limitations: [
      "Medical expenses",
      "Donations",
      "Investment income",
      "Rental income",
      "Self-employment income",
      "Business income",
      "Expert help",
    ],
  },
  deluxe: {
    highlights: [
      "Everything in Free",
      "Medical expenses",
      "Donations",
      "Employment expenses",
      "Family-related deductions",
    ],
    limitations: ["Investment income", "Rental income", "Self-employment income", "Corporate tax filing"],
  },
  premier: {
    highlights: [
      "Everything in Deluxe",
      "Investment income",
      "Capital gains",
      "Foreign income",
      "Rental income",
    ],
    limitations: ["Self-employment income", "Corporate tax filing"],
  },
  "self-employed": {
    highlights: [
      "Salary income",
      "Student income",
      "Medical expenses",
      "Donations",
      "Investment income",
      "Rental income",
      "Freelance income",
      "Gig-work income",
      "Business expenses",
      "Home-office expenses",
      "Vehicle expenses",
    ],
    limitations: ["Incorporated business filing"],
  },
  "expert-assist": {
    highlights: [
      "All personal tax situations",
      "Expert chat",
      "Expert video call",
      "Expert review before filing",
    ],
    limitations: ["Full handoff filing", "Incorporated business filing"],
  },
  "expert-full-service": {
    highlights: [
      "All personal tax situations",
      "Document upload",
      "Expert prepares return",
      "Expert files return",
      "Progress tracking",
    ],
    limitations: ["Incorporated business filing"],
  },
  "business-corporate": {
    highlights: [
      "Corporate tax return",
      "Business revenue",
      "Business expenses",
      "Corporate filing review",
    ],
    limitations: ["Personal tax return"],
  },
  "nil-corporate": {
    highlights: ["Incorporated company filing", "No-revenue company", "Nil return"],
    limitations: ["Personal tax return", "Companies with revenue"],
  },
};

/**
 * Get the included / not-included copy for a product. Falls back to deriving the
 * lists from the product's feature flags when no explicit entry exists.
 */
export function getProductDetails(product: Product): ProductDetails {
  const explicit = PRODUCT_DETAILS[product.id];
  if (explicit) return explicit;

  return {
    highlights: FEATURES.filter((f) => product.supports[f.key]).map((f) => f.label),
    limitations: FEATURES.filter((f) => !product.supports[f.key]).map((f) => f.label),
  };
}
