import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";

/** GET /api/products — return the full product catalog (including admin edits). */
export async function GET() {
  return NextResponse.json({ products: await getCatalog() });
}
