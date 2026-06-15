import { Fragment } from "react";
import type { Product } from "@/lib/types";
import { formatPrice, cn } from "@/lib/utils";
import { FEATURE_CATEGORIES, featuresByCategory } from "@/data/features";
import { getProductDetails } from "@/data/product-details";

export function ComparisonTable({
  products,
  highlightKey,
  featureKeys,
}: {
  products: Product[];
  highlightKey?: string;
  /** When provided, only these feature rows are shown (in this order). */
  featureKeys?: string[];
}) {
  const grouped = featuresByCategory();
  const allowed = featureKeys ? new Set(featureKeys) : null;
  const visibleByCategory = (category: (typeof FEATURE_CATEGORIES)[number]) =>
    allowed ? grouped[category].filter((f) => allowed.has(f.key)) : grouped[category];

  if (products.length === 0) {
    return (
      <p className="text-center text-slate-500">
        Select at least one product above to see the comparison.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="sticky left-0 z-10 bg-slate-50 px-4 py-3 text-left font-semibold text-slate-900">
              Feature
            </th>
            {products.map((product) => (
              <th key={product.id} className="px-4 py-3 text-center font-semibold text-slate-900">
                <div>{product.name}</div>
                <div
                  className={cn(
                    "mt-1 inline-block rounded-md px-2 text-brand-600",
                    highlightKey === "price" && "bg-brand-100 font-bold text-brand-700",
                  )}
                >
                  {formatPrice(product.price, product.currency)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-slate-100">
            <td className="sticky left-0 z-10 bg-white px-4 py-2 font-medium text-slate-700">Best for</td>
            {products.map((product) => (
              <td key={product.id} className="px-4 py-2 text-center text-slate-600">
                {product.bestFor.join(", ")}
              </td>
            ))}
          </tr>

          {/* Plain-language supported / not-supported summary */}
          <tr className="border-b border-slate-100 align-top">
            <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-slate-700">Supports</td>
            {products.map((product) => (
              <td key={product.id} className="px-4 py-3 text-center align-top">
                <ul className="inline-block space-y-1.5 text-left">
                  {getProductDetails(product).highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                      <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-accent-100 text-[9px] font-bold text-accent-600">
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
          <tr className="border-b border-slate-100 align-top">
            <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-slate-700">
              Does not support
            </td>
            {products.map((product) => {
              const { limitations } = getProductDetails(product);
              return (
                <td key={product.id} className="px-4 py-3 text-center align-top">
                  {limitations.length > 0 ? (
                    <ul className="inline-block space-y-1.5 text-left">
                      {limitations.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs text-slate-400">
                          <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-[9px] font-bold text-slate-400">
                            —
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              );
            })}
          </tr>

          {FEATURE_CATEGORIES.filter((category) => visibleByCategory(category).length > 0).map((category) => (
            <Fragment key={category}>
              <tr className="bg-slate-50">
                <td
                  colSpan={products.length + 1}
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  {category}
                </td>
              </tr>
              {visibleByCategory(category).map((feature) => {
                const isHighlighted = feature.key === highlightKey;
                return (
                <tr key={feature.key} className={cn("border-b border-slate-50", isHighlighted && "bg-brand-50")}>
                  <td
                    className={cn(
                      "sticky left-0 z-10 px-4 py-2 text-slate-700",
                      isHighlighted ? "bg-brand-50 font-semibold text-brand-700" : "bg-white",
                    )}
                    title={feature.description}
                  >
                    {feature.label}
                  </td>
                  {products.map((product) => (
                    <td key={product.id} className="px-4 py-2 text-center">
                      {product.supports[feature.key] ? (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-100 text-accent-600" aria-label="Supported">
                          ✓
                        </span>
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-400" aria-label="Not supported">
                          —
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
