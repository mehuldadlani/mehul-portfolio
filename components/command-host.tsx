"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_EVENT } from "./command-button";

const Command = dynamic(() => import("./command").then((m) => m.Command), { ssr: false });

export function CommandHost() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLoaded(true);
        setOpen((v) => !v);
      }
    };
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return loaded ? <Command open={open} onClose={() => setOpen(false)} /> : null;
}
