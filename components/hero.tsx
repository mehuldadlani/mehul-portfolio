import { profile, receipts } from "@/lib/content";
import { Plate } from "./plate";

export function Hero() {
  return (
    <section id="top" className="wrap grid gap-x-12 gap-y-10 pb-16 pt-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:pb-20 lg:pt-12">
      <div className="flex flex-col justify-center">
        <p className="meta">
          {profile.role}, {profile.location}
        </p>
        <h1 className="display name mt-4">
          <span data-t={profile.first}>{profile.first}</span>
          <span data-t={profile.last}>{profile.last}</span>
        </h1>
        <p className="mt-7 max-w-[30ch] text-[1.375rem] font-medium leading-[1.3] sm:text-[1.7rem]">
          {profile.lead}
        </p>
        <p className="mt-5 flex items-center gap-2.5 font-semibold">
          <span aria-hidden className="block size-3 bg-accent" />
          Now building at {profile.current}.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href={profile.cv} target="_blank" rel="noreferrer" className="lift">
            <span className="face btn">
              Read the CV <span aria-hidden>↗</span>
            </span>
          </a>
          <a href={`mailto:${profile.email}`} className="link inline-flex min-h-11 items-center font-semibold">
            {profile.email}
          </a>
        </div>
        <p className="meta mt-6 flex gap-5">
          <a href={profile.github} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">
            LinkedIn
          </a>
        </p>
      </div>
      <div className="pr-1.5 lg:self-center">
        <Plate />
      </div>
    </section>
  );
}

/* The numbers, each one a link to the thing that proves it. */
export function Receipts() {
  return (
    <>
      <div className="ramp ramp-up" aria-hidden />
      <section aria-label="Receipts" className="slab">
        <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4 lg:py-12">
          {receipts.map((r) => {
            const ext = r.href?.startsWith("http");
            return (
              <li key={r.label}>
                <a
                  href={r.href}
                  {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="receipt block h-full border-t-2 border-fg pt-3"
                >
                  <span className="receipt-num block">{r.value}</span>
                  <span className="mt-2 block max-w-[22ch] leading-snug">{r.label}</span>
                  <span className="meta mt-2 block text-accent">
                    {ext ? "Case study ↗" : "See it below ↓"}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>
      <div className="ramp" aria-hidden />
    </>
  );
}
