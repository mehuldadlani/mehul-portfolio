import type { ReactNode } from "react";

export function SectionHead({
  title,
  aside,
  id,
}: {
  title: string;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-14">
      <h2
        id={id}
        className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-medium leading-none tracking-[-0.02em] text-ink"
      >
        {title}
      </h2>
      {aside && <div className="font-mono text-[12px] text-muted">{aside}</div>}
    </div>
  );
}
