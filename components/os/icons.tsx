/* Original MehulOS iconography. Flat tiles, one stroke weight, drawn by hand. */
import type { ReactNode } from "react";

export type AppId =
  | "about"
  | "experience"
  | "projects"
  | "photos"
  | "awards"
  | "mail"
  | "terminal"
  | "activity"
  | "trash"
  | "settings"
  | "bugsweeper";

const INK = "#1B1A17";
const BONE = "#FBF8F1";
const OXIDE = "#C8452C";
const MUSTARD = "#E8B23A";
const TEAL = "#1F5B57";

function Tile({ fill, children }: { fill: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false" className="tile">
      <rect x="1" y="1" width="46" height="46" rx="12" fill={fill} stroke={INK} strokeWidth="1.5" />
      <g fill="none" stroke={INK} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

export function AppIcon({ id }: { id: AppId | "resume" | "search" }) {
  switch (id) {
    case "about":
      return (
        <Tile fill={OXIDE}>
          <path d="M13 34V15l11 12 11-12v19" stroke={BONE} strokeWidth="4" />
        </Tile>
      );
    case "experience":
      return (
        <Tile fill={TEAL}>
          <path d="M19 18v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" stroke={BONE} />
          <rect x="11" y="18" width="26" height="18" rx="3" fill={BONE} />
          <path d="M11 26h26M22 26v3h4v-3" />
        </Tile>
      );
    case "projects":
      return (
        <Tile fill={MUSTARD}>
          <path
            d="M10 17a2 2 0 0 1 2-2h7l3 3h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z"
            fill={BONE}
          />
          <path d="M10 22h28" />
        </Tile>
      );
    case "photos":
      return (
        <Tile fill={BONE}>
          <path d="M9 39a30 30 0 0 1 30-30" stroke={OXIDE} strokeWidth="5" strokeLinecap="butt" />
          <path d="M9 39a21 21 0 0 1 21-21" stroke={MUSTARD} strokeWidth="5" strokeLinecap="butt" transform="translate(4 -4)" />
          <path d="M9 39a12 12 0 0 1 12-12" stroke={TEAL} strokeWidth="5" strokeLinecap="butt" transform="translate(8 -8)" />
        </Tile>
      );
    case "awards":
      return (
        <Tile fill={OXIDE}>
          <path d="M18 11l4 9M30 11l-4 9" stroke={BONE} strokeWidth="3" />
          <circle cx="24" cy="29" r="8.5" fill={MUSTARD} />
          <path d="M24 25v8M22 26.5l2-1.5" />
        </Tile>
      );
    case "mail":
      return (
        <Tile fill={INK}>
          <rect x="10" y="14" width="28" height="20" rx="3" fill={BONE} />
          <path d="M11 16.5l13 9.5 13-9.5" />
        </Tile>
      );
    case "resume":
      return (
        <Tile fill={BONE}>
          <path d="M15 9h13l6 6v24H15z" fill="#fff" />
          <path d="M28 9v6h6M19 21h10M19 26h10M19 31h6" />
          <circle cx="20.5" cy="15" r="2" fill={OXIDE} stroke="none" />
        </Tile>
      );
    case "terminal":
      return (
        <Tile fill={INK}>
          <path d="M13 17l8 7-8 7" stroke={MUSTARD} strokeWidth="2.5" />
          <path d="M25 32h10" stroke={BONE} strokeWidth="2.5" />
        </Tile>
      );
    case "activity":
      return (
        <Tile fill={BONE}>
          <path d="M9 26h7l3.5-9 6 16 4-10 2 3h7.5" stroke={OXIDE} strokeWidth="2.5" />
          <path d="M9 37h30" />
        </Tile>
      );
    case "search":
      return (
        <Tile fill={MUSTARD}>
          <circle cx="22" cy="22" r="8" fill={BONE} />
          <path d="M28 28l8 8" strokeWidth="3" />
        </Tile>
      );
    case "trash":
      return (
        <Tile fill="#DDD5C2">
          <path d="M15.5 17l1.6 20h13.8l1.6-20z" fill={BONE} />
          <path d="M12 17h24M20 17v-4h8v4M21 22l.6 10M27 22l-.6 10" />
        </Tile>
      );
    case "bugsweeper":
      return <BugFace />;
    case "settings":
      return (
        <Tile fill="#8FA7A2">
          <path d="M12 16h24M12 24h24M12 32h24" stroke={BONE} strokeWidth="2.5" />
          <circle cx="19" cy="16" r="3.2" fill={MUSTARD} />
          <circle cx="30" cy="24" r="3.2" fill={BONE} />
          <circle cx="22" cy="32" r="3.2" fill={OXIDE} />
        </Tile>
      );
  }
}

/* Bugsweeper: the dock icon, and the "new game" button in three moods */
export function BugFace({ mood = "ready" }: { mood?: "ready" | "won" | "lost" }) {
  if (mood === "won")
    return (
      <Tile fill={TEAL}>
        <path d="M13 25l8 8 14-17" stroke={BONE} strokeWidth="4" />
      </Tile>
    );
  return (
    <Tile fill={mood === "lost" ? OXIDE : BONE}>
      <g transform={mood === "lost" ? "rotate(180 24 24)" : undefined}>
        <path d="M21 12.5l-2.5-3.5M27 12.5l2.5-3.5M15.5 23l-5-3M15 28H9.5M16 33l-4.5 3.5M32.5 23l5-3M33 28h5.5M32 33l4.5 3.5" />
        <ellipse cx="24" cy="27" rx="9" ry="11" fill={mood === "lost" ? BONE : OXIDE} />
        <path d="M17.6 19a6.5 6.5 0 0 1 12.8 0z" fill={INK} />
        <path d="M24 19v19" />
        <g fill={INK} stroke="none">
          <circle cx="20" cy="26" r="1.7" />
          <circle cx="28" cy="26" r="1.7" />
          <circle cx="20.5" cy="32.5" r="1.7" />
          <circle cx="27.5" cy="32.5" r="1.7" />
        </g>
      </g>
    </Tile>
  );
}

/* menu-bar mark: the M */
export function MehulMark({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M3 16.5V4l7 8 7-8v12.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function BatteryLow() {
  return (
    <svg viewBox="0 0 28 14" width="26" height="13" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="24.5" y="4.5" width="2.5" height="5" rx="1.2" fill="currentColor" />
      <rect x="3" y="3" width="4" height="8" rx="1.6" fill="var(--accent)" />
    </svg>
  );
}

type GlyphName = "search" | "note" | "close" | "min" | "zoom" | "ext" | "copy" | "check" | "folder" | "doc" | "phone" | "trophy" | "chevron" | "bug" | "flag";

export function Glyph({ name, size = 14 }: { name: GlyphName; size?: number }) {
  const p: Record<GlyphName, ReactNode> = {
    search: (
      <>
        <circle cx="7" cy="7" r="4.2" />
        <path d="M10.2 10.2L14 14" />
      </>
    ),
    note: (
      <>
        <path d="M6 12V3.5l7-1.5v8.5" />
        <circle cx="4.2" cy="12" r="1.8" />
        <circle cx="11.2" cy="10.5" r="1.8" />
      </>
    ),
    close: <path d="M4 4l8 8M12 4l-8 8" />,
    min: <path d="M3.5 8h9" />,
    zoom: <path d="M4 9v3h3M12 7V4H9" />,
    ext: <path d="M6 4h6v6M12 4l-7.5 7.5" />,
    copy: (
      <>
        <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
        <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
      </>
    ),
    check: <path d="M3 8.5l3.2 3L13 4.5" />,
    folder: <path d="M2 4.5a1 1 0 0 1 1-1h3l1.5 1.5H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" />,
    doc: <path d="M4 2h5l3 3v9H4zM9 2v3h3" />,
    phone: (
      <>
        <rect x="4.5" y="1.5" width="7" height="13" rx="1.8" />
        <path d="M7 3.5h2" />
      </>
    ),
    trophy: <path d="M5 2.5h6v3.5a3 3 0 0 1-6 0zM5 4H2.8a2.2 2.2 0 0 0 2.4 2.6M11 4h2.2a2.2 2.2 0 0 1-2.4 2.6M8 9v3M5.5 13.5h5" />,
    chevron: <path d="M6 3.5L10.5 8 6 12.5" />,
    bug: (
      <>
        <ellipse cx="8" cy="9.2" rx="3.3" ry="4" fill="currentColor" />
        <path d="M6.8 4.2L5.8 2.6M9.2 4.2l1-1.6M4.6 7.4L2.6 6.2M4.4 9.6H2.2M4.8 11.8L3 13.2M11.4 7.4l2-1.2M11.6 9.6h2.2M11.2 11.8l1.8 1.4" />
      </>
    ),
    flag: <path d="M4.5 14V2.5M4.5 3h7.5l-2 2.6 2 2.6H4.5z" fill="currentColor" />,
  };
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {p[name]}
    </svg>
  );
}
