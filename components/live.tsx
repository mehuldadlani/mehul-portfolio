import { offClock, profile, projects, work } from "@/lib/content";
import { getLastPush, getMusic, getNotchRelease } from "@/lib/live";
import { placeName } from "@/lib/atlas";
import { Ago, Clock } from "@/components/clock";
import { Atlas } from "@/components/atlas";
import { Deck, Rotation } from "@/components/music";
import { ArrowUpRight } from "@/components/icons";

const IST = "Asia/Kolkata";
const day = new Intl.DateTimeFormat("en-GB", { timeZone: IST, day: "numeric", month: "short", year: "numeric" });
const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: IST,
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
export const dateIST = (iso: string) => day.format(new Date(iso));

const BY_HAND = "Typed in by hand";

/* A scrolling LED line. Two copies make the loop seamless; the second is
   hidden from readers. Without motion it is one static, wrapping line. */
export function Ticker({ text }: { text: string }) {
  return (
    <span className="ticker" data-scroll-x style={{ "--dur": `${Math.max(12, text.length * 0.42)}s` } as React.CSSProperties}>
      <span className="ticker-run">
        <span>{text}</span>
        <span aria-hidden>{text}</span>
      </span>
    </span>
  );
}

type Channel = {
  id: string;
  label: string;
  value: React.ReactNode; // null reads as "no signal"
  href?: string;
  source: string;
  fresh: React.ReactNode;
  flush?: boolean; // the value manages its own padding (ticker)
};

function Row({ c }: { c: Channel }) {
  const on = c.value !== null;
  const window = "lcd flex min-h-12 min-w-0 items-center text-[1.125rem] leading-tight sm:text-[1.3125rem]";
  return (
    <li
      data-qa={`chan-${c.id}`}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-2 py-3.5 sm:px-3 lg:grid-cols-[12.5rem_minmax(0,1fr)_13rem_6.5rem] lg:gap-x-5 lg:py-2.5"
    >
      <span className="flex items-center gap-2.5 text-[1.0625rem] font-semibold">
        <span className="led" data-on={on} aria-hidden />
        {c.label}
      </span>
      <span className="data text-right text-fg lg:order-4">{on ? c.fresh : "no answer"}</span>
      {on && c.href ? (
        <a
          href={c.href}
          target="_blank"
          rel="noreferrer"
          className={`${window} group col-span-2 justify-between gap-3 px-4 py-2 lg:order-2 lg:col-span-1`}
        >
          <span className="min-w-0 [overflow-wrap:anywhere] group-hover:underline group-hover:underline-offset-4">
            {c.value}
          </span>
          <ArrowUpRight width={18} height={18} className="flex-none" />
        </a>
      ) : (
        <span className={`${window} col-span-2 lg:order-2 lg:col-span-1 ${c.flush ? "" : "px-4 py-2"}`}>
          {on ? (
            <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">{c.value}</span>
          ) : (
            <span className="text-[#a3b46a]">No signal</span>
          )}
        </span>
      )}
      <span className="data col-span-2 text-muted lg:order-3 lg:col-span-1">{c.source}</span>
    </li>
  );
}

/* "Right now": the instrument's input channels. GitHub, pub.dev and
   Last.fm are read on the server (lib/live.ts); the rest is lib/content.ts.
   A channel with nothing to show is not drawn. */
