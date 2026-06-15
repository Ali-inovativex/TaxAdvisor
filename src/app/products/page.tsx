import { ProductsExplorer } from "@/components/products/ProductsExplorer";
import { getCatalog } from "@/lib/catalog";

export const metadata = {
  title: "Products — TaxAdvisor",
  description: "Browse all available tax software products.",
};

// Read the catalog at request time so admin edits are reflected.
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Our Products</h1>
        <p className="mt-2 text-lg text-slate-600">
          {products.length} tax software products to fit every situation — from simple free returns to full-service corporate filing.
        </p>
      </div>

      <ProductsExplorer products={products} />
    </div>
  );
}
