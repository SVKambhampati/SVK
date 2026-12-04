// One motion language for the whole site. Import these instead of inlining
// magic cubic-beziers so every animation shares the same feel.

type Cubic = [number, number, number, number];

/** Entrances — decelerate into place. The default for reveals. */
export const EASE_OUT: Cubic = [0.16, 1, 0.3, 1];
/** Symmetric transitions — hovers, state changes, returns. */
export const EASE_INOUT: Cubic = [0.65, 0, 0.35, 1];
/** Dramatic, weighted motion — the intro frame, big reveals. */
export const PREMIUM: Cubic = [0.76, 0, 0.24, 1];

/** Durations (seconds). Keep interactions in the 0.25–0.7s band. */
export const DUR = {
  fast:   0.25, // micro (hover, press)
  base:   0.4,  // standard transition
  slow:   0.6,  // reveals
  slower: 0.7,  // large / dramatic
} as const;

/** Stagger step between related elements. */
export const STAGGER = 0.06;
