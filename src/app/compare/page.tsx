"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ComparisonTable } from "@/components/products/ComparisonTable";
import { PRODUCTS } from "@/data/products";
import type { Product, SupportFeatureKey } from "@/lib/types";
import { formatPrice, cn } from "@/lib/utils";

/** Attributes the user can compare products by. */
const COMPARE_OPTIONS: { value: string; label: string }[] = [
  { value: "price", label: "Price" },
  { value: "salaryIncome", label: "Salary income" },
  { value: "donations", label: "Donations" },
  { value: "medicalExpenses", label: "Medical expenses" },
  { value: "investmentIncome", label: "Investment income" },
  { value: "rentalIncome", label: "Rental income" },
  { value: "freelanceIncome", label: "Freelance income" },
  { value: "businessExpenses", label: "Business expenses" },
  { value: "expertHelp", label: "Expert help" },
  { value: "fullService", label: "Full service" },
  { value: "corporateFiling", label: "Corporate filing" },
  { value: "nilCorporateReturn", label: "Nil return" },
];

function CompareContent() {
  const searchParams = useSearchParams();
  const initialIds = searchParams.get("products")?.split(",").filter(Boolean) ?? [];

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length > 0 ? initialIds : ["free", "deluxe", "premier"],
  );
  const [compareBy, setCompareBy] = useState<string>("price");

  // Load the merged catalog (reflects admin edits); fall back to the seed.
  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.products)) setProducts(data.products);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function toggleProduct(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  const selectedProducts = products.filter((p) => selectedIds.includes(p.id));

  // Order the compared products by the chosen attribute.
  const orderedProducts = useMemo(() => {
    const list = [...selectedProducts];
    if (compareBy === "price") {
      return list.sort((a, b) => a.price - b.price);
    }
    const key = compareBy as SupportFeatureKey;
    return list.sort((a, b) => Number(b.supports[key]) - Number(a.supports[key]));
  }, [selectedProducts, compareBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Compare Products</h1>
        <p className="mt-2 text-lg text-slate-600">
          Select products below to compare features side by side.
        </p>
      </div>

      {/* Product selector */}
      <div className="mb-6 flex flex-wrap gap-2">
        {products.map((product) => {
          const isSelected = selectedIds.includes(product.id);
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => toggleProduct(product.id)}
              className={cn(
                "rounded-lg border-2 px-4 py-2 text-sm font-medium transition-colors",
                isSelected
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
              )}
            >
              {product.name}{" "}
              <span className="text-slate-400">({formatPrice(product.price, product.currency)})</span>
            </button>
          );
        })}
      </div>

      {/* Compare by */}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <label htmlFor="compare-by" className="text-sm font-medium text-slate-700">
          Compare products by:
        </label>
        <select
          id="compare-by"
          value={compareBy}
          onChange={(e) => setCompareBy(e.target.value)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          {COMPARE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <ComparisonTable
        products={orderedProducts}
        highlightKey={compareBy}
        featureKeys={COMPARE_OPTIONS.filter((o) => o.value !== "price").map((o) => o.value)}
      />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500">Loading comparison…</div>}>
      <CompareContent />
    </Suspense>
  );
}
