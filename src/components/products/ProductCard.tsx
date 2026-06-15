import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getProductDetails } from "@/data/product-details";

export function ProductCard({ product }: { product: Product }) {
  const { highlights, limitations } = getProductDetails(product);

  return (
    <Card hover className="group relative flex flex-col overflow-hidden">
      {/* Hover sheen */}
      <div className="pointer-events-none absolute -inset-px -z-0 bg-gradient-to-br from-brand-500/0 via-brand-500/0 to-accent-500/0 opacity-0 transition-opacity duration-300 group-hover:from-brand-500/[0.04] group-hover:to-accent-500/[0.06] group-hover:opacity-100" />

      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>{product.name}</CardTitle>
          <span className="text-gradient whitespace-nowrap text-xl font-bold">
            {formatPrice(product.price, product.currency)}
          </span>
        </div>
        <CardDescription>{product.description}</CardDescription>
      </CardHeader>

      <div className="flex flex-1 flex-col">
        <div className="mb-4 flex flex-wrap gap-1.5">
          {product.bestFor.map((tag) => (
            <Badge key={tag} variant="info">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Includes / Not included */}
        <div className="mb-5 space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Supports</p>
            <ul className="space-y-1.5">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-accent-100 text-[10px] font-bold text-accent-600">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {limitations.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Does not support
              </p>
              <ul className="space-y-1.5">
                {limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-400">
                    <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-400">
                      —
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-auto flex gap-2">
          <Link
            href={`/compare?products=${product.id}`}
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-700"
          >
            Compare
          </Link>
          <Link
            href="/recommend"
            className="gradient-brand flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold text-white shadow-[0_8px_22px_-12px_rgba(124,58,237,0.9)] transition-transform hover:-translate-y-0.5"
          >
            Is this for me?
          </Link>
        </div>
      </div>
    </Card>
  );
}
