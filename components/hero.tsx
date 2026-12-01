import Image from "next/image";
import { profile, projects, receipts, work } from "@/lib/content";
import { ArrowUpRight, Mail } from "@/components/icons";
import { DragSheet } from "@/components/drag-sheet";
import { Measure } from "@/components/measure";
import { Marked, Note, markPhrase } from "@/components/markup";
import { StampRow } from "@/components/stamp";
import { RevDrawer } from "@/components/rev-drawer";

const letters = (word: string) =>
  word.split("").map((c, i) => (
    <span key={i} className="glyph">
      {c}
    </span>
  ));

const builtOn = new Date().toISOString().slice(0, 7);
// work is listed newest first; the oldest entry is revision A
const currentRev = String.fromCharCode(64 + work.length);

/* the drawer behind the REV letter: the same history as Work, as a real revision table */
function RevTable() {
  return (
    <>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-y border-line">
            <th scope="col" className="field w-11 py-2.5 pr-3 font-normal">Rev</th>
            <th scope="col" className="field py-2.5 pr-3 font-normal">Change</th>
            <th scope="col" className="field py-2.5 text-right font-normal">Date</th>
          </tr>
        </thead>
        <tbody>
          {work.map((w, i) => {
            const current = w.end === null;
            return (
              <tr key={w.id} data-qa="rev-row" className="border-b border-line-soft align-baseline">
                <td className={`num py-3.5 pr-3 text-sm font-bold ${current ? "text-accent" : ""}`}>{String.fromCharCode(64 + work.length - i)}</td>
                <td className="py-3.5 pr-3">
                  <span className="font-display text-xl font-bold leading-none">{w.company}</span>
                  <span className={`block text-sm ${current ? "font-semibold text-accent" : "text-muted"}`}>{current ? "Current revision" : w.role}</span>
                </td>
                <td className="num whitespace-nowrap py-3.5 text-right text-sm text-muted">{w.period}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-muted">Superseded revisions stay on file. Nothing was drawn over.</p>
      <a href="#work" className="btn mt-5">
        Full history, with plates
      </a>
    </>
  );
}

function TitleBlock() {
  const cell = "min-w-0 border-line px-2.5 py-2.5 [&>dd]:whitespace-nowrap";
  return (
    <>
    <dl className="grid grid-cols-20 border border-line bg-deep/60 text-[0.95rem] leading-snug">
      <div data-cell className={`${cell} col-span-14 border-b border-r`}>
        <dt className="field">Drawn by</dt>
        <dd className="mt-1 font-medium">{profile.name}</dd>
      </div>
      <div data-cell className={`${cell} col-span-6 border-b`}>
        <dt className="field">Dwg no.</dt>
        <dd className="num mt-1 text-sm">MD-01</dd>
      </div>
      <div data-cell className={`${cell} col-span-10 border-b border-r`}>
        <dt className="field">Role</dt>
        <dd className="mt-1 font-medium">{profile.role}</dd>
      </div>
      <div data-cell className={`${cell} relative col-span-4 border-b border-r`}>
        <dt className="field">Rev</dt>
        <dd className="num mt-1 text-sm text-accent">
          <RevDrawer letter={currentRev} label={<Marked kind="circle">{currentRev}</Marked>}>
            <RevTable />
          </RevDrawer>
        </dd>
      </div>
      <div data-cell className={`${cell} col-span-6 border-b`}>
        <dt className="field">Date</dt>
        <dd className="num mt-1 text-sm">{builtOn}</dd>
      </div>
      <div data-cell className={`${cell} col-span-10 border-b border-r`}>
        <dt className="field">Currently</dt>
        <dd className="mt-1 font-medium">{profile.current}</dd>
      </div>
      <div data-cell className={`${cell} col-span-10 border-b`}>
        <dt className="field">Location</dt>
        <dd className="mt-1 font-medium">{profile.location}</dd>
      </div>
      <div data-qa="stamp-row" className="relative col-span-full border-b border-line px-2.5 pb-1.5 pt-2">
        <dt className="field absolute left-2.5 top-2">Checked by</dt>
        <StampRow />
      </div>
      <div className="col-span-full">
        <dt className="sr-only">CV</dt>
        <dd>
          <a
            href={profile.cv}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center justify-between gap-3 px-2.5 transition-colors hover:bg-redline hover:text-night"
          >
            <span className="field !text-current">CV</span>
            <span className="num text-sm">cv.mehuldadlani.dev</span>
            <ArrowUpRight width={16} height={16} aria-hidden />
          </a>
        </dd>
      </div>
    </dl>
    <Note>rev {currentRev} and still tidy.</Note>
    </>
  );
}

/* three camera cutouts, drawn to the same scale, each with its origin marked */
export function CutoutDrawing({ className = "", labels = true }: { className?: string; labels?: boolean }) {
  const phone = (x: number) => (
    <path d={`M${x} 96V34a22 22 0 0 1 22-22h96a22 22 0 0 1 22 22v62`} fill="none" stroke="currentColor" strokeWidth="1.5" />
  );
  const origin = (cx: number, cy: number) => (
    <g stroke="var(--accent)" strokeWidth="1.25">
      <path d={`M${cx - 9} ${cy}h18M${cx} ${cy - 9}v18`} />
    </g>
  );
  return (
    <svg viewBox={labels ? "0 0 480 132" : "0 0 480 104"} className={className} role="img" aria-label="Three phone tops showing a notch, a hole-punch and a Dynamic Island, each with its centre marked as the origin">
      {phone(10)}
      <path d="M48 12v6a10 10 0 0 0 10 10h44a10 10 0 0 0 10-10v-6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {origin(80, 20)}
      {phone(170)}
      <circle cx="240" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {origin(240, 30)}
      {phone(330)}
      <rect x="370" y="21" width="60" height="18" rx="9" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {origin(400, 30)}
      {labels && (
        <g fontFamily="var(--font-mono)" fontSize="14" fill="currentColor" textAnchor="middle">
          <text x="80" y="124">notch</text>
          <text x="240" y="124">hole-punch</text>
          <text x="400" y="124">Dynamic Island</text>
        </g>
      )}
    </svg>
  );
}

function Spec({
  href,
  name,
  kind,
  stat,
  media = "",
  children,
}: {
  href: string;
  name: string;
  kind: string;
  stat: { value: string; label: string };
  media?: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} draggable={false} className="spec paper flex h-full flex-col p-2.5">
      <span className="flex items-baseline justify-between gap-3 px-0.5 pb-2">
        <span className="font-display text-xl font-bold leading-none">{name}</span>
        <span className="text-[0.8rem] leading-none text-muted">{kind}</span>
      </span>
      <span className={`relative block flex-1 overflow-hidden border border-line ${media}`}>{children}</span>
      <span className="flex items-baseline gap-2 px-0.5 pt-2.5">
        <span className="num text-lg font-medium leading-none">{stat.value}</span>
        <span className="text-[0.8rem] leading-tight text-muted">{stat.label}</span>
      </span>
    </a>
  );
}

export function Hero() {
  const openarc = projects.find((p) => p.id === "openarc")!;
  const notch = projects.find((p) => p.id === "notch")!;
  const klydo = work.find((w) => w.id === "klydo")!;

  return (
    <section id="top" className="relative overflow-x-clip">
      <div className="wrap pb-10 pt-8 md:pb-14 md:pt-12 xl:pb-5 xl:pt-7">
        <div className="relative inline-block max-w-full xl:pr-12">
          <h1 className="name">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden id="name-art" className="inline-block">
              <span className="block md:mr-[0.26em] md:inline-block">{letters(profile.first)}</span>
              <span className="block md:inline-block">{letters(profile.last)}</span>
            </span>
          </h1>
          <div className="dim mt-4" aria-hidden>
            <span className="dim-arrow" />
            <span className="dim-rule" />
            <span className="dim-label">
              <Measure target="name-art" axis="w" fallback="W" />
            </span>
            <span className="dim-rule" />
            <span className="dim-arrow end" />
          </div>
          <div className="dim dim-v absolute bottom-[38px] right-0 top-0 hidden xl:flex" aria-hidden>
            <span className="dim-arrow" />
            <span className="dim-rule" />
            <span className="dim-label">
              <Measure target="name-art" axis="h" fallback="H" />
            </span>
            <span className="dim-rule" />
            <span className="dim-arrow end" />
          </div>
        </div>
        <Note className="!mt-3">measured it myself. it&rsquo;s correct. R.</Note>

        <div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-2 xl:mt-6 xl:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(300px,3fr)] xl:gap-x-8">
          <div className="min-w-0">
            <p className="text-lg font-medium text-ink">
              {profile.role} at {profile.current}
              <span className="text-muted">, {profile.location.split(",")[0]}</span>
            </p>
            <p className="mt-3 max-w-[26ch] font-display text-[1.7rem] font-medium leading-[1.12] tracking-[-0.01em] md:text-[2rem]">
              {markPhrase(profile.lead, "the release train", "wavy")}
            </p>
            <Note>
              he owns the train too?
              <small>yes. see Klydo.</small>
            </Note>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              <a href={profile.cv} target="_blank" rel="noreferrer" className="btn btn-redline">
                Read the CV <ArrowUpRight width={16} height={16} aria-hidden />
              </a>
              <a href={`mailto:${profile.email}`} className="link inline-flex min-h-11 items-center gap-2 text-[0.95rem]">
                <Mail width={16} height={16} aria-hidden />
                {profile.email}
              </a>
            </div>
          </div>

          <div className="min-w-0 self-end xl:order-3 xl:self-start">
            <TitleBlock />
          </div>

          <div className="min-w-0 md:col-span-2 xl:order-2 xl:col-span-1">
            <div
              data-table
              data-scroll-x
              role="group"
              aria-label="Project sheets, scroll sideways"
              className="-mx-5 flex snap-x items-start gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-[1.3fr_0.85fr_1.3fr] md:items-stretch md:overflow-visible md:px-0 xl:relative xl:block xl:pb-0"
            >
              <DragSheet className="pile-a w-[72vw] max-w-[272px] shrink-0 snap-start md:w-auto md:max-w-none" style={{ "--rot": "-3deg" } as React.CSSProperties}>
                <div className="deal h-full" style={{ "--i": 0 } as React.CSSProperties}>
                  <Spec href="#openarc" name={openarc.name} kind={openarc.kind} stat={openarc.stats[1]} media="grid">
                    <Image
                      src={openarc.shots[0].src}
                      alt=""
                      width={openarc.shots[0].w}
                      height={openarc.shots[0].h}
                      sizes="(min-width: 1280px) 300px, (min-width: 768px) 38vw, 272px"
                      priority
                      draggable={false}
                      className="block h-full w-full object-cover object-left-top"
                    />
                  </Spec>
                </div>
              </DragSheet>
              <DragSheet className="pile-b w-[54vw] max-w-[200px] shrink-0 snap-start md:w-auto md:max-w-none" style={{ "--rot": "2.5deg" } as React.CSSProperties}>
                <div className="deal h-full" style={{ "--i": 1 } as React.CSSProperties}>
                  <Spec href="#klydo" name={klydo.company} kind="Flutter" stat={{ value: receipts[0].value, label: "installs" }}>
                    <span className="relative block aspect-[4/5] md:static md:aspect-auto xl:relative xl:aspect-[3/5]">
                      <Image src={klydo.shots![0].src} alt="" fill sizes="(min-width: 768px) 24vw, 200px" draggable={false} className="object-cover object-top" />
                    </span>
                  </Spec>
                </div>
              </DragSheet>
              <DragSheet className="pile-c w-[72vw] max-w-[272px] shrink-0 snap-start md:w-auto md:max-w-none" style={{ "--rot": "-1.5deg" } as React.CSSProperties}>
                <div className="deal h-full" style={{ "--i": 2 } as React.CSSProperties}>
                  <Spec href="#notch" name={notch.name} kind={notch.kind} stat={notch.stats[1]} media="flex items-center">
                    <CutoutDrawing labels={false} className="block h-auto w-full px-3 pt-3 text-ink" />
                  </Spec>
                </div>
              </DragSheet>
            </div>
            <p className="num text-xs text-faint md:hidden">3 sheets. Swipe →</p>
            <p data-ruler-hint className="mt-2 hidden text-sm text-faint xl:[@media(pointer:fine)]:block">
              Pick up a sheet. Hold Shift to measure. Press P to doodle.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* what the reviewer wrote next to two of the numbers */
const receiptNotes: Record<string, string> = {
  "50+": "50+?? checked. fine.",
  "2,600+": "for a side project. noted.",
};

export function Receipts() {
  return (
    <section aria-labelledby="receipts-h" className="border-y border-line bg-deep">
      <div className="wrap">
        <h2 id="receipts-h" className="sr-only">
          Numbers, each with its proof
        </h2>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {receipts.map((r, i) => (
            <li key={r.label} className={`flex flex-col border-line-soft ${i % 2 ? "border-l pl-4 md:pl-6" : "pr-4 md:pr-6"} ${i === 2 ? "lg:pl-6" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
              <a href={r.href} className="group flex flex-1 flex-col gap-2 py-6 md:py-8 xl:[@media(max-height:920px)]:py-5" {...(r.href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                <span className="num text-[2.1rem] font-medium leading-none tracking-tight md:text-5xl">
                  {receiptNotes[r.value] ? <Marked kind="circle">{r.value}</Marked> : r.value}
                </span>
                <span className="text-[0.95rem] leading-snug text-muted">{r.label}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-1 text-sm text-faint transition-colors group-hover:text-accent">
                  {r.href?.startsWith("http") ? "Case study" : "See it below"}
                  <ArrowUpRight width={14} height={14} aria-hidden className={r.href?.startsWith("http") ? "" : "rotate-90"} />
                </span>
              </a>
              {receiptNotes[r.value] && <Note className="!mt-0 pb-5">{receiptNotes[r.value]}</Note>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
