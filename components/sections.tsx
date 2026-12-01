import Image from "next/image";
import { profile, work, projects, awards, education, stack, receipts, currentYear, type Award } from "@/lib/content";
import { LevelSelect } from "./level-select";
import { SecretSlots, BackToGame } from "./arcade";
import { BossFight, Breaker, CartridgeBay, CoinSlot, type Cart } from "./extras";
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

const CARTS: Cart[] = [
  { id: "openarc", name: projects[0].name, kind: projects[0].kind, tone: "gold" },
  { id: "notch", name: projects[1].name, kind: projects[1].kind, tone: "mint" },
  { id: "applyos", name: projects[2].name, kind: projects[2].kind, tone: "hot" },
];

export function Inventory({ notchVersion }: { notchVersion: string | null }) {
  const [arc, notch, apply] = projects;
  const [behaviours, tests] = arc.stats;
  return (
    <section id="projects" className="section" aria-labelledby="projects-h">
      <SecHead id="projects" title="Projects" alt="Cartridges">
        Side quests, one per cartridge. One legendary, one rare, one still on the anvil.
      </SecHead>

      <CartridgeBay carts={CARTS}>
        <article id="openarc" className="item item-legendary px-box" aria-labelledby="openarc-h">
          <div className="item-a">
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
            <BossFight hp={Number(behaviours.value)} tests={tests.value} />
            <p className="item-foot">Repo is private for now.</p>
          </div>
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
            <div className="item-a">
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
            </div>
            <div className="item-b">
              <p className="item-lore">{notch.constraint}</p>
              <Chips items={notch.stack} />
              {notchVersion && (
                <p className="item-foot tnum">Latest on pub.dev right now: v{notchVersion}</p>
              )}
              <p className="item-links">
                {notch.links.map((l) => (
                  <a key={l.href} className="btn-link" href={l.href}>
                    {l.label}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ))}
              </p>
            </div>
          </article>

          <article id="applyos" className="item px-box" aria-labelledby="applyos-h">
            <div className="item-a">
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
            </div>
            <div className="item-b">
              <p className="item-lore">{apply.constraint}</p>
              <Chips items={apply.stack} />
              <p className="item-foot">Repo is private for now.</p>
            </div>
          </article>
        </div>
      </CartridgeBay>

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
        <div className="continue-top">
          <h2 id="contact-h">
            Contact <span className="sec-alt">Continue?</span>
          </h2>
          <CoinSlot />
        </div>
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

/* ---------------- Credits: the roll ---------------- */

const ROLL: { role: string; names: string[] }[] = [
  { role: "Player 1", names: [profile.name] },
  { role: "Class", names: [profile.role] },
  { role: "Current level", names: [`${profile.current}, 2026 – now`] },
  ...work
    .filter((w) => w.id !== "confido")
    .map((w) => ({ role: `${w.role}, ${w.period}`, names: [w.company] })),
  { role: "Side quests", names: projects.map((p) => `${p.name}, ${p.kind}`) },
  { role: "Podiums", names: awards.map((a) => `${a.event}, ${a.place === "Winner" ? "winner" : a.place}`) },
  { role: "Training", names: [education.degree, `${education.school}, ${education.period}`] },
  { role: "Art department", names: ["Every sprite is a few strings of text, drawn in code"] },
  { role: "Sound department", names: ["Two oscillators, off until you ask"] },
  { role: "Filmed on location in", names: [profile.location] },
];

export function Credits() {
  return (
    <footer id="credits" className="credits">
      <p className="credits-title">Thanks for playing</p>
      <dl className="roll">
        {ROLL.map((r) => (
          <div key={r.role}>
            <dt>{r.role}</dt>
            {r.names.map((n) => (
              <dd key={n}>{n}</dd>
            ))}
          </div>
        ))}
      </dl>
      <section className="breaker" aria-labelledby="breaker-h">
        <h2 id="breaker-h" className="breaker-h">Also starring</h2>
        <Breaker>
          {/* the stack as a brick wall: a plain list at rest and without JS */}
          <ul className="wall" aria-label="The stack">
            {stack.map((g) => (
              <li key={g.group} className="brick-boss">
                {g.group}
              </li>
            ))}
            <li className="wall-break" aria-hidden="true" />
            {stack.flatMap((g) => g.items).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Breaker>
      </section>
      <p className="roll-note">
        No app-store reviewers were harmed across {receipts[1].value} production releases.
      </p>
      <p id="the-end" className="tnum">
        © {currentYear} {profile.name}. Designed and built in Bangalore.
      </p>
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
