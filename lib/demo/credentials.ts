/**
 * lib/demo/credentials.ts  (v1.15)
 *
 * The demo account: a sample Steam profile anyone can sign in to with a
 * username and password shown on the sign-in page, so a grader without a
 * Steam account can try every signed-in feature (Dashboard, Wishlist,
 * personal Deals filters, Watch).
 *
 * Pure and dependency-free: the sign-in page shows these values, and the
 * server checks them. They are not secrets, and they unlock nothing but the
 * demo profile, whose Steam data is sample data (lib/demo/steam-fixtures.ts)
 * and whose watchlist is reset at every demo sign-in.
 */

export const DEMO_USERNAME = "demo";
export const DEMO_PASSWORD = "steamgauge";

/**
 * The demo profile's SteamID. It has the SteamID64 shape our validators and
 * the users table require (7656119 + 10 digits), but it is below the first
 * real individual account (76561197960265728), so it can never be a real
 * person's profile. Steam is never asked about it.
 */
export const DEMO_STEAMID = "76561190000000000";
export const DEMO_PERSONA_NAME = "Demo Player";

export function isDemoSteamId(steamid: unknown): boolean {
  return steamid === DEMO_STEAMID;
}

/** Set DEMO_ACCOUNT=off in the environment to turn demo sign-in off. */
export function isDemoAccountEnabled(): boolean {
  const value = typeof process === "undefined" ? undefined : process.env.DEMO_ACCOUNT;
  return (value ?? "").trim().toLowerCase() !== "off";
}
