"use client";

import { useRef, useState } from "react";
import { DitherShader, type ShaderMode } from "./dither-shader";
import { CELLS, INKS, LEVELS, resetPlate, setPlate } from "@/lib/plate";
import { usePlate } from "@/lib/use-plate";

const MODE: Record<ShaderMode, string> = { live: "30 FPS", still: "STILL", poster: "POSTER" };

export function Plate() {
  const plate = usePlate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<ShaderMode>("live");
  const ink = INKS[plate.ink];

  function save() {
    const c = canvasRef.current;
    if (!c || mode === "poster") return;
    // upscale so the saved file keeps hard 4px cells
    const k = 4;
    const out = document.createElement("canvas");
    out.width = c.width * k;
    out.height = c.height * k;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, 0, 0, out.width, out.height);
    out.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `plate-${ink.id}-${plate.levels}l.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  }

  return (
    <div className="lift w-full">
      <div className="face plate-frame min-w-0">
        <div className="plate-bar">
          <span>ASCII_DITHER // FBM_WARP</span>
          <span data-shader-mode>{MODE[mode]}</span>
        </div>
        <div className="plate-view">
          <div className="poster" aria-hidden>
            <i />
            <i />
            <i />
          </div>
          <DitherShader canvasRef={canvasRef} onMode={setMode} />
          <div className="plate-cover" aria-hidden>
            <div className="ramp ramp-up" />
            <div />
          </div>
        </div>
        <div className="plate-bar">
          <span>SHADER_OUTPUT · 0x10</span>
          <span>
            {ink.name.toUpperCase()}, {plate.levels} LEVELS
          </span>
        </div>

        <form
          className="js-only no-print rule"
          aria-label="Shader controls"
          onSubmit={(e) => e.preventDefault()}
        >
          <fieldset className="ctl">
            <legend className="sr-only">Ink</legend>
            <span className="ctl-label" aria-hidden>
              Ink
            </span>
            <div className="seg">
              {INKS.map((k, i) => (
                <label key={k.id}>
                  <input
                    type="radio"
                    name="ink"
                    checked={plate.ink === i}
                    onChange={() => setPlate({ ink: i })}
                  />
                  <span className="swatch" aria-hidden>
                    <i style={{ background: k.c0 }} />
                    <i style={{ background: k.c1 }} />
                    <i style={{ background: k.c2 }} />
                  </span>
                  {k.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="rule-thin grid sm:grid-cols-2">
            <fieldset className="ctl">
              <legend className="sr-only">Levels</legend>
              <span className="ctl-label" aria-hidden>
                Levels
              </span>
              <div className="seg">
                {LEVELS.map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="levels"
                      checked={plate.levels === n}
                      onChange={() => setPlate({ levels: n })}
                    />
                    {n}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="ctl">
              <legend className="sr-only">Dot size</legend>
              <span className="ctl-label" aria-hidden>
                Dot
              </span>
              <div className="seg">
                {CELLS.map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="cell"
                      checked={plate.cell === n}
                      onChange={() => setPlate({ cell: n })}
                    />
                    {n}px
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="ctl rule-thin">
            <label className="ctl-label" htmlFor="warp">
              Warp
            </label>
            <div className="flex items-center gap-3">
              <input
                id="warp"
                className="slider"
                type="range"
                min={0}
                max={6}
                step={0.25}
                value={plate.warp}
                onChange={(e) => setPlate({ warp: Number(e.target.value) })}
              />
              <output htmlFor="warp" className="ctl-label w-9 text-right tabular-nums">
                {plate.warp.toFixed(2)}
              </output>
            </div>
          </div>
          <div className="rule-thin flex flex-wrap justify-between gap-1 px-[0.6rem] py-[0.45rem]">
            <div className="seg">
              <label>
                <input
                  type="checkbox"
                  checked={plate.negative}
                  onChange={(e) => setPlate({ negative: e.target.checked })}
                />
                Negative
              </label>
            </div>
            <div className="seg">
              <button type="button" className="segb" onClick={save} disabled={mode === "poster"}>
                Save frame
              </button>
              <button type="button" className="segb" onClick={resetPlate}>
                Reset
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
