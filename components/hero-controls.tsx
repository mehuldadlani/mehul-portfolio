"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Knob } from "@/components/knob";
import { NOMINAL } from "@/components/lcd-log";
import { lcdLog } from "@/lib/bus";
import { sound } from "@/lib/sound";

const MIN = 200;
const MAX = 800;

/* What the LOG row says when the dial is forced past an end stop.
   Jokes are about the dial and the font, never a claim about Mehul. */
const TOP = [
  "THAT IS ALL THE FONT THERE IS",
  "800 IS THE MAX. I CHECKED",
  "FINE. 801",
  "DIAL RATED FOR 800. YOU ARE NOT INSURED",
];
const BOTTOM = ["ANY THINNER AND IT IS A HAIRLINE", "200. THE NAME IS ON A DIET"];
const FAKE = 2; // index of "FINE. 801"

/* The faceplate under the readout: a dial that sets the weight of the
   name (the display face is variable, 200 to 800) and the sound switch. */
export function HeroControls({ targetId }: { targetId: string }) {
  const [weight, setWeight] = useState(MAX);
  const [fake, setFake] = useState(false); // readout shows 801 for a moment
  const on = useSyncExternalStore(sound.subscribe, sound.getSnapshot, sound.getServerSnapshot);
  const count = useRef({ top: 0, bottom: 0 });
  const timers = useRef<number[]>([]);

  useEffect(() => {
    document.getElementById(targetId)?.style.setProperty("--wght", String(weight));
  }, [targetId, weight]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const overTravel = (dir: 1 | -1) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    const later = (fn: () => void, ms: number) => window.setTimeout(fn, ms);
    const c = count.current;
    let line: string;
    let kidding = false;
    if (dir === 1) {
      // in order, then loop from the third line
      const i = c.top < TOP.length ? c.top : FAKE + ((c.top - FAKE) % (TOP.length - FAKE));
      c.top += 1;
      line = TOP[i];
      kidding = i === FAKE;
    } else {
      line = BOTTOM[c.bottom % BOTTOM.length];
      c.bottom += 1;
    }

    const name = document.getElementById(targetId);
    if (name) {
      name.removeAttribute("data-thunk");
      void name.offsetWidth; // restart the drop if it is still settling
      name.setAttribute("data-thunk", "");
    }
    sound.play("thunk");
    lcdLog(line);
    setFake(kidding);
    timers.current = [
      later(() => name?.removeAttribute("data-thunk"), 420),
      later(() => lcdLog(NOMINAL), 4000),
      ...(kidding
        ? [
            later(() => {
              setFake(false);
              lcdLog("JUST KIDDING");
            }, 900),
          ]
        : []),
    ];
  };

  return (
    <div className="flex min-w-0 items-center gap-4 px-4 py-3 sm:gap-5 sm:px-5">
      <Knob
        label="Name weight"
        min={MIN}
        max={MAX}
        step={50}
        value={weight}
        onChange={(v) => {
          setFake(false);
          setWeight(v);
        }}
        onOverTravel={overTravel}
      />
      <div className="grid min-w-0 flex-1 gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[0.9375rem] font-semibold text-fg">Weight</span>
          <output className="dot text-xl leading-none text-signal">{fake ? MAX + 1 : weight}</output>
        </div>
        <div className="h-px bg-line" />
        <div className="flex items-center justify-between gap-3">
          <span id="hero-sound-label" className="text-[0.9375rem] font-semibold text-fg">
            Sound
            <span className="ml-2 font-normal text-muted">{on ? "on" : "off"}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby="hero-sound-label"
            data-sfx="off"
            className="switch"
            onClick={() => sound.toggle()}
          />
        </div>
      </div>
    </div>
  );
}
