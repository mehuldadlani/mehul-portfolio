import { awards, education } from "@/lib/content";
import { SectionHead } from "./section-head";

export function Awards() {
  return (
    <section id="awards" className="section wrap" aria-labelledby="awards-title">
      <SectionHead
        id="awards-title"
        title="Awards"
        dek={
          <>
            Five podiums across hackathons and a capture-the-flag, mostly <em>Web3.</em>
          </>
        }
      />
      <div className="awards-grid">
        <ol className="awards">
          {awards.map((a) => (
            <li key={a.event} className="award">
              <span className="award-place">{a.place}</span>
              <span className="award-event">
                {a.event}
                {a.note ? <span className="award-note">{a.note}</span> : null}
              </span>
              <span className="award-prize num">{a.prize ?? ""}</span>
            </li>
          ))}
        </ol>
        <aside className="education" aria-label="Education">
          <h3 className="ledger-title">Education</h3>
          <p className="education-school">{education.school}</p>
          <p>{education.degree}</p>
          <p className="meta">{education.period}</p>
        </aside>
      </div>
    </section>
  );
}
