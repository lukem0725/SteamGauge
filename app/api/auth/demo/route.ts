/**
 * POST /api/auth/demo  (v1.15)
 *
 * Signs in to the demo account (lib/demo/credentials.ts) with the username
 * and password shown on the sign-in page, for visitors without a Steam
 * account. The demo profile's Steam data is sample data (lib/demo/
 * steam-fixtures.ts); everything else works as for a real account.
 *
 * Form fields (application/x-www-form-urlencoded, from a plain HTML form so
 * it works without JavaScript): username, password, and next, the page to
 * return to (checked with safeReturnPath, as for Steam sign-in).
 *
 *   303 -> next, else /dashboard    signed in; new __Host-session cookie
 *   303 -> /signin?demo_error=...   invalid | rate_limited | server_error
 *   403 bad_origin                  not posted from our own origin
 *   404 not_found                   DEMO_ACCOUNT=off
 *
 * Each sign-in also empties the demo profile's SteamGauge watchlist, so every
 * visitor starts from the same state. Like the Steam routes it is limited to
 * 10 requests a minute per IP, and logs only a reason code.
 */
import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

import { errorResponse, rejectCrossOrigin } from "@/lib/api/respond";
import {
  POST_LOGIN_PATH,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  allowAuthRequest,
  authCookieOptions,
  constantTimeEqual,
  errorName,
  getAppOrigin,
  logAuthFailure,
  sha256Hex,
} from "@/lib/auth/shared";
import { safeReturnPath } from "@/lib/auth/sign-in-link";
import {
  DEMO_PASSWORD,
  DEMO_PERSONA_NAME,
  DEMO_STEAMID,
  DEMO_USERNAME,
  isDemoAccountEnabled,
} from "@/lib/demo/credentials";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs"; // node:crypto
export const dynamic = "force-dynamic";

/** The sign-in page, where a failed attempt is explained. */
const SIGN_IN_PAGE = "/signin";
const MAX_BODY_BYTES = 2_048;

type DemoError = "invalid" | "rate_limited" | "server_error";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;
  if (!isDemoAccountEnabled()) return errorResponse("not_found", 404);

  const origin = getAppOrigin();
  const form = await readForm(request);
  const next = safeReturnPath(form?.get("next") ?? undefined);

  let allowed: boolean;
  try {
    allowed = await allowAuthRequest(request);
  } catch (err) {
    // The limit could not be checked: refuse rather than allow (as Steam sign-in does).
    logAuthFailure("demo", "rate_limit_check_failed", { errorName: errorName(err) });
    return failure(origin, "server_error", next);
  }
  if (!allowed) return failure(origin, "rate_limited", next);

  const username = (form?.get("username") ?? "").trim().toLowerCase();
  const password = form?.get("password") ?? "";
  // Both compared every time, so a wrong username takes as long as a wrong password.
  const userOk = constantTimeEqual(username, DEMO_USERNAME);
  const passOk = constantTimeEqual(password, DEMO_PASSWORD);
  if (!userOk || !passOk) {
    logAuthFailure("demo", "wrong_credentials");
    return failure(origin, "invalid", next);
  }

  try {
    const db = getSupabaseAdmin();
    const nowMs = Date.now();

    const userUpsert = await db
      .from("users")
      .upsert(
        { steamid: DEMO_STEAMID, persona_name: DEMO_PERSONA_NAME, last_login_at: new Date(nowMs).toISOString() },
        { onConflict: "steamid" },
      );
    if (userUpsert.error) return serverError(origin, next, "user_write_failed", userUpsert.error.code);

    // A fresh start for every visitor: empty the demo profile's watchlist.
    const reset = await db.from("tracked_apps").delete().eq("user_steamid", DEMO_STEAMID);
    if (reset.error) return serverError(origin, next, "watchlist_reset_failed", reset.error.code);

    // A new random token on every sign-in (no session fixation), stored only as its hash.
    const sessionToken = randomBytes(32).toString("base64url");
    const sessionInsert = await db.from("sessions").insert({
      token_hash: sha256Hex(sessionToken),
      user_steamid: DEMO_STEAMID,
      expires_at: new Date(nowMs + SESSION_TTL_SECONDS * 1000).toISOString(),
    });
    if (sessionInsert.error) return serverError(origin, next, "session_write_failed", sessionInsert.error.code);

    const response = NextResponse.redirect(new URL(next ?? POST_LOGIN_PATH, origin), 303);
    response.cookies.set(SESSION_COOKIE, sessionToken, authCookieOptions(SESSION_TTL_SECONDS));
    return noStore(response);
  } catch (err) {
    logAuthFailure("demo", "unexpected", { errorName: errorName(err) });
    return failure(origin, "server_error", next);
  }
}

/** The form's fields, or null when the body is missing, too large or not a form. */
async function readForm(request: NextRequest): Promise<URLSearchParams | null> {
  const type = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!type.startsWith("application/x-www-form-urlencoded")) return null;
  try {
    const text = await request.text();
    return text.length <= MAX_BODY_BYTES ? new URLSearchParams(text) : null;
  } catch {
    return null;
  }
}

function serverError(origin: string, next: string | null, reason: string, dbCode?: string): NextResponse {
  logAuthFailure("demo", reason, { dbCode });
  return failure(origin, "server_error", next);
}

function failure(origin: string, code: DemoError, next: string | null): NextResponse {
  const url = new URL(SIGN_IN_PAGE, origin);
  url.searchParams.set("demo_error", code);
  if (next) url.searchParams.set("next", next);
  return noStore(NextResponse.redirect(url, 303));
}

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}
