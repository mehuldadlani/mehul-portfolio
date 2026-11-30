"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Knob } from "@/components/knob";
import { sound } from "@/lib/sound";

const MIN = 200;
const MAX = 800;

/* The faceplate under the readout: a dial that sets the weight of the
   name (the display face is variable, 200 to 800) and the sound switch. */
export function HeroControls({ targetId }: { targetId: string }) {
  const [weight, setWeight] = useState(MAX);
  const on = useSyncExternalStore(sound.subscribe, sound.getSnapshot, sound.getServerSnapshot);

  useEffect(() => {
    document.getElementById(targetId)?.style.setProperty("--wght", String(weight));
  }, [targetId, weight]);

  return (
    <div className="flex min-w-0 items-center gap-4 px-4 py-3 sm:gap-5 sm:px-5">
      <Knob
        label="Name weight"
        min={MIN}
        max={MAX}
        step={50}
        value={weight}
        onChange={setWeight}
      />
      <div className="grid min-w-0 flex-1 gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[0.9375rem] font-semibold text-fg">Weight</span>
          <output className="dot text-xl leading-none text-signal">{weight}</output>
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
