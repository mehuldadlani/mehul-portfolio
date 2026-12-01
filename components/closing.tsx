import { awards, education, profile, stack, currentYear } from "@/lib/content";
import { ArrowUpRight, GitHub, LinkedIn } from "@/components/icons";
import { CopyEmail, LocalTime } from "@/components/measure";
import { Mark, Marked, Note } from "@/components/markup";
import { FreehandSheet } from "@/components/freehand-sheet";

export function Awards() {
  return (
    <section id="awards" className="border-t border-line bg-deep">
      <div className="wrap grid gap-x-16 gap-y-16 py-20 md:py-28 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-6xl font-bold leading-none tracking-[-0.02em] md:text-8xl">
            <Marked kind="tick" className="pr-[0.5em]">
              Awards
            </Marked>
          </h2>
          <Note className="!mt-5">5 podiums. no notes.</Note>
          <p className="mt-4 max-w-md text-muted">Five hackathon and capture-the-flag podiums.</p>
          <table className="mt-10 w-full border-collapse text-left">
            <thead>
              <tr className="border-y border-line">
                <th scope="col" className="field py-2.5 pr-4 font-normal">Place</th>
                <th scope="col" className="field py-2.5 pr-4 font-normal">Event</th>
                <th scope="col" className="field py-2.5 text-right font-normal">Prize</th>
              </tr>
            </thead>
            <tbody>
              {awards.map((a) => (
                <tr key={a.event} className="border-b border-line-soft align-baseline">
                  <td className="w-24 py-4 pr-4 font-display text-2xl font-bold md:w-32">{a.place}</td>
                  <td className="py-4 pr-4">
                    <span className="text-lg font-medium">{a.event}</span>
                    {a.note && <span className="block text-sm text-muted md:ml-3 md:inline">{a.note}</span>}
                  </td>
                  <td className="num py-4 text-right text-lg">{a.prize ?? <span className="sr-only">No cash prize</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5">
          <h3 className="font-display text-3xl font-bold leading-none">Education</h3>
          <p className="mt-4 text-lg font-medium">{education.school}</p>
          <p className="text-muted">{education.degree}</p>
          <p className="num mt-1 text-sm text-faint">{education.period}</p>

          <h3 className="mt-14 font-display text-3xl font-bold leading-none">Stack</h3>
          <dl className="mt-4 border-t border-line">
            {stack.map((g) => (
              <div key={g.group} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line-soft py-3.5">
                <dt className="font-medium">{g.group}</dt>
                <dd className="text-muted">{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

const [mailUser, mailDomain] = profile.email.split("@");

export function Contact() {
  return (
    <section id="contact" className="redfield overflow-clip">
      <div className="wrap py-20 md:py-28">
        <h2 className="font-display text-6xl font-bold leading-none tracking-[-0.02em] md:text-8xl">Contact</h2>
        <p className="mt-5 max-w-xl text-lg font-medium">
          {profile.role} in {profile.location.split(",")[0]}, now at {profile.current}. Email is the fastest way to reach me.
        </p>

        <a
          href={`mailto:${profile.email}`}
          className="relative mt-10 block w-fit max-w-full font-display text-[11vw] font-bold leading-none tracking-[-0.02em] underline decoration-transparent decoration-2 underline-offset-[0.12em] transition-[text-decoration-color] duration-200 hover:decoration-current sm:whitespace-nowrap sm:text-[min(6.1vw,92px)]"
        >
          {mailUser}
          <wbr />@{mailDomain}
          <Mark kind="arrow" />
        </a>
        <Note className="!mt-7 mb-5">just email him.</Note>
        <div className="dim mt-5 !text-night" aria-hidden>
          <span className="dim-arrow" />
          <span className="dim-rule !animate-none" />
          <span className="dim-label">
            <LocalTime fallback={profile.timezone} />
          </span>
          <span className="dim-rule !animate-none" />
          <span className="dim-arrow end" />
        </div>

        <ul className="mt-10 flex flex-wrap gap-3">
          <CopyEmail />
          <li>
            <a href={profile.cv} target="_blank" rel="noreferrer" className="btn !border-night !bg-night !text-[#f3f6fb]">
              Read the CV <ArrowUpRight width={16} height={16} aria-hidden />
            </a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn">
              <GitHub width={16} height={16} aria-hidden /> GitHub
            </a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn">
              <LinkedIn width={16} height={16} aria-hidden /> LinkedIn
            </a>
          </li>
        </ul>
      </div>
      <footer className="border-t border-line">
        <div className="wrap pb-7 pt-10">
          <FreehandSheet />
        </div>
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5 text-sm">
          <p>
            <span className="num">© {currentYear}</span> {profile.name}
          </p>
          <p>Set in Nippo, IBM Plex Sans and JetBrains Mono.</p>
        </div>
      </footer>
    </section>
  );
}
