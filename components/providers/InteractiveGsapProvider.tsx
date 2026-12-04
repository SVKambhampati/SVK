"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type Lenis from "lenis";
import { useExperienceMode } from "@/components/providers/ExperienceModeProvider";
import { subscribeLenis } from "@/lib/lenis";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GsapLib = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ScrollTriggerLib = any;

type Ctx = {
  gsap: GsapLib | null;
  ScrollTrigger: ScrollTriggerLib | null;
  /** True once GSAP + ScrollTrigger are loaded, registered, and Lenis-synced. */
  ready: boolean;
};

const InteractiveGsapContext = createContext<Ctx>({ gsap: null, ScrollTrigger: null, ready: false });

export function useInteractiveGsap(): Ctx {
  return useContext(InteractiveGsapContext);
}

/**
 * Loads GSAP + ScrollTrigger ONLY in interactive mode (dynamic import, so
 * Classic never ships GSAP), registers the plugin once, and bridges Lenis →
 * ScrollTrigger. On leaving interactive mode it removes the Lenis listener and
 * kills every ScrollTrigger — no orphan triggers, no persistent listeners.
 */
export function InteractiveGsapProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useExperienceMode();
  const [libs, setLibs] = useState<{ gsap: GsapLib; ScrollTrigger: ScrollTriggerLib } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (mode !== "interactive") return;

    let cancelled = false;
    let boundLenis: Lenis | null = null;
    let unsubLenis: () => void = () => {};
    let ST: ScrollTriggerLib | null = null;
    const update = () => ST?.update();

    (async () => {
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      if (cancelled) return;

      const gsap = gsapMod.gsap ?? gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger ?? stMod.default;
      gsap.registerPlugin(ScrollTrigger);
      ST = ScrollTrigger;

      // Bridge Lenis smooth scroll → ScrollTrigger (done once, here only).
      unsubLenis = subscribeLenis((lenis) => {
        if (boundLenis) boundLenis.off("scroll", update);
        boundLenis = lenis;
        if (lenis) lenis.on("scroll", update);
      });

      setLibs({ gsap, ScrollTrigger });
      setReady(true);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    })();

    return () => {
      cancelled = true;
      unsubLenis();
      if (boundLenis) boundLenis.off("scroll", update);
      if (ST) ST.getAll().forEach((t: { kill: () => void }) => t.kill());
      setReady(false);
      setLibs(null);
    };
  }, [mode]);

  return (
    <InteractiveGsapContext.Provider value={{ gsap: libs?.gsap ?? null, ScrollTrigger: libs?.ScrollTrigger ?? null, ready }}>
      {children}
    </InteractiveGsapContext.Provider>
  );
}
