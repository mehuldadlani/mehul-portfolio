"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Work } from "@/lib/content";
import { store } from "@/lib/arcade-store";
import { sfx } from "@/lib/sfx";
import { Sprite, PLAYER, PLAYER_PAL, ARROW, ARROW_PAL, FLAG, FLAG_PAL, SKULL, SKULL_PAL } from "./sprite";

type Meta = { world: string; status: "cleared" | "boss" | "now"; tag: string };

const META: Record<string, Meta> = {
  goglobally: { world: "1-1", status: "cleared", tag: "Cleared" },
  avex: { world: "1-2", status: "cleared", tag: "Cleared" },
  klydo: { world: "1-3", status: "boss", tag: "Boss level" },
  confido: { world: "1-4", status: "now", tag: "Now playing" },
};

// node centres on the map, in % of the map box
const POS = [
  { x: 12.5, y: 64 },
  { x: 37.5, y: 36 },
  { x: 62.5, y: 64 },
  { x: 87.5, y: 36 },
];

export function LevelSelect({ levels, initial }: { levels: Work[]; initial: string }) {
  const [open, setOpen] = useState(initial);
  const [cursor, setCursor] = useState(levels.findIndex((l) => l.id === initial));
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const visited = useRef(new Set([initial]));

  const move = (i: number) => {
    const n = (i + levels.length) % levels.length;
    setCursor(n);
    btns.current[n]?.focus();
    sfx("move");
  };

  const choose = (i: number) => {
    const id = levels[i].id;
    setCursor(i);
    setOpen(id);
    sfx("open");
    visited.current.add(id);
    if (visited.current.size === levels.length && store.unlock("completionist")) sfx("unlock");
    const p = panelRef.current;
    if (p) {
      const r = p.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.75) {
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        p.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }
  };

  // the device d-pad (left/right) walks the map from anywhere on the page
  const openRef = useRef(open);
  openRef.current = open;
  const chooseRef = useRef(choose);
  chooseRef.current = choose;
  const mapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onPad = (e: Event) => {
      const d = (e as CustomEvent<number>).detail;
      const i = levels.findIndex((l) => l.id === openRef.current);
      mapRef.current?.scrollIntoView({ block: "start" });
      chooseRef.current((i + d + levels.length) % levels.length);
    };
    window.addEventListener("md26:level", onPad);
    return () => window.removeEventListener("md26:level", onPad);
  }, [levels]);

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === "arrowright" || k === "d" || k === "arrowdown" || k === "s") {
      e.preventDefault();
      move(cursor + 1);
    } else if (k === "arrowleft" || k === "a" || k === "arrowup" || k === "w") {
      e.preventDefault();
      move(cursor - 1);
    } else if (k === "home") {
      e.preventDefault();
      move(0);
    } else if (k === "end") {
      e.preventDefault();
      move(levels.length - 1);
    }
  };

  const pts = POS.map((p) => `${p.x * 4},${p.y}`).join(" ");

  return (
    <div className="world">
      <div ref={mapRef} className="map screen-frame" onKeyDown={onKey}>
        <div className="map-inner crt-target">
          <svg className="map-bg" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={pts} fill="none" stroke="var(--gold)" strokeWidth="4" strokeDasharray="2 10" vectorEffect="non-scaling-stroke" />
          </svg>
          <MapScenery />
          <ul className="map-nodes" aria-label="Levels, oldest to newest">
            {levels.map((l, i) => {
              const m = META[l.id];
              const isOpen = open === l.id;
              return (
                <li key={l.id} className="node" style={{ left: `${POS[i].x}%`, top: `${POS[i].y}%` }} data-status={m.status}>
                  {cursor === i && (
                    <span className="node-cursor">
                      <Sprite map={ARROW} palette={ARROW_PAL} px={3} />
                    </span>
                  )}
                  {m.status === "now" && (
                    <span className="node-player">
                      <Sprite map={PLAYER} palette={PLAYER_PAL} px={3} />
                    </span>
                  )}
                  <button
                    ref={(el) => {
                      btns.current[i] = el;
                    }}
                    type="button"
                    className="node-btn"
                    tabIndex={cursor === i ? 0 : -1}
                    aria-pressed={isOpen}
                    aria-controls={`level-${l.id}`}
                    onClick={() => choose(i)}
                    onFocus={() => setCursor(i)}
                  >
                    <span className="node-tile">
                      <span className="tnum">{m.world}</span>
                    </span>
                    <span className="node-name">{l.company}</span>
                    <span className="node-tag">
                      {m.status === "cleared" && <Sprite map={FLAG} palette={FLAG_PAL} px={2} />}
                      {m.status === "boss" && <Sprite map={SKULL} palette={SKULL_PAL} px={2} />}
                      {m.tag}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className="map-hint">
        <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> to move, <kbd>Enter</kbd> to open. Or just tap a level.
      </p>

      <div ref={panelRef} className="levels">
        {levels.map((l) => (
          <LevelCard key={l.id} level={l} meta={META[l.id]} open={open === l.id} />
        ))}
      </div>
    </div>
  );
}

function LevelCard({ level: l, meta, open }: { level: Work; meta: Meta; open: boolean }) {
  return (
    <article id={`level-${l.id}`} className="level px-box" data-open={open || undefined} aria-labelledby={`level-${l.id}-h`}>
      <div className="level-body">
        <p className="level-world">
          <span className="tnum">World {meta.world}</span>
          <span className="level-tag" data-status={meta.status}>
            {meta.tag}
          </span>
        </p>
        <h3 id={`level-${l.id}-h`} className="level-title">
          {l.company}
        </h3>
        <p className="level-role">
          {l.id === "confido" ? "Confido Health" : l.role}
          <span className="tnum">{l.id === "confido" ? "2026 – now" : l.period}</span>
        </p>
        {l.id !== "confido" && <p className="level-mode">{l.mode}</p>}

        {l.id === "klydo" && (
          <p className="boss-line">
            <Sprite map={SKULL} palette={SKULL_PAL} px={3} />
            <span>
              <strong>Boss: App Store review.</strong> Out-shipped across 50+ production releases, with OTA hotfixes that skip the queue.
            </span>
          </p>
        )}

        {l.id === "confido" ? (
          <p className="level-summary">
            Current level. The save file is still being written, so the details unlock later.
          </p>
        ) : (
          <p className="level-summary">{l.summary}</p>
        )}

        {l.points.length > 0 && (
          <ul className="level-points">
            {l.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}

        {l.stack.length > 0 && (
          <div className="powerups">
            <span className="powerups-label">Power-ups</span>
            <ul>
              {l.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {l.note && <p className="level-note">{l.note}</p>}
        {l.link && (
          <a className="btn-link" href={l.link.href}>
            {l.link.label}
            <span aria-hidden="true"> →</span>
          </a>
        )}
      </div>

      {l.shots && l.shots.length > 0 && (
        <ul className="phone-shots" aria-label={`${l.company} screenshots`}>
          {l.shots.map((s) => (
            <li key={s.src} className="phone">
              <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 640px) 30vw, 160px" />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function MapScenery() {
  // stepped pixel hills + a couple of clouds, drawn on a 100x30 grid
  return (
    <svg className="map-scenery" viewBox="0 0 100 30" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      <path
        d="M0 30V22h4v-2h4v-2h6v2h4v2h6v2h6v-2h4v-3h4v-2h6v2h4v3h4v2h6v-2h4v-2h4v-3h6v3h4v2h4v4h6v-2h14V30z"
        fill="var(--hill-back)"
      />
      <path d="M0 30v-4h10v-2h8v2h16v-2h10v2h14v-2h12v2h16v-2h8v2h6v4z" fill="var(--hill-front)" />
    </svg>
  );
}
