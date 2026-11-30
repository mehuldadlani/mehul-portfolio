"use client";

/* The phone (>= 768px) and the app chrome (< 768px).
   Sections in the page carry data-screen / data-tab; whichever one
   crosses the middle of the viewport drives what the phone shows. */

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { awards, profile } from "@/lib/content";
import { CUTOUT_LABEL, type Cutout } from "./bits";
import {
  Apps,
  Battery,
  Briefcase,
  Check,
  Doc,
  GitHub,
  Home,
  Laptop,
  LinkedIn,
  Mail,
  Share,
  Signal,
  Trophy,
  Wifi,
} from "./icons";

/* ---------------------------------------------------------------- clock */

function useIST() {
  const [now, setNow] = useState<{ time: string; date: string } | null>(null);
  useEffect(() => {
    const t = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const d = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const tick = () => {
      const at = new Date();
      const time = t
        .formatToParts(at)
        .filter((p) => p.type === "hour" || p.type === "minute" || (p.type === "literal" && p.value === ":"))
        .map((p) => p.value)
        .join("");
      setNow({ time, date: d.format(at).replace(",", "") });
    };
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  // 9:41 until hydrated: the time Apple always shows
  return now ?? { time: "9:41", date: "Bangalore time" };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ---------------------------------------------------------------- live activities */

type Activity = { id: string; icon?: ReactNode; text: string; trail?: ReactNode; tone?: "warn" | "ok" };

function activityFor(screen: string, shipped: boolean): Activity | null {
  switch (screen) {
    case "confido":
      return { id: "confido", icon: <Briefcase />, text: "New job: Confido Health", trail: <span className="tnum">2026</span> };
    case "klydo-ship":
      return shipped
        ? { id: "ship", icon: <span className="act-app">K</span>, text: "Shipped v50", trail: <Check className="act-ok" />, tone: "ok" }
        : { id: "ship", icon: <span className="act-app">K</span>, text: "Shipping v50…", trail: <span className="act-progress" /> };
    case "openarc":
      return { id: "openarc", icon: <Laptop />, text: "Handoff: OpenArc on Mac" };
    case "awards":
      return { id: "battery", icon: <Battery level={12} low width={26} height={13} />, text: "Battery 12%. Coffee recommended.", tone: "warn" };
    case "contact":
      return { id: "hi", text: "hi, recruiter 👋" };
    default:
      return null;
  }
}

function ActivityBody({ a }: { a: Activity }) {
  return (
    <span className={`act ${a.tone ? `act-${a.tone}` : ""}`} key={a.id + a.text}>
      {a.icon && <span className="act-icon">{a.icon}</span>}
      <span className="act-text">{a.text}</span>
      {a.trail && <span className="act-trail">{a.trail}</span>}
    </span>
  );
}

/* ---------------------------------------------------------------- phone screens */

type Note = { app: string; icon: ReactNode; tint: string; title: string; body?: string; time: string; href?: string };

const LOCK_NOTES: Note[] = [
  { app: "Confido Health", icon: "C", tint: "#0d0e12", title: "You started a new job", time: "2026" },
  { app: "Klydo", icon: "K", tint: "#e0457b", title: "100K+ installs", body: "And 50+ releases to get there.", time: "earlier" },
  { app: "Files", icon: <Doc width={16} height={16} />, tint: "#2f6bff", title: "Résumé.pdf", body: "Tap to open", time: "now", href: profile.cv },
];

const APPLY_NOTES: Note[] = [
  { app: "ApplyOS", icon: "A", tint: "#1a7f45", title: "Your reviewed shortlist is ready", body: "It never auto-applies. You decide.", time: "now" },
];

const AWARD_NOTES: Note[] = awards.map((a) => ({
  app: a.event,
  icon: <Trophy width={16} height={16} />,
  tint: "#c8175a",
  title: `${a.place}${a.prize ? `, ${a.prize}` : ""}`,
  body: a.note,
  time: "",
}));

function NoteCard({ n }: { n: Note }) {
  const inner = (
    <>
      <span className="pn-icon" style={{ background: n.tint }}>
        {n.icon}
      </span>
      <span className="pn-main">
        <span className="pn-top">
          <span className="pn-app">{n.app}</span>
          {n.time && <span className="pn-time">{n.time}</span>}
        </span>
        <span className="pn-title">{n.title}</span>
        {n.body && <span className="pn-body">{n.body}</span>}
      </span>
    </>
  );
  return n.href ? (
    <a className="pn" href={n.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
      {inner}
    </a>
  ) : (
    <div className="pn">{inner}</div>
  );
}

function Lock({ clock, notes, widget, small }: { clock: { time: string; date: string }; notes: Note[]; widget?: boolean; small?: boolean }) {
  return (
    <div className={`ps-lock ${small ? "is-small" : ""}`}>
      <div className="pl-date">{clock.date}</div>
      <div className="pl-clock tnum">{clock.time}</div>
      {widget && (
        <div className="pl-widget">
          <span>Screen Time</span>
          <span className="tnum">14h coding</span>
          <span className="tnum">2m social</span>
        </div>
      )}
      <div className="pl-notes">
        {notes.map((n) => (
          <NoteCard key={n.app + n.title} n={n} />
        ))}
      </div>
      <div className="pl-dock" aria-hidden="true">
        <span />
        <span />
      </div>
    </div>
  );
}

const KLYDO_SHOTS: Record<string, string> = {
  "klydo-feed": "/work/klydo-feed.webp",
  "klydo-cats": "/work/klydo-categories.webp",
  "klydo-ship": "/work/klydo-shop.webp",
};

function Update() {
  return (
    <div className="ps-update">
      <div className="pu-nav">Software Update</div>
      <div className="pu-card">
        <div className="pu-head">
          <span className="pu-icon">M</span>
          <span>
            <span className="pu-name">MehulOS 2026</span>
            <span className="pu-sub">Now running Confido Health</span>
          </span>
        </div>
        <ul className="pu-log">
          <li>
            <b>Klydo</b> 50+ releases, server-driven UI
          </li>
          <li>
            <b>Avex</b> DID and GraphQL in a DeFi app
          </li>
          <li>
            <b>GoGlobally</b> 10+ Flutter features
          </li>
        </ul>
      </div>
      <div className="pu-ok">Your Mehul is up to date.</div>
    </div>
  );
}

function Handoff() {
  return (
    <div className="ps-handoff">
      <div className="ph-mac">
        <div className="ph-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="ph-shot">
          <Image src="/work/openarc-cmdbar-dark.jpg" alt="" fill sizes="340px" />
        </div>
      </div>
      <div className="ph-caption">Built in Swift, for the Mac. Your phone can only watch.</div>
      <div className="ph-banner">
        <Image src="/work/openarc-icon.png" alt="" width={40} height={40} />
        <span>
          <span className="ph-title">OpenArc</span>
          <span className="ph-sub">Continue on Mac</span>
        </span>
      </div>
    </div>
  );
}

function NotchDemo({ shape, active }: { shape: Cutout; active: boolean }) {
  return (
    <div className={`ps-notch is-${shape} ${active ? "is-active" : ""}`}>
      <div className="pd-rings">
        <i />
        <i />
        <i />
      </div>
      <div className="pd-label">
        <span className="pd-kind">{CUTOUT_LABEL[shape]}</span>
        <span className="pd-sub">detected, and used as the origin</span>
      </div>
    </div>
  );
}

function ShareSheet() {
  return (
    <div className="ps-share">
      <div className="pss">
        <span className="pss-grab" />
        <div className="pss-head">
          <span className="pss-av">MD</span>
          <span>
            <span className="pss-name">{profile.name}</span>
            <span className="pss-sub">{profile.role}</span>
          </span>
        </div>
        <div className="pss-targets">
          <a href={`mailto:${profile.email}`} tabIndex={-1}>
            <span className="t-mail">
              <Mail />
            </span>
            Email
          </a>
          <a href={profile.cv} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
            <span className="t-cv">
              <Doc />
            </span>
            Résumé
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
            <span className="t-gh">
              <GitHub />
            </span>
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
            <span className="t-in">
              <LinkedIn />
            </span>
            LinkedIn
          </a>
        </div>
        <div className="pss-row">{profile.email}</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- the component */

const TABS = [
  { id: "home", href: "#top", label: "Home", icon: Home },
  { id: "work", href: "#work", label: "Work", icon: Briefcase },
  { id: "projects", href: "#projects", label: "Projects", icon: Apps },
  { id: "awards", href: "#awards", label: "Awards", icon: Trophy },
  { id: "contact", href: "#contact", label: "Contact", icon: Share },
];

const LIGHT_VIEWS = new Set(["update"]);
const SHOT_VIEWS = new Set(Object.keys(KLYDO_SHOTS));
const CYCLE: Cutout[] = ["island", "notch", "punch"];

export function Pocket() {
  const clock = useIST();
  const reduced = useReducedMotion();
  const [screen, setScreen] = useState("lock");
  const [tab, setTab] = useState("home");
  const [compact, setCompact] = useState(false);
  const [shipped, setShipped] = useState(false);
  const [pick, setPick] = useState<Cutout | null>(null);
  const [cycle, setCycle] = useState(0);
  const [transient, setTransient] = useState<Activity | null>(null);
  const [toast, setToast] = useState<Activity | null>(null);
  const [announce, setAnnounce] = useState("");
  const phoneRef = useRef<HTMLDivElement>(null);
  const seen = useRef(new Set<string>());
  const tTimer = useRef<number | undefined>(undefined);

  /* scroll-linking */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          if (el.dataset.screen) setScreen(el.dataset.screen);
          if (el.dataset.tab) setTab(el.dataset.tab);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-screen],[data-tab]").forEach((el) => io.observe(el));

    const title = document.getElementById("hero-title");
    const tio = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (title) tio.observe(title);

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const d = document.documentElement;
        if (window.innerHeight + window.scrollY >= d.scrollHeight - 8) {
          setScreen("contact");
          setTab("contact");
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      tio.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* release train: progress, then done */
  useEffect(() => {
    if (screen !== "klydo-ship") return setShipped(false);
    if (reduced) return setShipped(true);
    const id = window.setTimeout(() => setShipped(true), 1500);
    return () => window.clearTimeout(id);
  }, [screen, reduced]);

  /* notch demo: cycle cutouts until the visitor picks one */
  useEffect(() => {
    if (screen !== "notch" || pick || reduced) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setCycle((c) => (c + 1) % CYCLE.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [screen, pick, reduced]);

  const flash = useCallback((a: Activity, ms = 1800) => {
    setTransient(a);
    window.clearTimeout(tTimer.current);
    tTimer.current = window.setTimeout(() => setTransient(null), ms);
  }, []);

  /* events from the page: copied email, cutout picker, wrong taps */
  useEffect(() => {
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; text: string }>).detail;
      flash({ ...d, icon: <Check className="act-ok" />, tone: "ok" });
      setAnnounce(d.text);
    };
    const onCutout = (e: Event) => {
      const k = (e as CustomEvent<Cutout>).detail;
      setPick(k);
      if (window.matchMedia("(max-width: 767px)").matches) flash({ id: "cut" + k, text: CUTOUT_LABEL[k], icon: <i className={`act-shape is-${k}`} /> });
    };
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-nope]");
      if (!el || (e.target as HTMLElement).closest("a,button")) return;
      nope(el, "Not a button. Nice try.");
    };
    window.addEventListener("pocket:toast", onToast);
    window.addEventListener("pocket:cutout", onCutout);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pocket:toast", onToast);
      window.removeEventListener("pocket:cutout", onCutout);
      document.removeEventListener("click", onClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flash, reduced]);

  function nope(el: HTMLElement, text: string) {
    if (!reduced) {
      el.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-6px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(-3px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      );
      navigator.vibrate?.(12);
    }
    flash({ id: "nope", text, tone: "warn" }, 1600);
  }

  /* mobile island toast: each live activity once, plus transient messages */
  const live = activityFor(screen, shipped);
  useEffect(() => {
    if (!live) return setToast(null);
    if (seen.current.has(live.id) && live.id !== "ship") return;
    seen.current.add(live.id);
    setToast(live);
    const id = window.setTimeout(() => setToast(null), live.id === "ship" && !shipped ? 4000 : 2600);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live?.id, live?.text]);

  const view = screen === "confido" ? "lock" : screen;
  const shape: Cutout = view === "notch" ? (pick ?? CYCLE[cycle]) : "island";
  const island = transient ?? live;
  const mobileToast = transient ?? toast;
  const statusTone = LIGHT_VIEWS.has(view) ? "dark" : "light";
  const tabLabel = TABS.find((t) => t.id === tab)?.label ?? "";

  return (
    <>
      <aside className="phone-col" aria-hidden="true">
        <div className="phone" ref={phoneRef}>
          <span className="hw hw-action" />
          <span className="hw hw-up" />
          <span className="hw hw-down" />
          <span className="hw hw-power" />
          <div className="bezel">
            <div
              className="screen"
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) return;
                if (phoneRef.current) nope(phoneRef.current, "Scroll to unlock.");
              }}
            >
              <div className={`view ${view === "lock" ? "is-on" : ""}`}>
                <Lock clock={clock} notes={LOCK_NOTES} widget />
              </div>
              {Object.entries(KLYDO_SHOTS).map(([k, src]) => (
                <div key={k} className={`view view-shot ${view === k ? "is-on" : ""}`}>
                  <Image src={src} alt="" fill sizes="360px" />
                </div>
              ))}
              <div className={`view ${view === "update" ? "is-on" : ""}`}>
                <Update />
              </div>
              <div className={`view ${view === "openarc" ? "is-on" : ""}`}>
                <Handoff />
              </div>
              <div className={`view ${view === "notch" ? "is-on" : ""}`}>
                <NotchDemo shape={shape} active={view === "notch"} />
              </div>
              <div className={`view ${view === "applyos" ? "is-on" : ""}`}>
                <Lock clock={clock} notes={APPLY_NOTES} />
              </div>
              <div className={`view ${view === "awards" ? "is-on" : ""}`}>
                <Lock clock={clock} notes={AWARD_NOTES} small />
              </div>
              <div className={`view ${view === "contact" ? "is-on" : ""}`}>
                <ShareSheet />
              </div>

              <div className={`statusbar is-${statusTone} ${SHOT_VIEWS.has(view) ? "is-hidden" : ""}`}>
                <span className="tnum">{clock.time}</span>
                <span className="sb-right">
                  <Signal width={17} height={11} />
                  <Wifi width={15} height={11} />
                  <Battery level={screen === "awards" ? 12 : 82} low={screen === "awards"} width={25} height={12} />
                </span>
              </div>

              <div className={`island is-${shape} ${island && shape === "island" ? "is-expanded" : ""}`}>
                <div className="island-content">{island && shape === "island" && <ActivityBody a={island} />}</div>
              </div>
              <span className={`home-bar is-${statusTone === "dark" || SHOT_VIEWS.has(view) || view === "contact" ? "dark" : "light"}`} />
            </div>
          </div>
        </div>
      </aside>

      {/* ------- phone-sized visitors: the page is the app ------- */}
      <div className={`m-toast ${mobileToast ? "is-on" : ""}`} aria-hidden="true">
        {mobileToast && <ActivityBody a={mobileToast} />}
      </div>
      <div className={`m-navbar ${compact ? "is-on" : ""}`} aria-hidden="true">
        <span>{tabLabel === "Home" ? profile.name : tabLabel}</span>
      </div>
      <nav className="tabbar" aria-label="Sections">
        {TABS.map((t) => (
          <a
            key={t.id}
            href={t.href}
            className="tab"
            aria-label={t.label}
            aria-current={tab === t.id ? "true" : undefined}
            data-label={t.label}
          >
            <t.icon width={24} height={24} />
          </a>
        ))}
      </nav>
      <p className="sr-only" role="status">
        {announce}
      </p>
    </>
  );
}
