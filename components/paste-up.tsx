"use client";

import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";

export type Bill = { a: string; b: string };
export type GameProps = {
  bills: Bill[];
  onScore: (n: number) => void;
  onOver: (n: number) => void;
  onQuit: () => void;
};

const KEY = "pasteup-best";
/* the wall at rest: four posters up, a fifth on its way in */
const REST = [
  { x: 27, w: 44 },
  { x: 30, w: 41 },
  { x: 30, w: 38 },
  { x: 33, w: 35 },
];

export const vars = (v: Record<string, number>) => v as unknown as CSSProperties;

/* The type on a poster, run four times so a trimmed one still has some.
   It is generated content on boxless spans: nothing here has a layout box
   wider than the poster it is printed on. */
export function Print({ bill }: { bill: Bill }) {
  return (
    <span className="pu-print">
      {[0, 1, 2, 3].map((k) => (
        <span key={k} data-a={bill.a} data-b={bill.b} />
      ))}
    </span>
  );
}

export function Stencil() {
  return (
    <span className="d d-c pu-stencil" aria-hidden="true">
      Post no
      <br />
      bills
    </span>
  );
}

/* Paste-up, the footer game. This shell is the static panel; the game
   itself (components/paste-up-game.tsx) loads on the first press. */
export function PasteUp({ bills }: { bills: Bill[] }) {
  const [Game, setGame] = useState<ComponentType<GameProps> | null>(null);
  const [on, setOn] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [msg, setMsg] = useState("");
  const wall = useRef<HTMLButtonElement>(null);
  const was = useRef(false);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(KEY)) || 0);
    } catch {}
  }, []);

  // after Esc the game's wall is gone; hand focus to the one at rest
  useEffect(() => {
    if (was.current && !on && (!document.activeElement || document.activeElement === document.body))
      wall.current?.focus({ preventScroll: true });
    was.current = on;
  }, [on]);

  const start = () => {
    setOn(true);
    setScore(0);
    setMsg("");
    if (!Game) import("./paste-up-game").then((m) => setGame(() => m.PasteUpGame));
  };
  const quit = () => {
    setOn(false);
    setMsg("");
  };
  const over = (n: number) => {
    const top = n > best;
    if (top) {
      setBest(n);
      try {
        localStorage.setItem(KEY, String(n));
      } catch {}
    }
    setMsg(
      n === 0
        ? "Game over. Nothing pasted: that one missed the wall."
        : `Game over. ${n} pasted, ${top ? "a new best" : `best is ${best}`}.`,
    );
  };

  return (
    <div className="pu grid">
      <div className="pu-side">
        <h3 className="d d-c pu-h">Paste-up</h3>
        <p className="pu-p" id="pu-how">
          A poster slides across the wall. Tap, or press Space, to paste it on the stack. Overhang gets trimmed. Miss
          the stack and it is over. Esc quits.
        </p>
        <noscript>
          <p className="note">The game needs JavaScript. The wall is fine to look at without it.</p>
        </noscript>
        <div className="pu-row">
          <button type="button" className="press-btn solid js-only" onClick={on ? quit : start}>
            {on ? "Quit" : "Paste a poster"}
          </button>
          <p className="pu-score">
            <span>
              <b className="d d-c">{score}</b> pasted
            </span>
            <span>
              <b className="d d-c">{best}</b> best
            </span>
          </p>
        </div>
        <p className="pu-msg" role="status">
          {msg}
          {msg ? <span className="sr-only"> Bill posters will be prosecuted.</span> : null}
        </p>
      </div>

      {on && Game ? (
        <Game bills={bills} onScore={setScore} onOver={over} onQuit={quit} />
      ) : (
        <button
          ref={wall}
          type="button"
          className="pu-wall"
          aria-label="Paste-up, a poster stacking game. Press to play."
          aria-describedby="pu-how"
          onClick={start}
        >
          <Stencil />
          <span className="pu-chip js-only">{on ? "Mixing the paste" : "Tap or press Space to play"}</span>
          <span className="pu-stack" aria-hidden="true">
            {REST.map((s, r) => (
              <span key={r} className="pu-slab" data-tone={r % 2} style={vars({ "--x": s.x, "--w": s.w, "--r": r })}>
                <Print bill={bills[r % bills.length]} />
              </span>
            ))}
            <span className="pu-slab pu-mover" data-tone={0} style={{ ...vars({ "--w": 35, "--r": 4 }), translate: "52cqw 0" }}>
              <Print bill={bills[4 % bills.length]} />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
