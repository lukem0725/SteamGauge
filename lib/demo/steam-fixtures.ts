/**
 * lib/demo/steam-fixtures.ts  (v1.15)
 *
 * Steam's answers for the demo account (lib/demo/credentials.ts), shaped
 * exactly like the real Web API responses, so they flow through the same
 * cache, parsers, Deals flags and wishlist merge as a real profile's.
 *
 * lib/steam/client.ts asks `demoSteamResponse` before every Web API call: for
 * the demo SteamID it returns sample data and Steam is never contacted (no
 * key sent, no quota spent). Every app is a real Steam app, so names, art,
 * prices, reviews and deals come from Steam as usual; only the library,
 * playtimes and wishlist are made up.
 *
 * Times are relative to now ("last played 3 days ago"), so the profile never
 * looks years out of date.
 */
import { DEMO_PERSONA_NAME, DEMO_STEAMID } from "./credentials";

interface DemoGame {
  readonly appid: number;
  readonly name: string;
  /** All-time playtime in minutes; 0 puts the game in the unplayed backlog. */
  readonly minutes: number;
  /** Minutes in the last two weeks (Steam's "recently played"). */
  readonly recentMinutes?: number;
  /** Days since last played; absent for never-played games. */
  readonly lastPlayedDaysAgo?: number;
}

/** 30 owned games: a mix of long favourites, recent plays and a backlog. */
export const DEMO_LIBRARY: readonly DemoGame[] = [
  { appid: 730, name: "Counter-Strike 2", minutes: 41_280, recentMinutes: 540, lastPlayedDaysAgo: 1 },
  { appid: 1245620, name: "ELDEN RING", minutes: 9_870, recentMinutes: 760, lastPlayedDaysAgo: 2 },
  { appid: 413150, name: "Stardew Valley", minutes: 7_340, lastPlayedDaysAgo: 40 },
  { appid: 1086940, name: "Baldur's Gate 3", minutes: 6_910, recentMinutes: 300, lastPlayedDaysAgo: 4 },
  { appid: 105600, name: "Terraria", minutes: 5_420, lastPlayedDaysAgo: 120 },
  { appid: 292030, name: "The Witcher 3: Wild Hunt", minutes: 4_880, lastPlayedDaysAgo: 210 },
  { appid: 570, name: "Dota 2", minutes: 4_150, lastPlayedDaysAgo: 365 },
  { appid: 1091500, name: "Cyberpunk 2077", minutes: 3_960, lastPlayedDaysAgo: 75 },
  { appid: 367520, name: "Hollow Knight", minutes: 2_710, lastPlayedDaysAgo: 160 },
  { appid: 892970, name: "Valheim", minutes: 2_380, lastPlayedDaysAgo: 95 },
  { appid: 553850, name: "HELLDIVERS 2", minutes: 2_150, recentMinutes: 410, lastPlayedDaysAgo: 0 },
  { appid: 1145360, name: "Hades", minutes: 1_960, lastPlayedDaysAgo: 230 },
  { appid: 427520, name: "Factorio", minutes: 1_840, lastPlayedDaysAgo: 18 },
  { appid: 646570, name: "Slay the Spire", minutes: 1_620, recentMinutes: 95, lastPlayedDaysAgo: 6 },
  { appid: 440, name: "Team Fortress 2", minutes: 1_480, lastPlayedDaysAgo: 600 },
  { appid: 271590, name: "Grand Theft Auto V Legacy", minutes: 1_390, lastPlayedDaysAgo: 300 },
  { appid: 1794680, name: "Vampire Survivors", minutes: 980, lastPlayedDaysAgo: 55 },
  { appid: 588650, name: "Dead Cells", minutes: 860, lastPlayedDaysAgo: 400 },
  { appid: 620, name: "Portal 2", minutes: 720, lastPlayedDaysAgo: 800 },
  { appid: 289070, name: "Sid Meier's Civilization VI", minutes: 640, lastPlayedDaysAgo: 140 },
  { appid: 4000, name: "Garry's Mod", minutes: 590, lastPlayedDaysAgo: 900 },
  { appid: 220, name: "Half-Life 2", minutes: 610, lastPlayedDaysAgo: 1_100 },
  { appid: 400, name: "Portal", minutes: 230, lastPlayedDaysAgo: 1_200 },
  { appid: 504230, name: "Celeste", minutes: 45, lastPlayedDaysAgo: 500 },
  // The unplayed backlog: bought, never started.
  { appid: 1174180, name: "Red Dead Redemption 2", minutes: 0 },
  { appid: 814380, name: "Sekiro: Shadows Die Twice", minutes: 0 },
  { appid: 374320, name: "DARK SOULS III", minutes: 0 },
  { appid: 268910, name: "Cuphead", minutes: 0 },
  { appid: 239140, name: "Dying Light", minutes: 0 },
  { appid: 218620, name: "PAYDAY 2", minutes: 0 },
];

