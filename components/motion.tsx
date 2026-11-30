import type { ReactNode } from "react";

/* ------------------------------------------------------------------
   Reveal — content is ALWAYS visible at rest. Browsers that support
   scroll-driven animations get a short rise as the block enters the
   viewport (see .reveal in globals.css); everyone else gets static
   content. No JS, no hydration dependency, no blank-page failure.
------------------------------------------------------------------ */
export function Reveal({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article" | "li";
}) {
  return <Tag className={`reveal ${className}`}>{children}</Tag>;
}
