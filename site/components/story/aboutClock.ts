// One clock for everything that changes in About (the photo, the song, the game and
// the film), so they all crossfade together. It only ticks while About is on screen,
// the tab is visible and motion is allowed.
import { useSyncExternalStore } from "react";

export const ABOUT_TICK_MS = 5000;

let tick = 0;
let timer = 0;
const listeners = new Set<() => void>();

const aboutVisible = () => {
  const el = document.getElementById("about");
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.bottom <= 0 || r.top >= innerHeight) return false;
  // In the staged layout About shares a scene that fades out; skip ticks while it's hidden.
  const s = getComputedStyle(el.querySelector(".about-copy .lead") ?? el);
  return s.visibility !== "hidden" && Number(s.opacity) > 0.5;
};

const step = () => {
  if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || !aboutVisible()) return;
  tick += 1;
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  if (!timer) timer = window.setInterval(step, ABOUT_TICK_MS);
  return () => {
    listeners.delete(l);
    if (!listeners.size) { window.clearInterval(timer); timer = 0; }
  };
};

/** The current About tick; use `tick % list.length` to pick what to show. */
export const useAboutTick = () => useSyncExternalStore(subscribe, () => tick, () => 0);
