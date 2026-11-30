/* Tiny window-event bus so server-rendered chrome can talk to the
   one client console (palette + toast) without a context provider. */

export const OPEN_PALETTE = "signal:palette";
export const TOAST = "signal:toast";
export const OPEN_RECEIPT = "signal:receipt";
export const SERVICE = "signal:service";
export const LCD_LOG = "signal:log";

export function openPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE));
}

export function openReceipt() {
  window.dispatchEvent(new Event(OPEN_RECEIPT));
}

/* One line for the LOG row of the hero readout. */
export function lcdLog(line: string) {
  window.dispatchEvent(new CustomEvent<string>(LCD_LOG, { detail: line }));
}

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(TOAST, { detail: message }));
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
