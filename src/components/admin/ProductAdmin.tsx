"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product, SupportFeatureKey } from "@/lib/types";
import { FEATURE_CATEGORIES, featuresByCategory } from "@/data/features";
import { validateProducts } from "@/lib/product-schema";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function ProductAdmin({ products: initialProducts }: { products: Product[] }) {
  const router = useRouter();
  const grouped = useMemo(() => featuresByCategory(), []);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validation = useMemo(() => validateProducts(products), [products]);

  function patchProduct(index: number, patch: Partial<Product>) {
    setProducts((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
    setMessage(null);
  }

  function toggleFeature(index: number, key: SupportFeatureKey) {
    setProducts((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, supports: { ...p.supports, [key]: !p.supports[key] } } : p,
      ),
    );
    setMessage(null);
  }

  async function handleSave() {
    setError(null);
    setMessage(null);

    const result = validateProducts(products);
    if (!result.ok) {
      setError(`Cannot save — ${result.issues.length} schema issue(s). See the validation panel below.`);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products }),
      });
      const data = await res.json();

      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data.error ?? "Failed to save.");
        return;
      }
      setMessage("Saved! Changes are now live across the app (Products, Compare, recommendations).");
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", { method: "DELETE" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.products)) {
        setProducts(data.products);
        setMessage("Reverted to the default seed catalog.");
      } else {
        setError(data.error ?? "Failed to reset.");
      }
    } catch {
      setError("Network error while resetting.");
    } finally {
      setSaving(false);
    }
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>Edit product configuration</CardTitle>
            <CardDescription>
              Edit fields and feature support below, then save. Changes persist server-side and apply across the app.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleSave} disabled={saving || !validation.ok}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
            <Button variant="outline" onClick={handleReset} disabled={saving}>
              Reset to default
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              Export JSON
            </Button>
            <Button variant="ghost" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </div>

        {message && (
          <div className="mt-4 rounded-lg bg-accent-50 px-4 py-3 text-sm text-accent-700">{message}</div>
        )}
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Validation panel */}
        <div className="mt-4">
          {validation.ok ? (
            <div className="rounded-lg bg-accent-50 px-4 py-3 text-sm text-accent-700">
              ✓ Schema valid — all {products.length} products pass validation.
            </div>
          ) : (
            <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <p className="mb-2 font-semibold">⚠️ {validation.issues.length} schema issue(s):</p>
              <ul className="space-y-1">
                {validation.issues.map((issue, i) => (
                  <li key={i}>
                    <span className="font-mono text-xs">{issue.productId}</span> · {issue.field}: {issue.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      {/* Editable product cards */}
      {products.map((product, index) => (
        <Card key={product.id || index}>
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-sm text-slate-400">id: {product.id}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Name</span>
              <input
                value={product.name}
                onChange={(e) => patchProduct(index, { name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-slate-700">Price (CAD)</span>
              <input
                type="number"
                min={0}
                value={product.price}
                onChange={(e) => patchProduct(index, { price: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
          </div>

          <label className="mt-4 block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Description</span>
            <textarea
              value={product.description}
              onChange={(e) => patchProduct(index, { description: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="mt-4 block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Best for (comma-separated)</span>
            <input
              value={product.bestFor.join(", ")}
              onChange={(e) =>
                patchProduct(index, {
                  bestFor: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-slate-700">Supported features</p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {FEATURE_CATEGORIES.map((category) => (
                <div key={category}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{category}</p>
                  <div className="space-y-1">
                    {grouped[category].map((feature) => (
                      <label key={feature.key} className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={Boolean(product.supports[feature.key])}
                          onChange={() => toggleFeature(index, feature.key)}
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        {feature.label}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
