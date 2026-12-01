import { ATLAS_H, ATLAS_W, atlasDots, atlasPins, placeName, type Place } from "@/lib/atlas";

/* Dot-matrix India with a lit pin per place. Names show on hover or
   keyboard focus (CSS only) and are also written out underneath. */
export function Atlas({ places }: { places: Place[] }) {
  const pins = atlasPins(places);
  const here = placeName(places[places.length - 1]);
  const line = pins.map((p) => `${p.x} ${p.y}`).join("L");
  return (
    <figure className="faceplate theme-device p-2" data-qa="atlas">
      <div className="lcd p-3">
        <svg
          viewBox={`-6 -6 ${ATLAS_W + 12} ${ATLAS_H + 12}`}
          role="img"
          aria-label={`Dot-matrix map of India with pins on ${pins.map((p) => p.name).join(", ") || "no places"}`}
          className="atlas mx-auto block h-auto w-full max-w-[26rem]"
        >
          <path d={atlasDots()} className="atlas-dots" />
          {pins.length > 1 && <path d={`M${line}`} className="atlas-route" />}
          {pins.map((p, i) => {
            const left = p.x > ATLAS_W * 0.6;
            return (
              <g key={`${p.name}-${i}`} className="atlas-pin" tabIndex={0} aria-label={p.name}>
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={p.name === here ? 5.5 : 4} className="atlas-lamp" />
                <text x={p.x + (left ? -10 : 10)} y={p.y + 4.5} textAnchor={left ? "end" : "start"}>
                  {p.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="px-2 pb-1.5 pt-3 text-[0.9375rem] text-muted">
        <span className="font-semibold text-fg">{here}</span>, based here now.
        {pins.length < places.length && " Places off this map are in the route above."}
      </figcaption>
    </figure>
  );
}
