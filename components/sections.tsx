import Image from "next/image";
import { profile, work, projects, awards, education, stack, receipts, currentYear, type Award } from "@/lib/content";
import { LevelSelect } from "./level-select";
import { SecretSlots, BackToGame } from "./arcade";
import { Sprite, TROPHY, trophyPal, PHONE, PHONE_PAL, ANVIL, ANVIL_PAL } from "./sprite";

function SecHead({ id, title, alt, children }: { id: string; title: string; alt: string; children: React.ReactNode }) {
  return (
    <div className="sec-head">
      <h2 id={`${id}-h`}>
        {title} <span className="sec-alt">{alt}</span>
      </h2>
      <p>{children}</p>
    </div>
  );
}

/* ---------------- Work: world map ---------------- */

export function WorkSection() {
  const levels = [...work].reverse();
  return (
    <section id="work" className="section" aria-labelledby="work-h">
      <SecHead id="work" title="Work" alt="World map">
        Four levels so far, oldest on the left. The boss fight was at Klydo.
      </SecHead>
      <LevelSelect levels={levels} initial="klydo" />
    </section>
  );
}

/* ---------------- Projects: inventory ---------------- */

export function Inventory() {
  const [arc, notch, apply] = projects;
  return (
    <section id="projects" className="section" aria-labelledby="projects-h">
      <SecHead id="projects" title="Projects" alt="Inventory">
        Side quests. One legendary, one rare, one still on the anvil.
      </SecHead>

      <div className="inventory">
        <article id="openarc" className="item item-legendary px-box" aria-labelledby="openarc-h">
          <div className="item-head">
            <span className="slot">
              <Image src="/work/openarc-icon.png" alt="" width={48} height={48} />
            </span>
            <div>
              <h3 id="openarc-h">{arc.name}</h3>
              <p className="item-kind">
                <span className="rarity" data-r="legendary">
                  Legendary
                </span>
                {arc.kind}, {arc.year}
              </p>
            </div>
          </div>
          <ul className="item-stats">
            {arc.stats.map((s) => (
              <li key={s.label}>
                <b className="tnum">+{s.value.replace(/\+$/, "")}</b> {s.label}
              </li>
            ))}
          </ul>
          <p className="item-pitch">{arc.pitch}</p>
          <p className="item-lore">{arc.constraint}</p>
          <Chips items={arc.stack} />
          <p className="item-foot">Repo is private for now.</p>
          <div className="shots">
            <figure className="shot-main pixel-frame">
              <Image
                src={arc.shots[0].src}
                alt={arc.shots[0].alt}
                width={arc.shots[0].w}
                height={arc.shots[0].h}
                sizes="(max-width: 900px) 92vw, 720px"
              />
            </figure>
            {arc.shots.slice(1).map((s) => (
              <figure key={s.src} className="shot-thumb pixel-frame">
                <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 900px) 46vw, 360px" />
              </figure>
            ))}
          </div>
        </article>

        <div className="item-col">
          <article id="notch" className="item px-box" aria-labelledby="notch-h">
            <div className="item-head">
              <span className="slot">
                <Sprite map={PHONE} palette={PHONE_PAL} px={4} />
              </span>
              <div>
                <h3 id="notch-h">{notch.name}</h3>
                <p className="item-kind">
                  <span className="rarity" data-r="rare">
                    Rare
                  </span>
                  {notch.kind}, {notch.year}
                </p>
              </div>
            </div>
            <ul className="item-stats">
              {notch.stats.map((s) => (
                <li key={s.label}>
                  <b className="tnum">{s.value}</b> {s.label}
                </li>
              ))}
            </ul>
            <p className="item-pitch">{notch.pitch}</p>
            <p className="item-lore">{notch.constraint}</p>
            <Chips items={notch.stack} />
            <p className="item-links">
              {notch.links.map((l) => (
                <a key={l.href} className="btn-link" href={l.href}>
                  {l.label}
                  <span aria-hidden="true"> ↗</span>
                </a>
              ))}
            </p>
          </article>

          <article id="applyos" className="item px-box" aria-labelledby="applyos-h">
            <div className="item-head">
              <span className="slot">
                <Sprite map={ANVIL} palette={ANVIL_PAL} px={4} />
              </span>
              <div>
                <h3 id="applyos-h">{apply.name}</h3>
                <p className="item-kind">
                  <span className="rarity" data-r="crafting">
                    In progress: crafting
                  </span>
                  {apply.kind}, {apply.year}
                </p>
              </div>
            </div>
            <ul className="item-stats">
              {apply.stats.map((s) => (
                <li key={s.label}>
                  <b className="tnum">{s.value}</b> {s.label}
                </li>
              ))}
            </ul>
            <p className="item-pitch">{apply.pitch}</p>
            <p className="item-lore">{apply.constraint}</p>
            <Chips items={apply.stack} />
          </article>
        </div>
      </div>

      <div className="loadout">
        <h3>Loadout</h3>
        <dl>
          {stack.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>{g.items.join(", ")}</dd>
            </div>
          ))}
          <div>
            <dt>Training</dt>
            <dd>
              {education.degree}, {education.school}, <span className="tnum">{education.period}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips" aria-label="Stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