interface DemoWish {
  readonly appid: number;
  /** Steam wishlist rank: 1 is the top. */
  readonly priority: number;
  readonly addedDaysAgo: number;
}

/** 13 games on the demo profile's Steam wishlist. */
export const DEMO_WISHLIST: readonly DemoWish[] = [
  { appid: 2358720, priority: 1, addedDaysAgo: 12 }, // Black Myth: Wukong
  { appid: 1593500, priority: 2, addedDaysAgo: 30 }, // God of War
  { appid: 2050650, priority: 3, addedDaysAgo: 45 }, // Resident Evil 4
  { appid: 1817070, priority: 4, addedDaysAgo: 60 }, // Marvel's Spider-Man Remastered
  { appid: 1426210, priority: 5, addedDaysAgo: 90 }, // It Takes Two
  { appid: 526870, priority: 6, addedDaysAgo: 100 }, // Satisfactory
  { appid: 990080, priority: 7, addedDaysAgo: 140 }, // Hogwarts Legacy
  { appid: 1158310, priority: 8, addedDaysAgo: 170 }, // Crusader Kings III
  { appid: 281990, priority: 9, addedDaysAgo: 200 }, // Stellaris
  { appid: 546560, priority: 10, addedDaysAgo: 260 }, // Half-Life: Alyx
  { appid: 1966720, priority: 11, addedDaysAgo: 8 }, // Lethal Company
  { appid: 1888930, priority: 12, addedDaysAgo: 330 }, // The Last of Us Part I
  { appid: 2246340, priority: 13, addedDaysAgo: 3 }, // Monster Hunter Wilds
];

const DAY_SECONDS = 86_400;
/** When the demo account was "created" on Steam (Mar 4, 2016). */
const DEMO_CREATED_UNIX = 1_457_049_600;

function daysAgoUnix(days: number, nowMs: number): number {
  return Math.floor(nowMs / 1000) - Math.round(days * DAY_SECONDS);
}

function ownedGame(game: DemoGame, nowMs: number) {
  return {
    appid: game.appid,
    name: game.name,
    playtime_forever: game.minutes,
    ...(game.recentMinutes ? { playtime_2weeks: game.recentMinutes } : {}),
    rtime_last_played: game.lastPlayedDaysAgo === undefined ? 0 : daysAgoUnix(game.lastPlayedDaysAgo, nowMs),
    has_community_visible_stats: true,
  };
}

/** Methods answered for the demo profile, and the parameter holding the SteamID. */
const DEMO_METHODS = {
  GetPlayerSummaries: "steamids",
  GetOwnedGames: "steamid",
  GetRecentlyPlayedGames: "steamid",
  GetWishlist: "steamid",
} as const;

type Params = Readonly<Record<string, string | number | boolean | undefined>>;

/**
 * Steam's answer for a Web API call about the demo profile, or undefined for
 * any other call (which then goes to Steam as usual).
 */
export function demoSteamResponse(method: string, params: Params, nowMs: number = Date.now()): unknown {
  if (!Object.prototype.hasOwnProperty.call(DEMO_METHODS, method)) return undefined;
  const param = DEMO_METHODS[method as keyof typeof DEMO_METHODS];
  if (String(params[param] ?? "") !== DEMO_STEAMID) return undefined;

  switch (method as keyof typeof DEMO_METHODS) {
    case "GetPlayerSummaries":
      return {
        response: {
          players: [
            {
              steamid: DEMO_STEAMID,
              personaname: DEMO_PERSONA_NAME,
              profileurl: null,
              avatar: null,
              avatarmedium: null,
              avatarfull: null,
              communityvisibilitystate: 3,
              personastate: 1,
              timecreated: DEMO_CREATED_UNIX,
              lastlogoff: daysAgoUnix(0.1, nowMs),
              loccountrycode: "US",
            },
          ],
        },
      };
    case "GetOwnedGames":
      return {
        response: {
          game_count: DEMO_LIBRARY.length,
          games: DEMO_LIBRARY.map((game) => ownedGame(game, nowMs)),
        },
      };
    case "GetRecentlyPlayedGames": {
      const recent = DEMO_LIBRARY.filter((game) => (game.recentMinutes ?? 0) > 0);
      return { response: { total_count: recent.length, games: recent.map((game) => ownedGame(game, nowMs)) } };
    }
    case "GetWishlist":
      return {
        response: {
          items: DEMO_WISHLIST.map((wish) => ({
            appid: wish.appid,
            priority: wish.priority,
            date_added: daysAgoUnix(wish.addedDaysAgo, nowMs),
          })),
        },
      };
  }
}
