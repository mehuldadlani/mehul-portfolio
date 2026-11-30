"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content";
import { ArrowUpRight } from "@/components/icons";

const links = [
  { label: "Experience", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Awards", href: "#awards" },
  { label: "Contact", href: "#contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    for (const l of links) {
      const el = document.querySelector(l.href);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // close the mobile menu on Escape or when the viewport reaches desktop
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0" style={{ zIndex: "var(--z-nav)" }}>
      <div
        className={`border-b transition-colors duration-500 ${
          scrolled || open
            ? "border-[var(--line)] bg-[color-mix(in_oklab,var(--bg-deep)_85%,transparent)] backdrop-blur-xl"
            : "border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#top" className="font-mono text-[13px] font-medium tracking-tight text-ink">
            mehuldadlani<span className="text-accent">_</span>
          </a>

          <div className="hidden items-center gap-7 md:flex">
            {links.map((l) => {
              const isActive = active === l.href;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  aria-current={isActive ? "true" : undefined}
                  className={`link-sweep font-mono text-[13px] transition-colors hover:text-ink ${
                    isActive ? "text-ink" : "text-muted"
                  }`}
                >
                  {l.label}
                </a>
              );
            })}
            <a
              href={profile.cv}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 border border-[var(--line-strong)] px-3 font-mono text-[13px] text-accent transition-colors hover:border-accent"
            >
              Résumé <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 min-h-11 px-2 font-mono text-[13px] text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>

        <div
          id="mobile-menu"
          inert={!open}
          className={`overflow-hidden bg-[var(--bg-deep)] transition-[max-height] duration-300 md:hidden ${
            open ? "max-h-80 border-t border-[var(--line)]" : "max-h-0"
          }`}
        >
          <div className="flex flex-col px-4 py-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center border-b border-[var(--line)] font-mono text-[15px] text-ink"
              >
                {l.label}
              </a>
            ))}
            <a
              href={profile.cv}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center gap-2 font-mono text-[15px] text-accent"
            >
              Résumé <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div
          ref={progressRef}
          aria-hidden
          className="h-px origin-left bg-accent/60"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </header>
  );
}
