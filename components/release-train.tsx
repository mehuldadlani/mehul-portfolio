"use client";

import { useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

type State = "idle" | "leaving" | "arriving" | "hotfix";

const REST = "PLATFORM 1 · RELEASE TRAIN · ON TIME";
const CARS = ["v48", "v49", "v50+"]; // the content says 50+ releases; nothing counts past it

const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/* "...and the release train behind them." The train gets a platform.
   Four presses cycle: depart, depart, last one today, hotfix. */
export function ReleaseTrain() {
  const [state, setState] = useState<State>("idle");
  const [board, setBoard] = useState(REST);
  const [press, setPress] = useState(0); // 0..3 within the cycle
  const [parked, setParked] = useState(true); // false after the last train of the day
  const busy = useRef(false);
  const guard = useRef(0);
  const hotfix = press === 3;

  useEffect(() => () => window.clearTimeout(guard.current), []);

  const settle = () => {
    window.clearTimeout(guard.current);
    busy.current = false;
    setState("idle");
  };

  const ship = () => {
    if (busy.current) return;
    busy.current = true;
    // if an animationend is ever missed, the platform still clears
    guard.current = window.setTimeout(settle, 2600);
    if (hotfix) {
      sound.play("ok");
      setBoard("HOTFIX DELIVERED OVER THE AIR");
      setState("hotfix");
    } else {
      sound.play("horn");
      setBoard(
        [
          `DEPARTED ${time.format(new Date())} IST · NO STORE REVIEW REQUIRED`,
          "NEXT TRAIN: WHEN CI IS GREEN",
          "THAT WAS THE LAST ONE TODAY.",
        ][press]
      );
      setState("leaving");
    }
    setPress((press + 1) % 4);
  };

  return (
    <div
      data-qa="train"
      data-state={state}
      className="train mt-16 grid items-center gap-x-6 gap-y-3 md:mt-24 lg:grid-cols-[minmax(0,26rem)_1fr_auto]"
    >
      <p
        data-qa="train-board"
        aria-live="polite"
        className="lcd flex min-h-11 items-center px-3 py-2 text-[0.9375rem] leading-tight"
      >
        {board}
      </p>

      <div className="train-track" aria-hidden>
        <div
          className="train-set"
          onAnimationEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            if (state === "hotfix") {
              setParked(true);
              setState("arriving");
            } else if (state === "leaving" && !hotfix) setState("arriving");
            else {
              // the last train of the day leaves the platform empty until the hotfix
              if (state === "leaving") setParked(false);
              settle();
            }
          }}
        >
          <div className="train-scale">
            {state === "hotfix" ? (
              <span className="train-car">hotfix</span>
            ) : !parked ? null : (
              <>
                {CARS.map((c) => (
                  <span key={c} className="train-car">
                    {c}
                  </span>
                ))}
                <span className="train-engine" />
              </>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        data-qa="train-btn"
        data-sfx="off"
        onClick={ship}
        className="btn w-full border-ink bg-ink !text-paper hover:opacity-85 lg:w-36"
      >
        {hotfix ? "Hotfix" : "Ship it"}
      </button>
    </div>
  );
}