/* ---------------- Awards: achievements ---------------- */

const tier = (a: Award) => (a.place === "2nd" ? "silver" : a.place === "3rd" ? "bronze" : "gold");

export function Awards() {
  return (
    <section id="awards" className="section" aria-labelledby="awards-h">
      <SecHead id="awards" title="Awards" alt="Achievements">
        Five podiums: four hackathons and one capture-the-flag. No cheat codes were used here.
      </SecHead>
      <ul className="awards">
        {awards.map((a) => (
          <li key={a.event} className="award" data-tier={tier(a)}>
            <span className="award-icon">
              <Sprite map={TROPHY} palette={trophyPal(tier(a))} px={4} />
            </span>
            <div className="award-body">
              <p className="award-place">{a.place === "Winner" ? "Winner" : `${a.place} place`}</p>
              <h3>{a.event}</h3>
              {a.note && <p className="award-note">{a.note}</p>}
            </div>
            {a.prize && <p className="award-prize tnum">{a.prize}</p>}
          </li>
        ))}
      </ul>
      <SecretSlots />
    </section>
  );
}

/* ---------------- Contact: continue? ---------------- */

export function Contact() {
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-h">
      <div className="continue px-box">
        <h2 id="contact-h">
          Contact <span className="sec-alt">Continue?</span>
        </h2>
        <p className="contact-copy">
          Hiring for mobile, native or product engineering, or building something that needs all three? Email is the fastest way in. No coins required.
        </p>
        <ul className="contact-links">
          <li>
            <a className="cta cta-hot" href={`mailto:${profile.email}`}>
              Email <span className="cta-sub">{profile.email}</span>
            </a>
          </li>
          <li>
            <a className="cta" href={profile.cv}>
              Résumé <span className="cta-sub">cv.mehuldadlani.dev</span>
            </a>
          </li>
          <li>
            <a className="cta" href={profile.github}>
              GitHub <span className="cta-sub">@{profile.githubHandle}</span>
            </a>
          </li>
          <li>
            <a className="cta" href={profile.linkedin}>
              LinkedIn <span className="cta-sub">in/mehuldadlani</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function Credits() {
  return (
    <footer id="credits" className="credits">
      <p className="credits-title">Thanks for playing</p>
      <p>
        Designed and built by {profile.name} in Bangalore. Every pixel here is drawn in code.
      </p>
      <p className="tnum">© {currentYear} {profile.name}</p>
    </footer>
  );
}

/* ---------------- Just the facts ---------------- */

export function Facts() {
  return (
    <section id="facts" className="facts" aria-labelledby="facts-h">
      <div className="facts-inner">
        <div className="facts-top">
          <h2 id="facts-h">Just the facts</h2>
          <BackToGame />
        </div>
        <p className="facts-lead">
          <strong>{profile.name}</strong>, {profile.role.toLowerCase()} in {profile.location}. Now at {profile.current} (2026 – now). {profile.lead}
        </p>
        <p className="facts-links">
          <a href={profile.cv}>Résumé</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
        </p>

        <h3>Receipts</h3>
        <ul>
          {receipts.map((r) => (
            <li key={r.label}>
              <b className="tnum">{r.value}</b> {r.label}
            </li>
          ))}
        </ul>

        <h3>Work</h3>
        {work.map((w) => (
          <div key={w.id} className="facts-job">
            <p>
              <b>{w.company}</b>
              {w.id !== "confido" && `, ${w.role}`}{" "}
              <span className="tnum facts-meta">{w.id === "confido" ? "2026 – now" : w.period}</span>
            </p>
            {w.id !== "confido" && <p>{w.summary}</p>}
            {w.points.length > 0 && (
              <ul>
                {w.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {w.link && <a href={w.link.href}>{w.link.label}</a>}
          </div>
        ))}

        <h3>Projects</h3>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>
              <b>{p.name}</b> ({p.kind}, {p.status}): {p.pitch} {p.stats.map((s) => `${s.value} ${s.label}`).join(", ")}.
            </li>
          ))}
        </ul>

        <h3>Awards</h3>
        <ul>
          {awards.map((a) => (
            <li key={a.event}>
              {a.place} at {a.event}
              {a.prize && ` (${a.prize})`}
              {a.note && `, ${a.note}`}
            </li>
          ))}
        </ul>

        <h3>Education</h3>
        <p>
          {education.degree}, {education.school}, {education.period}
        </p>
      </div>
    </section>
  );
}