export async function Live() {
  const [push, release, music] = await Promise.all([getLastPush(), getNotchRelease(), getMusic()]);
  const renderedAt = new Date();

  const since = work.find((w) => w.end === null)?.start.slice(0, 4);
  const notch = projects.find((p) => p.id === "notch");
  const repoName = push?.repo.startsWith(`${profile.githubHandle}/`) ? push.repo.split("/")[1] : push?.repo;

  const channels: Channel[] = [
    {
      id: "building",
      label: "Building at",
      value: profile.current,
      source: BY_HAND,
      fresh: since ? `since ${since}` : "static",
    },
    {
      id: "time",
      label: "Local time",
      value: (
        <>
          <Clock fallback="UTC+5:30" /> {profile.location.split(",")[0]}
        </>
      ),
      source: "Your device clock",
      fresh: "IST",
    },
    {
      id: "push",
      label: "Last public push",
      value: push ? repoName : null,
      href: push?.href,
      source: "GitHub public events",
      fresh: push ? <Ago at={push.at} fallback={dateIST(push.at)} /> : null,
    },
    {
      id: "notch",
      label: "notch on pub.dev",
      value: release ? `v${release.version}` : null,
      href: notch?.links.find((l) => l.label === "pub.dev")?.href,
      source: "pub.dev API",
      fresh: release?.at ? <Ago at={release.at} fallback={dateIST(release.at)} /> : "current",
    },
  ];

  if (offClock.reading) {
    channels.push({ id: "reading", label: "Reading", value: offClock.reading, source: BY_HAND, fresh: "static" });
  }
  // Last.fm, when connected, gets the deck below instead of a row
  if (!music?.last && offClock.onRepeat.length) {
    channels.push({
      id: "repeat",
      label: "On repeat",
      value: <Ticker text={offClock.onRepeat.map((t) => `${t.track} - ${t.artist}`).join("  +  ")} />,
      flush: true,
      source: BY_HAND,
      fresh: "static",
    });
  }
  if (offClock.places.length) {
    channels.push({
      id: "places",
      label: "Places",
      value: offClock.places.map(placeName).join(" > "),
      source: BY_HAND,
      fresh: "static",
    });
  }

  const rig = offClock.rig.filter((g) => g.items.length);
  const hasBench = offClock.places.length > 0 || rig.length > 0 || offClock.hobbies.length > 0;

  return (
    <section id="now" aria-labelledby="now-h" className="theme-dark">
      <div className="wrap py-20 md:py-28">
        <h2 id="now-h" className="h-section whitespace-nowrap">
          Right now
        </h2>
        <p className="mb-10 mt-8 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted md:mb-14 md:mt-12 lg:text-lg">
          The inputs this page is wired to. The server reads them about once an hour, and every
          row says where the reading came from and how old it is.
        </p>

        <div className="faceplate theme-device p-2">
          <ul className="divide-y divide-white/10">
            {channels.map((c) => (
              <Row key={c.id} c={c} />
            ))}
          </ul>
        </div>
        <p className="mt-3 px-1 text-[0.875rem] text-faint">
          Panel read at <span className="tabular-nums">{stamp.format(renderedAt)}</span> IST. A
          reading can be up to an hour behind its source.
        </p>

        {music && (
          <>
            <Deck music={music} />
            <Rotation music={music} />
          </>
        )}

        {hasBench && (
          <div className="mt-16 md:mt-24">
            <h3 className="text-[2rem] font-extrabold leading-none tracking-[-0.04em]">Off the clock</h3>
            <div className="mt-6 grid items-start gap-4 lg:grid-cols-12">
              {offClock.places.length > 0 && (
                <div className="lg:col-span-5">
                  <Atlas places={offClock.places} />
                </div>
              )}
              <div className={`grid gap-4 ${offClock.places.length ? "lg:col-span-7" : "lg:col-span-12 lg:grid-cols-2"}`}>
                {rig.length > 0 && (
                  <div className="faceplate theme-device p-5 sm:p-6" data-qa="rig">
                    <h4 className="text-xl font-bold tracking-[-0.02em]">The rig</h4>
                    <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                      {rig.map((g) => (
                        <dl key={g.group}>
                          <dt className="data border-b border-white/15 pb-2 text-muted">{g.group}</dt>
                          {g.items.map((i) => (
                            <div
                              key={i.label}
                              className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 border-b border-white/10 py-2 text-[0.9375rem]"
                            >
                              <dt className="text-muted">{i.label}</dt>
                              <dd className="font-medium [overflow-wrap:anywhere]">{i.value}</dd>
                            </div>
                          ))}
                        </dl>
                      ))}
                    </div>
                  </div>
                )}
                {offClock.hobbies.length > 0 && (
                  <div className="faceplate theme-device p-5 sm:p-6" data-qa="hobbies">
                    <h4 className="text-xl font-bold tracking-[-0.02em]">Switched on</h4>
                    <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-4">
                      {offClock.hobbies.map((h) => (
                        <li key={h} className="flex items-center gap-2.5 text-[1.0625rem] font-medium">
                          <span className="tog" aria-hidden />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
