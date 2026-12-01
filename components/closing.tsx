import { awards, currentYear, education, profile, projects, stack, work } from "@/lib/content";
import { Strip } from "./bits";
import { TearTabs, type Tab } from "./flyer";
import { PasteUp, type Bill } from "./paste-up";

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const TABS: Tab[] = [
  { id: "email", label: "Email", value: profile.email, href: `mailto:${profile.email}`, copy: profile.email },
  { id: "cv", label: "Résumé", value: bare(profile.cv), href: profile.cv },
  { id: "github", label: "GitHub", value: bare(profile.github), href: profile.github },
  { id: "linkedin", label: "LinkedIn", value: bare(profile.linkedin), href: profile.linkedin },
];

/* what gets pasted in the footer game: the tour dates, then the side projects */
const BILLS: Bill[] = [
  ...work.map((w) => ({ a: w.company, b: w.period })),
  ...projects.map((p) => ({ a: p.name, b: p.year })),
];

export function Awards() {
  return (
    <section className="poster ink" id="awards" aria-labelledby="h-awards">
      <div className="inner">
        <Strip left={<p className="strip-h">Five podiums*</p>} right="Hackathons and one capture the flag" />
        <h2 className="d d-c aw-title" id="h-awards">
          Awards
        </h2>
        <ol>
          {awards.map((a) => (
            <li key={a.event} className="grid aw">
              <p className="d d-c aw-place">{a.place}</p>
              <p className="aw-event">
                <strong>{a.event}</strong>
                {a.note ? <span>{a.note}</span> : null}
              </p>
              {a.prize ? <p className="d d-c aw-prize">{a.prize}</p> : null}
            </li>
          ))}
        </ol>
        <p className="note" style={{ marginTop: 12 }}>
          * Podiums only. Participation certificates available on request.
        </p>

        <div className="grid kit">
          <div className="kit-school">
            <h3>Education</h3>
            <p>
              <strong>{education.school}</strong>
            </p>
            <p>{education.degree}</p>
            <p className="mut nums">{education.period}</p>
          </div>
          {stack.map((g) => (
            <div key={g.group}>
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Hire() {
  return (
    <section className="poster red" id="contact" aria-labelledby="h-contact">
      <div className="inner">
        <Strip
          left={<h2 id="h-contact">Contact</h2>}
          right={`${profile.location}. ${profile.timezone.replace(" · ", ", ")}`}
        />
        <p className="d d-x hire-word" data-k>
          Hire?
        </p>
        <div className="grid hire-grid">
          <div className="hire-btns">
            <a className="btn yes" href={`mailto:${profile.email}`}>
              Yes
            </a>
            <a className="btn yes alt" href={profile.cv}>
              Also yes
            </a>
          </div>
          <div className="hire-side">
            <p>
              <strong>Yes</strong> opens an email to {profile.email}. <strong>Also yes</strong> opens the résumé.*
            </p>
            <p className="note">* There is no third button. There is a flyer, though.</p>
          </div>

          <div className="flyer">
            <i className="tape" />
            <div className="flyer-top">
              <p className="d d-c flyer-h">Have you seen this engineer?</p>
              <p className="flyer-p">
                Last seen at {profile.current}, {profile.location.split(",")[0]}. Answers to email. Take a tab.
              </p>
            </div>
            <TearTabs tabs={TABS} />
          </div>
        </div>

        <footer className="foot">
          <PasteUp bills={BILLS} />
          <div className="colophon">
            <p>
              © {currentYear} {profile.name}
            </p>
            <p>Set in Archivo. One family, every width. Printed in your choice of ink.</p>
            <a className="lnk" href="#top">
              Back to the top ↑
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
