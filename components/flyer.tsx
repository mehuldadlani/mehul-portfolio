"use client";

import { useState, type MouseEvent } from "react";

export type Tab = { id: string; label: string; value: string; href: string; copy?: string };

/* The tear-off strip at the bottom of the contact flyer. Every tab is a real
   link, so it works with JS off. With JS, a tab tears off as it goes: the
   email tab copies the address, the rest open in a new tab. */
export function TearTabs({ tabs }: { tabs: Tab[] }) {
  const [torn, setTorn] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  const take = (t: Tab, e: MouseEvent<HTMLAnchorElement>) => {
    setTorn((s) => (s.includes(t.id) ? s : [...s, t.id]));
    if (!t.copy) return setMsg(`${t.label} opened in a new tab. The tab is yours to keep.`);
    if (!navigator.clipboard) return; // let the mailto link do its job
    e.preventDefault();
    const copy = t.copy;
    navigator.clipboard.writeText(copy).then(
      () => setMsg(`Copied ${copy}. No pressure.`),
      () => {
        window.location.href = t.href;
      },
    );
  };

  return (
    <>
      <ul className="tabs">
        {tabs.map((t) => (
          <li key={t.id} className="tab" data-torn={torn.includes(t.id) || undefined}>
            <a
              href={t.href}
              onClick={(e) => take(t, e)}
              {...(t.copy ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            >
              <span className="tab-paper">
                <span className="tab-txt">
                  <strong>{t.label}</strong>
                  <span>{t.value}</span>
                </span>
              </span>
              <span className="tab-stub" aria-hidden="true">
                Taken
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="flyer-foot">
        <p className="flyer-msg" role="status">
          {msg}
        </p>
        {torn.length ? (
          <button
            type="button"
            className="press-btn"
            onClick={() => {
              setTorn([]);
              setMsg("Fresh flyer. Same engineer.");
            }}
          >
            Print a fresh flyer
          </button>
        ) : null}
      </div>
    </>
  );
}
