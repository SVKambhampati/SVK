import type Lenis from "lenis";

// Decoupled holder for the active Lenis instance so the (interactive-only)
// GSAP integration can sync with it WITHOUT importing GSAP into Classic.
let current: Lenis | null = null;
const subscribers = new Set<(l: Lenis | null) => void>();

export function publishLenis(instance: Lenis | null) {
  current = instance;
  subscribers.forEach((fn) => fn(instance));
}

/** Subscribe to the current (and future) Lenis instance. Fires immediately. */
export function subscribeLenis(cb: (l: Lenis | null) => void): () => void {
  subscribers.add(cb);
  cb(current);
  return () => { subscribers.delete(cb); };
}
