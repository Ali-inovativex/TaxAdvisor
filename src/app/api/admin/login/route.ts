import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_COOKIE_VALUE, verifyCredentials } from "@/lib/auth";

/** POST /api/admin/login — validate credentials and set a session cookie. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { username?: string; password?: string };

    if (!body.username || !body.password || !verifyCredentials(body.username, body.password)) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, SESSION_COOKIE_VALUE, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 hours
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
