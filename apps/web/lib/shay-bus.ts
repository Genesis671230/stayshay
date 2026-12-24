/**
 * How any button opens a panel that isn't loaded yet. The panels (components/late.tsx) arrive after the page is ready;
 * a request made before that waits here and is delivered as soon as its panel starts listening.
 */
export type RidePlace = { id?: string; name: string; lat?: number; lng?: number };
type Panel = "shay:open" | "team:open" | "ride:open";
const ready = new Set<Panel>();
const waiting = new Map<Panel, unknown>();

export function openPanel(name: Panel, detail?: unknown) {
  if (ready.has(name)) return void window.dispatchEvent(new CustomEvent(name, { detail }));
  waiting.set(name, detail);
  window.dispatchEvent(new Event("panels:load"));
}
export function listenPanel(name: Panel, fn: (detail: unknown) => void): () => void {
  const on = (e: Event) => fn((e as CustomEvent).detail);
  window.addEventListener(name, on);
  ready.add(name);
  if (waiting.has(name)) {
    const d = waiting.get(name);
    waiting.delete(name);
    fn(d);
  }
  return () => {
    window.removeEventListener(name, on);
    ready.delete(name);
  };
}

/** Open Shay, optionally with a first message. */
export const openShay = (message?: string) => openPanel("shay:open", { message });
/** Open the search panel (AI chat inside). */
export const openHelp = () => openPanel("team:open");
/** Open Shay's ride planner, with either end already filled in. */
export const openRide = (d: { from?: RidePlace; to?: RidePlace; car?: string; src?: string } = {}) => openPanel("ride:open", d);
