"use client";

import { createContext, useContext } from "react";
import type { AppId } from "./icons";

export type Pos = { x: number; y: number };

export type Os = {
  order: AppId[];
  min: AppId[];
  zoomed: AppId[];
  pos: Partial<Record<AppId, Pos>>;
  focused: AppId | null;
  open: (id: AppId) => void;
  close: (id: AppId) => void;
  minimize: (id: AppId) => void;
  toggleZoom: (id: AppId) => void;
  focus: (id: AppId) => void;
  move: (id: AppId, p: Pos) => void;
};

export const OsContext = createContext<Os | null>(null);

export function useOs(): Os {
  const os = useContext(OsContext);
  if (!os) throw new Error("useOs outside <Desktop>");
  return os;
}

export const APPS: Record<AppId, { title: string; label: string }> = {
  about: { title: "About This Mehul", label: "About" },
  experience: { title: "System Report: Experience", label: "Experience" },
  projects: { title: "Projects", label: "Projects" },
  photos: { title: "Photos: Klydo", label: "Photos" },
  awards: { title: "Achievements: Awards", label: "Awards" },
  mail: { title: "Mail: New message", label: "Mail" },
  terminal: { title: "Terminal", label: "Terminal" },
  trash: { title: "Trash", label: "Trash" },
  settings: { title: "System Settings", label: "Settings" },
};

export const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;

/* A button that opens an app. Renders as a link to the section so it still
   works as an in-page anchor before hydration and with JS off. */
export function OpenApp({
  app,
  className,
  children,
}: {
  app: AppId;
  className?: string;
  children: React.ReactNode;
}) {
  const os = useOs();
  return (
    <a
      href={`#${app}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        os.open(app);
      }}
    >
      {children}
    </a>
  );
}
