import { profile } from "@/lib/content";

/* ------------------------------------------------------------------
   Live readings for the "Right now" panel (components/live.tsx).
   Server only. Every reader returns null instead of throwing, so a
   dead network at build time or a rate limit renders "no signal"
   and never fails the build.
------------------------------------------------------------------ */

export const HOURLY = 3600;
const TIMEOUT_MS = 4000;

/* Private repos never show in the public feed; this is a second lock. */
const NEVER_SHOW = /openarc|applyos/i;

async function read<T>(url: string, revalidate: number, headers?: HeadersInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers,
      next: { revalidate },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export type Push = { repo: string; href: string; at: string };

type GithubEvent = {
  type?: string;
  public?: boolean;
  created_at?: string;
  repo?: { name?: string };
};

/* Latest push to a public repository, from GitHub's public event feed. */
export async function getLastPush(): Promise<Push | null> {
  const token = process.env.GITHUB_TOKEN; // optional, only raises the rate limit
  const events = await read<GithubEvent[]>(
    `https://api.github.com/users/${profile.githubHandle}/events/public?per_page=100`,
    HOURLY,
    {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  );
  if (!Array.isArray(events)) return null;

  let last: Push | null = null;
  for (const e of events) {
    const repo = e.repo?.name;
    const at = e.created_at;
    if (e.type !== "PushEvent" || e.public !== true || !repo || !at) continue;
    if (NEVER_SHOW.test(repo) || !/^[\w.-]+\/[\w.-]+$/.test(repo)) continue;
    if (Number.isNaN(Date.parse(at))) continue;
    // the feed is not strictly ordered, so compare instead of taking the first
    if (!last || Date.parse(at) > Date.parse(last.at)) {
      last = { repo, href: `https://github.com/${repo}`, at };
    }
  }
  return last;
}

export type Release = { version: string; at: string | null };

/* Current version of the notch plugin on pub.dev. */
export async function getNotchRelease(): Promise<Release | null> {
  const pkg = await read<{ latest?: { version?: unknown; published?: unknown } }>(
    "https://pub.dev/api/packages/notch",
    HOURLY
  );
  const version = pkg?.latest?.version;
  if (typeof version !== "string" || !/^[\w.+-]{1,24}$/.test(version)) return null;
  const published = pkg?.latest?.published;
  const at = typeof published === "string" && !Number.isNaN(Date.parse(published)) ? published : null;
  return { version, at };
}

/* ---------------------------- Last.fm ---------------------------- */

export const LASTFM_ART_HOST = "lastfm.freetls.fastly.net"; // also in next.config.ts
const LASTFM_API = "https://ws.audioscrobbler.com/2.0/";
const NO_ART = "2a96cbd8b46e442fc41c2b86b821562f"; // Last.fm's grey star placeholder

export type Track = {
  track: string;
  artist: string;
  album: string | null;
  art: string | null;
  href: string | null;
  at: string | null;
  playing: boolean; // true when Last.fm said "now playing" at the last check
};
export type Album = { name: string; artist: string; plays: number; art: string | null; href: string | null };
export type Ranked = { name: string; by: string | null; plays: number; href: string | null };
export type Music = {
  last: Track | null;
  week: Album | null; // most played album, last 7 days
  tracks: Ranked[]; // last 30 days
  artists: Ranked[]; // last 30 days
  albums: Album[]; // last 30 days, only those with cover art
};

type Img = { size?: string; "#text"?: string };
type RawItem = {
  name?: string;
  url?: string;
  playcount?: string;
  artist?: { "#text"?: string; name?: string };
  album?: { "#text"?: string };
  image?: Img[];
  date?: { uts?: string };
  "@attr"?: { nowplaying?: string };
};

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const list = (v: unknown): RawItem[] => (Array.isArray(v) ? v : v && typeof v === "object" ? [v as RawItem] : []);

function art(images: Img[] | undefined) {
  if (!Array.isArray(images)) return null;
  const pick = images.find((i) => i?.size === "extralarge") ?? images[images.length - 1];
  const src = text(pick?.["#text"]);
  if (!src || src.includes(NO_ART)) return null;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && u.hostname === LASTFM_ART_HOST ? u.href : null;
  } catch {
    return null;
  }
}

function link(v: unknown) {
  const s = text(v);
  return s && s.startsWith("https://www.last.fm/") ? s : null;
}

const plays = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

function album(a: RawItem): Album | null {
  const name = text(a.name);
  const artist = text(a.artist?.name) ?? text(a.artist?.["#text"]);
  if (!name || !artist || !plays(a.playcount)) return null;
  return { name, artist, plays: plays(a.playcount), art: art(a.image), href: link(a.url) };
}

function ranked(r: RawItem): Ranked | null {
  const name = text(r.name);
  if (!name || !plays(r.playcount)) return null;
  return {
    name,
    by: text(r.artist?.name) ?? text(r.artist?.["#text"]),
    plays: plays(r.playcount),
    href: link(r.url),
  };
}

const some = <T,>(v: T | null): v is T => v !== null;

/* Everything the music block shows. Reads nothing, and returns null,
   unless LASTFM_API_KEY and LASTFM_USER are both set. */
export async function getMusic(): Promise<Music | null> {
  const key = process.env.LASTFM_API_KEY;
  const user = process.env.LASTFM_USER;
  if (!key || !user) return null;

  const call = (method: string, extra: Record<string, string>, revalidate: number) =>
    read<Record<string, Record<string, unknown>>>(
      `${LASTFM_API}?${new URLSearchParams({ method, user, api_key: key, format: "json", ...extra })}`,
      revalidate
    );

  const [recent, week, tracks, artists, albums] = await Promise.all([
    call("user.getrecenttracks", { limit: "1" }, 300),
    call("user.gettopalbums", { period: "7day", limit: "1" }, HOURLY),
    call("user.gettoptracks", { period: "1month", limit: "8" }, HOURLY),
    call("user.gettopartists", { period: "1month", limit: "8" }, HOURLY),
    call("user.gettopalbums", { period: "1month", limit: "6" }, HOURLY),
  ]);

  // with limit=1 Last.fm returns the playing track first, then the last finished one
  const t = list(recent?.recenttracks?.track)[0];
  const name = text(t?.name);
  const artist = text(t?.artist?.["#text"]) ?? text(t?.artist?.name);
  const uts = Number(t?.date?.uts);
  const last: Track | null =
    t && name && artist
      ? {
          track: name,
          artist,
          album: text(t.album?.["#text"]),
          art: art(t.image),
          href: link(t.url),
          at: Number.isFinite(uts) && uts > 0 ? new Date(uts * 1000).toISOString() : null,
          playing: t["@attr"]?.nowplaying === "true",
        }
      : null;

  const music: Music = {
    last,
    week: list(week?.topalbums?.album).map(album).filter(some)[0] ?? null,
    tracks: list(tracks?.toptracks?.track).map(ranked).filter(some).slice(0, 8),
    artists: list(artists?.topartists?.artist).map(ranked).filter(some).slice(0, 8),
    albums: list(albums?.topalbums?.album).map(album).filter(some).filter((a) => a.art).slice(0, 6),
  };
  const empty = !music.last && !music.week && !music.tracks.length && !music.artists.length;
  return empty ? null : music;
}
