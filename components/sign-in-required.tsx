/**
 * components/sign-in-required.tsx
 *
 * What /dashboard and /wishlist show a signed-out visitor (v1.13), instead of
 * redirecting them away, and the body of the /signin page (v1.15): a card with
 * one prominent "Sign in with Steam" button and, below it, the demo account
 * (v1.15): its username and password, and a form to sign in with them.
 * Signing in either way brings the visitor back to the same page
 * (lib/auth/sign-in-link.ts). Public pages are linked below, so the card is
 * never a dead end.
 *
 * A Server Component: no JavaScript is needed to read it or to sign in.
 */
import Link from "next/link";

import { pageContainer } from "@/components/layout-width";
import { safeReturnPath, signInHref } from "@/lib/auth/sign-in-link";
import { DEMO_PASSWORD, DEMO_USERNAME, isDemoAccountEnabled } from "@/lib/demo/credentials";

export function SteamSignInButton({ returnTo, size = "lg" }: { returnTo?: string | null; size?: "sm" | "lg" }) {
  return (
    // A plain <a>, never next/link: a prefetch must not start the OpenID flow (doc 6.2).
    <a
      href={signInHref(returnTo)}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-steam-400 font-semibold text-slate-950 shadow-sm transition-colors hover:bg-steam-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steam-200 focus-visible:ring-offset-2 focus-visible:ring-offset-chrome ${
        size === "lg" ? "min-h-12 px-6 text-base" : "min-h-10 px-3.5 text-sm"
      }`}
    >
      <SteamMark className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
      Sign in with Steam
    </a>
  );
}

/** A plain disc-and-piston glyph for the button. Not Valve's logo. */
function SteamMark({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="16" cy="8" r="3.5" />
      <circle cx="8.5" cy="15.5" r="2.5" />
      <path d="M13.2 10.3 10.4 13.6" strokeLinecap="round" />
    </svg>
  );
}

/** Why the last demo sign-in failed (?demo_error=, set by POST /api/auth/demo). */
export type DemoErrorCode = "invalid" | "rate_limited" | "server_error";

const DEMO_ERROR_MESSAGES: Record<DemoErrorCode, string> = {
  invalid: `That username or password isn't right. Use ${DEMO_USERNAME} and ${DEMO_PASSWORD}.`,
  rate_limited: "Too many sign-in attempts. Wait a minute, then try again.",
  server_error: "We couldn't sign you in just now. Please try again in a moment.",
};

/** One of our codes for a ?demo_error= value, or null. Never echoes the URL. */
export function demoErrorCode(raw: string | string[] | undefined): DemoErrorCode | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === undefined || value === "") return null;
  return value === "invalid" || value === "rate_limited" ? value : "server_error";
}

/** Shared look for the two demo fields. */
const fieldClass =
  "mt-1 block min-h-11 w-full rounded-lg border border-slate-700 bg-surface px-3 text-base text-white placeholder:text-slate-500 focus:border-steam-400 focus:outline-none focus:ring-2 focus:ring-steam-400/40";

/**
 * The demo account: its credentials in plain view, and a form that posts them
 * to /api/auth/demo. A plain HTML form, so it works before JavaScript loads.
 */
export function DemoSignIn({ returnTo, error = null }: { returnTo?: string | null; error?: DemoErrorCode | null }) {
  const next = safeReturnPath(returnTo);
  return (
    <section aria-labelledby="demo-sign-in-heading" className="rounded-2xl border border-slate-800 bg-surface-raised p-5 text-left">
      <h3 id="demo-sign-in-heading" className="text-base font-semibold text-white">
        No Steam account? Use the demo account
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-400">
        A sample Steam profile with its own library, playtimes and wishlist. Sign in with:
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-slate-400">Username</dt>
        <dd>
          <code className="rounded bg-chrome px-1.5 py-0.5 font-mono text-steam-200">{DEMO_USERNAME}</code>
        </dd>
        <dt className="text-slate-400">Password</dt>
        <dd>
          <code className="rounded bg-chrome px-1.5 py-0.5 font-mono text-steam-200">{DEMO_PASSWORD}</code>
        </dd>
      </dl>
      {error ? (
        <p role="alert" className="mt-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          {DEMO_ERROR_MESSAGES[error]}
        </p>
      ) : null}
      <form method="post" action="/api/auth/demo" className="mt-4 grid gap-3 sm:grid-cols-2">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <label className="block text-sm font-medium text-slate-300">
          Username
          <input
            name="username"
            type="text"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={64}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-medium text-slate-300">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            maxLength={128}
            className={fieldClass}
          />
        </label>
        <button
          type="submit"
          className="min-h-11 rounded-xl border border-steam-400/60 px-4 text-sm font-semibold text-steam-200 transition-colors hover:bg-steam-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steam-300 sm:col-span-2"
        >
          Sign in to the demo
        </button>
      </form>
    </section>
  );
}

const DEFAULT_HEADING = "Steam Account Required";
const DEFAULT_MESSAGE =
  "Connect your Steam account to view your personalized dashboard, track your wishlist deals, and sync your game collection.";

export function SignInRequired({
  returnTo,
  title,
  heading = DEFAULT_HEADING,
  message = DEFAULT_MESSAGE,
  demoError = null,
}: {
  returnTo: string | null;
  title: string;
  heading?: string;
  message?: string;
  demoError?: DemoErrorCode | null;
}) {
  const demo = isDemoAccountEnabled();
  return (
    <div className={pageContainer}>
      <h1 className="sr-only">{title}</h1>
      <section
        aria-labelledby="sign-in-required-heading"
        className="mx-auto mt-6 max-w-xl rounded-3xl border border-slate-800 bg-chrome px-6 py-10 text-center shadow-lg shadow-black/20 sm:mt-12 sm:px-10"
      >
        <div aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-steam-400/10 text-steam-300 ring-1 ring-steam-400/30">
          <SteamMark className="h-7 w-7" />
        </div>
        <h2 id="sign-in-required-heading" className="mt-5 text-2xl font-semibold tracking-tight text-white">
          {heading}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">{message}</p>
        <div className="mt-7">
          <SteamSignInButton returnTo={returnTo} />
        </div>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          You sign in on Steam&rsquo;s own site. SteamGauge never sees your password, and only reads what your Steam
          privacy settings allow.
        </p>
        {demo ? (
          <div className="mt-7">
            <DemoSignIn returnTo={returnTo} error={demoError} />
          </div>
        ) : null}
        <p className="mt-6 border-t border-slate-800 pt-5 text-sm text-slate-400">
          Or keep browsing without an account:{" "}
          <Link href="/deals" className="font-medium text-steam-300 underline-offset-2 hover:underline">
            today&rsquo;s deals
          </Link>
        </p>
      </section>
    </div>
  );
}
