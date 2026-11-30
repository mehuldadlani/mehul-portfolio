import type { ReactNode } from "react";

/* external-link arrow; drawn, because Archivo's Latin subset has no ↗ */
export function Out() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2 10 10 2M3.5 2H10v6.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Strip({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <div className="strip">
      {left}
      {right ? <p>{right}</p> : null}
    </div>
  );
}

export function Stack({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="stack" aria-label="Stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

/* "A · B" in content.ts reads as "A, B" here */
export const commas = (s: string) => s.replace(/\s·\s/g, ", ");
