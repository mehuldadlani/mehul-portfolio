"use client";

import { useRef, useState } from "react";
import { play } from "@/lib/sound";

const GRID = 64;
let top = 10;

/* A sheet you can pick up and put down. On drop it squares itself to the
   64px page grid. Mouse only, wide screens only: touch scrolls as usual and
   the link inside still works on a plain click. */
export function DragSheet({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const el = useRef<HTMLDivElement>(null);
  const s = useRef({ id: -1, sx: 0, sy: 0, ox: 0, oy: 0, x: 0, y: 0, dragging: false, moved: false });
  const [dragging, setDragging] = useState(false);
  const [snapped, setSnapped] = useState(false);

  const place = (x: number, y: number) => {
    s.current.x = x;
    s.current.y = y;
    if (el.current) el.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  function down(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (!window.matchMedia("(min-width: 1280px) and (pointer: fine)").matches) return;
    Object.assign(s.current, { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: s.current.x, oy: s.current.y, dragging: false, moved: false });
  }

  function move(e: React.PointerEvent) {
    const st = s.current;
    if (st.id !== e.pointerId) return;
    const mx = e.clientX - st.sx;
    const my = e.clientY - st.sy;
    if (!st.dragging) {
      if (Math.hypot(mx, my) < 5) return;
      st.dragging = true;
      st.moved = true;
      el.current?.setPointerCapture(e.pointerId);
      if (el.current) el.current.style.zIndex = String(++top);
      setDragging(true);
      play("tick");
    }
    place(st.ox + mx, st.oy + my);
  }

  function up(e: React.PointerEvent) {
    const st = s.current;
    if (st.id !== e.pointerId) return;
    st.id = -1;
    if (!st.dragging) return;
    st.dragging = false;
    const node = el.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    const bounds = node.closest("[data-table]")?.getBoundingClientRect();
    // square to the grid first, then keep the whole sheet on the table
    let left = Math.round((r.left + window.scrollX) / GRID) * GRID;
    let topY = Math.round((r.top + window.scrollY) / GRID) * GRID;
    if (bounds) {
      const bl = bounds.left + window.scrollX;
      const bt = bounds.top + window.scrollY;
      left = Math.min(Math.max(left, bl), bl + bounds.width - r.width);
      topY = Math.min(Math.max(topY, bt), bt + bounds.height - r.height);
    }
    const dx = left - (r.left + window.scrollX);
    const dy = topY - (r.top + window.scrollY);
    setDragging(false);
    setSnapped(true);
    place(st.x + dx, st.y + dy);
    play("snap");
  }

  return (
    <div
      ref={el}
      className={`drag ${className}`}
      style={style}
      data-dragging={dragging}
      data-snapped={snapped}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (s.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          s.current.moved = false;
        }
      }}
    >
      {children}
    </div>
  );
}
