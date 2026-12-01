/* Live rows for the "Off the clock" revision log. Every fetch is server-side,
   cached by Next, and returns null on any failure (including at build time),
   in which case its row is simply not drawn. */
import { profile } from "@/lib/content";

const PRIVATE = /openarc|applyos/i;
const get = async (url: string, revalidate: number, headers?: Record<string, string>) => {
  try {
    const res = await fetch(url, { next: { revalidate }, headers, signal: AbortSignal.timeout(4000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
};

const VERBS: Record<string, string> = {
  PushEvent: "Pushed to",
  PullRequestEvent: "Pull request on",
  CreateEvent: "Created",
  ReleaseEvent: "Released",
  IssuesEvent: "Issue on",
  IssueCommentEvent: "Commented on",
  WatchEvent: "Starred",
  ForkEvent: "Forked",
};

export type Activity = { verb: string; repo: string; href: string; date: string };

export async function lastActivity(): Promise<Activity | null> {
  const events = await get(`https://api.github.com/users/${profile.githubHandle}/events/public?per_page=30`, 3600, {
    Accept: "application/vnd.github+json",
  });
  if (!Array.isArray(events)) return null;
  // prefer a push; fall back to whatever was public and most recent
  const fine = events.filter((e) => typeof e?.repo?.name === "string" && !PRIVATE.test(e.repo.name) && typeof e.created_at === "string");
  const e = fine.find((x) => x.type === "PushEvent") ?? fine[0];
  if (!e) return null;
  return { verb: VERBS[e.type] ?? "Activity on", repo: e.repo.name, href: `https://github.com/${e.repo.name}`, date: e.created_at.slice(0, 10) };
}

export type Package = { version: string; date: string };

export async function notchVersion(): Promise<Package | null> {
  const pkg = await get("https://pub.dev/api/packages/notch", 3600);
  const version = pkg?.latest?.version;
  if (typeof version !== "string") return null;
  return { version, date: typeof pkg.latest.published === "string" ? pkg.latest.published.slice(0, 10) : "" };
}

export type Track = { track: string; artist: string; live: boolean };

/* optional: only when LASTFM_API_KEY and LASTFM_USER are both set */
export async function nowPlaying(): Promise<Track | null> {
  const key = process.env.LASTFM_API_KEY;
  const user = process.env.LASTFM_USER;
  if (!key || !user) return null;
  const data = await get(
    `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(user)}&api_key=${encodeURIComponent(key)}&format=json&limit=1`,
    300,
  );
  const t = data?.recenttracks?.track?.[0];
  const track = t?.name;
  const artist = t?.artist?.["#text"];
  if (typeof track !== "string" || typeof artist !== "string" || !track) return null;
  return { track, artist, live: t["@attr"]?.nowplaying === "true" };
}
