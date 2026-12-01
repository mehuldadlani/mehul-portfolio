"use client";

import { useRef } from "react";
import { Glyph, type AppId } from "./icons";
import { APPS, isDesktop, useOs } from "./os-context";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Win({
  id,
  heading = true,
  children,
}: {
  id: AppId;
  /** render the title as an <h2>; About uses its own <h1> in the body */
  heading?: boolean;
  children: React.ReactNode;
}) {
  const os = useOs();
  const ref = useRef<HTMLElement>(null);
  const idx = os.order.indexOf(id);
  const open = idx !== -1;
  const min = os.min.includes(id);
  const zoomed = os.zoomed.includes(id);
  const pos = os.pos[id];
  const title = APPS[id].title;
  const Title = heading ? "h2" : "p";

  const startDrag = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.button !== 0 || e.pointerType === "touch" || zoomed || !isDesktop()) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    const base = pos ?? { x: 0, y: 0 };
    const sx = e.clientX;
    const sy = e.clientY;
    // keep a grabbable strip of the title bar on screen
    const minX = 120 - r.right;
    const maxX = window.innerWidth - 120 - r.left;
    const minY = 34 - r.top;
    const maxY = window.innerHeight - 44 - r.top;
    let next = base;
    const onMove = (ev: PointerEvent) => {
      next = {
        x: base.x + clamp(ev.clientX - sx, minX, maxX),
        y: base.y + clamp(ev.clientY - sy, minY, maxY),
      };
      el.style.translate = `${next.x}px ${next.y}px`;
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeAttribute("data-drag");
      os.move(id, next);
    };
    el.setAttribute("data-drag", "");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  return (
    <section
      ref={ref}
      id={id}
      className={`win win-${id}`}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      data-open={open ? "" : undefined}
      data-min={min ? "" : undefined}
      data-zoom={zoomed ? "" : undefined}
      data-focused={os.focused === id ? "" : undefined}
      style={{
        zIndex: 10 + Math.max(idx, 0),
        translate: pos ? `${pos.x}px ${pos.y}px` : undefined,
      }}
      onPointerDownCapture={() => open && os.focused !== id && os.focus(id)}
    >
      <header className="win-bar" onPointerDown={startDrag} onDoubleClick={(e) => {
        if (!(e.target as HTMLElement).closest("button")) os.toggleZoom(id);
      }}>
        <div className="win-ctl">
          <button type="button" className="ctl ctl-close" aria-label={`Close ${title}`} onClick={() => os.close(id)}>
            <span className="ctl-glyph"><Glyph name="close" size={10} /></span>
            <span className="ctl-text" aria-hidden="true">
              <Glyph name="chevron" size={14} />
              Home
            </span>
          </button>
          <button type="button" className="ctl ctl-min" aria-label={`Minimise ${title}`} onClick={() => os.minimize(id)}>
            <span className="ctl-glyph"><Glyph name="min" size={10} /></span>
          </button>
          <button
            type="button"
            className="ctl ctl-zoom"
            aria-label={zoomed ? `Restore ${title}` : `Zoom ${title}`}
            aria-pressed={zoomed}
            onClick={() => os.toggleZoom(id)}
          >
            <span className="ctl-glyph"><Glyph name="zoom" size={10} /></span>
          </button>
        </div>
        <Title id={`${id}-title`} className="win-title">
          {title}
        </Title>
      </header>
      <div className="win-body" data-lenis-prevent>
        {children}
      </div>
    </section>
  );
}
