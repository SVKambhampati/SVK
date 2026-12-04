"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import { useIntro } from "@/components/providers/IntroProvider";
import { publishLenis } from "@/lib/lenis";

export function SmoothScroll() {
  const { introActive } = useIntro();
  const lenisRef = useRef<Lenis | null>(null);

  // Always start the site from the top — never restore a mid-page scroll
  // position on refresh (that made the intro reveal the wrong section).
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    publishLenis(lenis); // expose to the interactive-only GSAP integration
    lenis.scrollTo(0, { immediate: true });

    // Dev-only handle so the scroll-driven stages can be driven from the
    // console (or an automated browser) without synthesizing wheel events.
    if (process.env.NODE_ENV === "development") {
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }

    let raf: number;
    function loop(time: number) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
      publishLenis(null);
    };
  }, []);

  // Lock scrolling while the intro plays, release when it finishes
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (introActive) lenis.stop();
    else lenis.start();
  }, [introActive]);

  return null;
}
