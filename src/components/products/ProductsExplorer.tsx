"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { FEATURES } from "@/data/features";
import { ProductCard } from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";

type ProductType = "all" | "personal" | "expert" | "corporate";
type SortOrder = "price-asc" | "price-desc" | "default";

const TYPE_LABELS: Record<ProductType, string> = {
  all: "All",
  personal: "Personal",
  expert: "Expert",
  corporate: "Corporate",
};

/** Derive a product "type" from its capabilities. */
function productType(product: Product): Exclude<ProductType, "all"> {
  if (product.supports.corporateFiling || product.supports.nilCorporateReturn) return "corporate";
  if (product.supports.expertHelp || product.supports.fullService) return "expert";
  return "personal";
}

/**
 * Default display order (highest tier first). Products not listed here fall to
 * the end, preserving their catalog order.
 */
const DEFAULT_ORDER = [
  "business-corporate",
  "nil-corporate",
  "expert-full-service",
  "expert-assist",
  "self-employed",
  "premier",
  "deluxe",
  "free",
];

function byDefaultOrder(a: Product, b: Product): number {
  const ia = DEFAULT_ORDER.indexOf(a.id);
  const ib = DEFAULT_ORDER.indexOf(b.id);
  return (ia === -1 ? DEFAULT_ORDER.length : ia) - (ib === -1 ? DEFAULT_ORDER.length : ib);
}

/** Does a product match the free-text feature search? */
function matchesSearch(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (product.name.toLowerCase().includes(q)) return true;
  if (product.description.toLowerCase().includes(q)) return true;
  if (product.bestFor.some((tag) => tag.toLowerCase().includes(q))) return true;

  const supportedLabels = FEATURES.filter((f) => product.supports[f.key]).map((f) =>
    f.label.toLowerCase(),
  );
  return supportedLabels.some((label) => label.includes(q));
}

export function ProductsExplorer({ products }: { products: Product[] }) {
  const [type, setType] = useState<ProductType>("all");
  const [sort, setSort] = useState<SortOrder>("default");
  const [search, setSearch] = useState("");
  const [feature, setFeature] = useState<string>("all");

  const visible = useMemo(() => {
    let list = products.filter((p) => (type === "all" ? true : productType(p) === type));
    list = list.filter((p) => matchesSearch(p, search));
    if (feature !== "all") list = list.filter((p) => p.supports[feature as keyof Product["supports"]]);

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else list = [...list].sort(byDefaultOrder);

    return list;
  }, [products, type, sort, search, feature]);

  return (
    <div>
      {/* Controls */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Type filter */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by product type">
          {(Object.keys(TYPE_LABELS) as ProductType[]).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setType(value)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                type === value
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
              )}
            >
              {TYPE_LABELS[value]}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Search */}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by feature (e.g. rental, donations)…"
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 sm:w-72"
            aria-label="Search products by feature"
          />

          {/* Feature filter */}
          <select
            value={feature}
            onChange={(e) => setFeature(e.target.value)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            aria-label="Filter by supported feature"
          >
            <option value="all">Feature: Any</option>
            {FEATURES.map((f) => (
              <option key={f.key} value={f.key}>
                Supports: {f.label}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            aria-label="Sort products"
          >
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No products match your filters. Try clearing the search or selecting a different type.
        </p>
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500">
            Showing {visible.length} of {products.length} products
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
