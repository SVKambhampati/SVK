"use client";

import { createContext, useContext, useState, useCallback, useSyncExternalStore } from "react";
import { LayoutGroup } from "framer-motion";

type IntroCtx = {
  /** Intro decided to skip (reduced motion). */
  skipIntro: boolean;
  /** The nav should now show its logo (SVK has landed / intro is bypassed). */
  svkInNav: boolean;
  /** The intro is still playing — scrolling should stay locked. */
  introActive: boolean;
  /** Called at Phase 5 — hands SVK off to the nav via shared layout. */
  landSvk: () => void;
  /** Called when the intro finishes — unlocks scrolling. */
  endIntro: () => void;
};

const Ctx = createContext<IntroCtx | null>(null);

export function useIntro(): IntroCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useIntro must be used within IntroProvider");
  return ctx;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function IntroProvider({ children }: { children: React.ReactNode }) {
  // Read the media query as an external store and DERIVE the three flags from
  // it. Mirroring it into three useStates is what forced a setState inside an
  // effect — and left a window where the flags disagreed with the query.
  const prefersReduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

  const [svkLanded,  setSvkLanded]  = useState(false);
  const [introEnded, setIntroEnded] = useState(false);

  // Intro plays on every load. Only reduced-motion users skip it.
  const skipIntro   = prefersReduced;
  const svkInNav    = prefersReduced || svkLanded;   // nav logo present immediately
  const introActive = !prefersReduced && !introEnded; // nothing to lock if skipped

  const landSvk  = useCallback(() => setSvkLanded(true), []);
  const endIntro = useCallback(() => setIntroEnded(true), []);

  return (
    <Ctx.Provider value={{ skipIntro, svkInNav, introActive, landSvk, endIntro }}>
      <LayoutGroup>{children}</LayoutGroup>
    </Ctx.Provider>
  );
}
