import { profile } from "./content";

/* Server-side fetches for the "Right now" panel. Every one of them returns
   null on any failure (offline build, rate limit, bad JSON), and the panel
   simply leaves that line out. */

const PRIVATE = /openarc|applyos/i;

export type Activity = { verb: string; repo: string; href: string; when: string };

const VERBS: Record<string, string> = {
  PushEvent: "Pushed to",
  PullRequestEvent: "Pull request on",
  PullRequestReviewEvent: "Reviewed a pull request on",
  IssuesEvent: "Issue on",
  IssueCommentEvent: "Commented on",
  CreateEvent: "Created",
  ReleaseEvent: "Released",
  WatchEvent: "Starred",
  ForkEvent: "Forked",
  PublicEvent: "Open-sourced",
};

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

async function json(url: string, revalidate: number): Promise<unknown> {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      signal: AbortSignal.timeout(4000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/* Latest public GitHub activity, one line per repo, newest first. */
export async function githubActivity(limit = 3): Promise<Activity[]> {
  const data = await json(`https://api.github.com/users/${profile.githubHandle}/events/public?per_page=30`, 3600);
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  const out: Activity[] = [];
  for (const e of data as { type?: string; repo?: { name?: string }; created_at?: string }[]) {
    const repo = e.repo?.name;
    const at = e.created_at ? new Date(e.created_at) : null;
    if (!repo || !at || Number.isNaN(at.getTime())) continue;
    if (PRIVATE.test(repo) || seen.has(repo)) continue;
    seen.add(repo);
    out.push({
      verb: VERBS[e.type ?? ""] ?? "Active on",
      repo: repo.startsWith(`${profile.githubHandle}/`) ? repo.slice(profile.githubHandle.length + 1) : repo,
      href: `https://github.com/${repo}`,
      when: day.format(at),
    });
    if (out.length === limit) break;
  }
  return out;
}

/* Current notch version on pub.dev. */
export async function notchVersion(): Promise<string | null> {
  const data = (await json("https://pub.dev/api/packages/notch", 3600)) as { latest?: { version?: unknown } } | null;
  const v = data?.latest?.version;
  return typeof v === "string" && /^[\w.+-]{1,24}$/.test(v) ? v : null;
}

/* Most recent last.fm scrobble. Only runs when both env vars are set. */
export async function lastPlayed(): Promise<{ track: string; artist: string; live: boolean } | null> {
  const key = process.env.LASTFM_API_KEY;
  const user = process.env.LASTFM_USER;
  if (!key || !user) return null;
  const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&limit=1&format=json&user=${encodeURIComponent(user)}&api_key=${encodeURIComponent(key)}`;
  const data = (await json(url, 300)) as {
    recenttracks?: { track?: { name?: string; artist?: { "#text"?: string }; "@attr"?: { nowplaying?: string } }[] };
  } | null;
  const t = data?.recenttracks?.track?.[0];
  const artist = t?.artist?.["#text"];
  if (!t?.name || !artist) return null;
  return { track: t.name, artist, live: t["@attr"]?.nowplaying === "true" };
}
