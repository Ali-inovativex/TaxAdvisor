import { NextResponse } from "next/server";
import { getCatalog, saveCatalog, resetCatalog } from "@/lib/catalog";
import { validateProducts } from "@/lib/product-schema";
import { isAuthenticated } from "@/lib/auth";
import type { Product } from "@/lib/types";

/** GET /api/admin/products — return the current (possibly edited) catalog. */
export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ products: await getCatalog() });
}

/** PUT /api/admin/products — validate and persist an edited catalog. */
export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { products?: unknown };
    const result = validateProducts(body.products);

    if (!result.ok) {
      return NextResponse.json({ error: "Validation failed", issues: result.issues }, { status: 400 });
    }

    await saveCatalog(body.products as Product[]);
    return NextResponse.json({ ok: true, products: body.products });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}

/** DELETE /api/admin/products — revert to the seed catalog. */
export async function DELETE() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await resetCatalog();
  return NextResponse.json({ ok: true, products: await getCatalog() });
}
