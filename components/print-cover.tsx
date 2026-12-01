import { SITE, profile, work } from "@/lib/content";

const rev = String.fromCharCode(64 + work.length);
const printed = new Date().toISOString().slice(0, 7);
const sheets = ["Cover", "Title block and numbers", "Work: revision history", "Projects: OpenArc, notch, ApplyOS", "Awards, education, stack", "Off the clock", "Contact"];
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/* Only exists on paper: the cover sheet of the printed drawing set. */
export function PrintCover() {
  return (
    <section className="print-cover wrap" data-qa="print-cover">
      <div className="flex items-baseline justify-between border-b border-line pb-2">
        <p className="field">Drawing set</p>
        <p className="num text-sm">MD-01, rev {rev}</p>
      </div>
      <div className="mt-16">
        <p className="font-display text-[4.6rem] font-bold uppercase leading-[0.9] tracking-[-0.015em]">{profile.name}</p>
        <p className="mt-6 text-xl font-medium">
          {profile.role} at {profile.current}, {profile.location.split(",")[0]}
        </p>
        <p className="mt-3 max-w-[30ch] font-display text-3xl font-medium leading-[1.12]">{profile.lead}</p>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-10">
        <div>
          <p className="field border-b border-line pb-2">Sheet index</p>
          <ol>
            {sheets.map((s, i) => (
              <li key={s} className="grid grid-cols-[2.5rem_1fr] border-b border-line-soft py-1.5">
                <span className="num text-sm">{String(i + 1).padStart(2, "0")}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="field border-b border-line pb-2">Reach</p>
          <ul className="num text-sm">
            {[profile.email, bare(profile.cv), bare(profile.github), bare(profile.linkedin)].map((l) => (
              <li key={l} className="border-b border-line-soft py-1.5">
                {l}
              </li>
            ))}
          </ul>
          <p className="mt-6 inline-block -rotate-2 border-2 border-accent px-2.5 py-1.5 font-display font-bold uppercase leading-tight tracking-[0.08em] text-accent">Do not scale drawing</p>
        </div>
      </div>
      <p className="num mt-8 border-t border-line pt-2 text-xs">
        Printed {printed} from {bare(SITE)}. Printed copies are uncontrolled: check the live drawing for the current revision.
      </p>
    </section>
  );
}
