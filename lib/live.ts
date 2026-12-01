/* Live cells for the save file. Server-only fetches, cached by Next and
   revalidated on a timer. Every function resolves to null on any failure
   (offline build, rate limit, bad payload) so the page renders without it. */

import { profile } from "./content";

// never surface the private repos, whatever the API returns
const HIDDEN = /^(openarc|applyos)$/i;

async function getJson(url: string, revalidate: number, headers?: Record<string, string>): Promise<unknown> {
  try {
    const res = await Promise.race([
      fetch(url, { next: { revalidate }, headers }),
      new Promise<null>((r) => setTimeout(() => r(null), 4000)),
    ]);
    if (!res || !res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export type Activity = { what: string; repo: string; href: string; iso: string; date: string };

type GhEvent = { type?: string; created_at?: string; repo?: { name?: string }; payload?: { action?: string; ref_type?: string } };

function verb(e: GhEvent): string | null {
  switch (e.type) {
    case "PushEvent":
      return "Pushed to";
    case "PullRequestEvent":
      return e.payload?.action === "opened" ? "Opened a pull request in" : null;
    case "ReleaseEvent":
      return "Published a release of";
    case "CreateEvent":
      return e.payload?.ref_type === "repository" ? "Created" : null;
    default:
      return null;
  }
}

/* Latest public activity on one of Mehul's own public repos.
   Commit messages are never read: only the repo name and the date. */
export async function latestActivity(): Promise<Activity | null> {
  const data = await getJson(`https://api.github.com/users/${profile.githubHandle}/events/public?per_page=30`, 3600, {
    Accept: "application/vnd.github+json",
  });
  if (!Array.isArray(data)) return null;
  for (const e of data as GhEvent[]) {
    const full = e.repo?.name ?? "";
    const [owner, name] = full.split("/");
    if (!name || owner.toLowerCase() !== profile.githubHandle.toLowerCase() || HIDDEN.test(name)) continue;
    const what = verb(e);
    const t = e.created_at ? new Date(e.created_at) : null;
    if (!what || !t || Number.isNaN(t.getTime())) continue;
    return { what, repo: name, href: `https://github.com/${owner}/${name}`, iso: t.toISOString(), date: day.format(t) };
  }
  return null;
}

export async function notchVersion(): Promise<string | null> {
  const data = (await getJson("https://pub.dev/api/packages/notch", 3600)) as { latest?: { version?: unknown } } | null;
  const v = data?.latest?.version;
  return typeof v === "string" && /^\d+\.\d+\.\d+/.test(v) ? v : null;
}

export type Track = { track: string; artist: string; live: boolean };

/* Optional: only when LASTFM_API_KEY and LASTFM_USER are set. */
export async function lastPlayed(): Promise<Track | null> {
  const key = process.env.LASTFM_API_KEY;
  const user = process.env.LASTFM_USER;
  if (!key || !user) return null;
  const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(user)}&api_key=${encodeURIComponent(key)}&format=json&limit=1`;
  const data = (await getJson(url, 300)) as {
    recenttracks?: { track?: { name?: string; artist?: { "#text"?: string }; "@attr"?: { nowplaying?: string } }[] };
  } | null;
  const t = data?.recenttracks?.track?.[0];
  const artist = t?.artist?.["#text"];
  if (!t?.name || !artist) return null;
  return { track: t.name, artist, live: t["@attr"]?.nowplaying === "true" };
}
