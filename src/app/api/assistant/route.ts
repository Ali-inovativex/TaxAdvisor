import { NextResponse } from "next/server";
import { processMessage } from "@/lib/ai-assistant";

/** POST /api/assistant — simulated AI chat for product selection help. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string };

    if (!body.message || typeof body.message !== "string" || !body.message.trim()) {
      return NextResponse.json({ error: "Request body must include a non-empty `message`." }, { status: 400 });
    }

    const response = processMessage(body.message);
    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
