/* Live data for Activity Monitor and the menu bar. Server-only fetches,
   cached by Next. Every field is null when its source is unreachable
   (including at build time), and the UI hides or softens that row. */
import { profile } from "./content";

export type Live = {
  push: { repo: string; branch: string; url: string; at: string } | null;
  notch: { version: string; at: string | null } | null;
  nowPlaying: { track: string; artist: string; url: string | null; live: boolean } | null;
};

const PRIVATE = /^(openarc|applyos)$/i;

/* fixed locale and zone, so server and client print the same string */
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(iso));

async function json(url: string, revalidate: number): Promise<unknown> {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "portfolio-site" },
      next: { revalidate },
      signal: AbortSignal.timeout(4000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

type GhEvent = { type?: string; public?: boolean; created_at?: string; repo?: { name?: string }; payload?: { ref?: string } };

async function lastPush(): Promise<Live["push"]> {
  const events = await json(`https://api.github.com/users/${profile.githubHandle}/events/public?per_page=30`, 3600);
  if (!Array.isArray(events)) return null;
  for (const e of events as GhEvent[]) {
    const full = e.repo?.name ?? "";
    const repo = full.split("/")[1] ?? "";
    if (e.type !== "PushEvent" || e.public === false || !repo || !e.created_at || PRIVATE.test(repo)) continue;
    return {
      repo,
      branch: (e.payload?.ref ?? "").replace("refs/heads/", ""),
      url: `https://github.com/${full}`,
      at: day(e.created_at),
    };
  }
  return null;
}

async function notchVersion(): Promise<Live["notch"]> {
  const pkg = (await json("https://pub.dev/api/packages/notch", 3600)) as { latest?: { version?: string; published?: string } } | null;
  const version = pkg?.latest?.version;
  if (typeof version !== "string") return null;
  const published = pkg?.latest?.published;
  return { version, at: typeof published === "string" ? day(published) : null };
}

type FmTrack = { name?: string; url?: string; artist?: { "#text"?: string }; "@attr"?: { nowplaying?: string } };

async function nowPlaying(): Promise<Live["nowPlaying"]> {
  const key = process.env.LASTFM_API_KEY;
  const user = process.env.LASTFM_USER;
  if (!key || !user) return null;
  const data = (await json(
    `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(user)}&api_key=${encodeURIComponent(key)}&format=json&limit=1`,
    300,
  )) as { recenttracks?: { track?: FmTrack[] | FmTrack } } | null;
  const raw = data?.recenttracks?.track;
  const t = Array.isArray(raw) ? raw[0] : raw;
  const artist = t?.artist?.["#text"];
  if (!t?.name || !artist) return null;
  return { track: t.name, artist, url: t.url ?? null, live: t["@attr"]?.nowplaying === "true" };
}

export async function getLive(): Promise<Live> {
  const [push, notch, np] = await Promise.all([lastPush(), notchVersion(), nowPlaying()]);
  return { push, notch, nowPlaying: np };
}
