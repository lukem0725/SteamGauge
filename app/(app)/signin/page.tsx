/**
 * /signin  (v1.15)
 *
 * SteamGauge's sign-in page: "Sign in with Steam" and the demo account
 * (components/sign-in-required.tsx). The top bar's "Sign in" link, Deals'
 * Watch buttons and the game page's "Sign in to watch" lead here with
 * ?next=<page>, so either way of signing in returns to that page.
 *
 * A visitor who is already signed in goes straight on to ?next (or the
 * dashboard). A failed demo sign-in comes back here with ?demo_error=<code>,
 * shown as one of our own messages (never text from the URL).
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignInRequired, demoErrorCode } from "@/components/sign-in-required";
import { getCurrentSession } from "@/lib/auth/current-user";
import { POST_LOGIN_PATH } from "@/lib/auth/shared";
import { safeReturnPath } from "@/lib/auth/sign-in-link";

export const metadata: Metadata = { title: "Sign in · SteamGauge" };

// Depends on a cookie and the query string: never prerender or cache.
export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; demo_error?: string | string[] }>;
}) {
  const [session, params] = await Promise.all([getCurrentSession().catch(() => null), searchParams]);
  const next = safeReturnPath(Array.isArray(params.next) ? params.next[0] : params.next);
  if (session) redirect(next ?? POST_LOGIN_PATH);

  return (
    <SignInRequired
      returnTo={next}
      title="Sign in"
      heading="Sign in to SteamGauge"
      message="Sign in with Steam to see your library, playtime and wishlist deals. No Steam account? Use the demo account below."
      demoError={demoErrorCode(params.demo_error)}
    />
  );
}
