import { cookies } from "next/headers";

/**
 * Minimal admin auth for the demo. Credentials default to the provided values
 * but can be overridden with env vars. On success a signed-ish session cookie
 * is set; `isAuthenticated()` checks it on the server.
 *
 * NOTE: This is intentionally simple for a demo and is NOT production-grade auth.
 */

export const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Test@1122";

export const SESSION_COOKIE = "ta_admin_session";
const SESSION_VALUE = "authenticated";

export function verifyCredentials(username: string, password: string): boolean {
  return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

/** Read the session cookie on the server and report whether the admin is logged in. */
export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === SESSION_VALUE;
}

export const SESSION_COOKIE_VALUE = SESSION_VALUE;
