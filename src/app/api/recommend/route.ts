import { NextResponse } from "next/server";
import { recommend, validateAnswers } from "@/lib/recommendation";
import { getCatalogProductById } from "@/lib/catalog";
import type { Answers } from "@/lib/types";

/** POST /api/recommend — score products against questionnaire answers. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { answers?: Answers };

    if (!body.answers || typeof body.answers !== "object") {
      return NextResponse.json(
        { error: "Request body must include an `answers` object." },
        { status: 400 },
      );
    }

    const validationErrors = validateAnswers(body.answers);
    if (validationErrors.length > 0) {
      return NextResponse.json({ error: "Validation failed", details: validationErrors }, { status: 400 });
    }

    const result = recommend(body.answers);

    // Reflect any admin price/name edits from the persisted catalog.
    const edited = await getCatalogProductById(result.recommendedProductId);
    if (edited) {
      result.price = edited.price;
      result.recommendedProductName = edited.name;
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
