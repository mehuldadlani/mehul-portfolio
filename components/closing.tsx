import { awards, currentYear, education, profile, stack } from "@/lib/content";
import { Out, Strip } from "./bits";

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
            <p className="note">* There is no third button. This was a design decision.</p>
            <div className="links">
              <a className="lnk" href={profile.github}>
                GitHub <Out />
              </a>
              <a className="lnk" href={profile.linkedin}>
                LinkedIn <Out />
              </a>
            </div>
          </div>
        </div>

        <footer className="colophon">
          <p>
            © {currentYear} {profile.name}
          </p>
          <p>Set in Archivo. One family, every width.</p>
          <a className="lnk" href="#top">
            Back to the top ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
