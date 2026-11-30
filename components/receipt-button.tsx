"use client";

import { useSyncExternalStore } from "react";
import { openReceipt } from "@/lib/bus";

const never = () => () => {};

/* Opens the 30-second receipt. Needs JS, so it stays hidden until hydrated. */
export function ReceiptButton({ className }: { className: string }) {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false
  );
  return (
    <button
      type="button"
      hidden={!ready}
      data-qa="receipt-open"
      data-sfx="off"
      aria-keyshortcuts="Q"
      onClick={openReceipt}
      className={`cursor-pointer ${className}`}
    >
      30-second version
    </button>
  );
}
