/* The reviewer's red pen. Notes are real text in the flow, hidden until markup
   is on, so they can never sit on top of anything. Marks are drawn inside the
   element they mark and nowhere else. */

type Kind = "circle" | "wavy" | "underline" | "arrow" | "tick" | "cloud";

const PATHS: Record<Exclude<Kind, "cloud">, { box: string; d: string }> = {
  circle: { box: "0 0 100 100", d: "M52 6C20 2 2 22 4 50c2 32 26 47 52 45 28-2 43-23 40-49C93 18 70 3 40 8" },
  wavy: { box: "0 0 100 10", d: "M1 6q6.5-5 13 0t14 0 14 0 14 0 14 0 14 0 14-1" },
  underline: { box: "0 0 100 10", d: "M1 4c29-3 69 3 98-1M7 8.5c33-2 60 1 84-1" },
  arrow: { box: "0 0 44 15", d: "M42 13C30 14 14 12 8 3M2 9l6-7 7 5" },
  tick: { box: "0 0 100 100", d: "M6 56l28 34L94 8" },
};

export function Mark({ kind, className = "" }: { kind: Kind; className?: string }) {
  if (kind === "cloud")
    return (
      <span data-qa="mark" aria-hidden className={`mark mark-cloud ${className}`}>
        <i />
        <i />
        <i />
        <i />
      </span>
    );
  const { box, d } = PATHS[kind];
  return (
    <svg data-qa="mark" aria-hidden className={`mark mark-${kind} ${className}`} viewBox={box} preserveAspectRatio={kind === "arrow" ? undefined : "none"}>
      <path d={d} />
    </svg>
  );
}

/* wraps the exact words or figure being marked */
export function Marked({ kind, children, className = "" }: { kind: Kind; children: React.ReactNode; className?: string }) {
  return (
    <span className={`marked ${className}`}>
      {children}
      <Mark kind={kind} />
    </span>
  );
}

/* splits text around a phrase and marks the phrase; plain text if it is not there */
export function markPhrase(text: string, phrase: string, kind: Kind) {
  const i = text.indexOf(phrase);
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <Marked kind={kind}>{phrase}</Marked>
      {text.slice(i + phrase.length)}
    </>
  );
}

export function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span data-qa="note" className={`note ${className}`}>
      <span className="sr-only">Reviewer&rsquo;s note: </span>
      {children}
    </span>
  );
}
