"use client";

import { useRef, useEffect, useState, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { hero } from "@/lib/data";
import { useIntro } from "@/components/providers/IntroProvider";

const EASE:    [number, number, number, number] = [0.16, 1, 0.3, 1];
const PREMIUM: [number, number, number, number] = [0.76, 0, 0.24, 1];

// Fine film grain. Baked as a data-URI so it costs no request and never
// tiles visibly — flat black is what made the last pass feel empty.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

export function Hero() {
  const svkRef       = useRef<HTMLSpanElement>(null);

  const { skipIntro, svkInNav, introActive, landSvk, endIntro } = useIntro();

  // Intro geometry + phase flags
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [vp,  setVp]  = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const [draw,      setDraw]      = useState(false);
  const [expand,    setExpand]    = useState(false);
  const [revealed,  setRevealed]  = useState(false);
  const [finish,    setFinish]    = useState(false);
  const [introGone, setIntroGone] = useState(false);

  // `revealed` is driven by a timer chain that only starts once `box` is
  // measured off the intro's SVK span. If Hero mounts AFTER that span is gone,
  // `box` stays null, the chain never starts, and the hero sits invisible
  // forever. Two guards are needed to cover that:
  //   !introActive — the intro had fully finished before we mounted
  //   mountedLate  — SVK had ALREADY landed at our first render, covering the
  //                  window between landSvk and endIntro that the first misses.
  const [mountedLate] = useState(() => svkInNav);
  const shown = skipIntro || revealed || !introActive || mountedLate;

  // Measure the box around SVK (re-measure once fonts settle for a snug fit)
  useLayoutEffect(() => {
    if (skipIntro) return;
    const measure = () => {
      const el = svkRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const padX = 36, padY = 26;
      setBox({ x: r.left - padX, y: r.top - padY, w: r.width + padX * 2, h: r.height + padY * 2 });
      setVp({ w: window.innerWidth, h: window.innerHeight });
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
  }, [skipIntro]);

  // Choreography timeline — starts once the box is known
  useEffect(() => {
    if (skipIntro || !box) return;
    const timers = [
      setTimeout(() => setDraw(true),       250),
      setTimeout(() => setExpand(true),     780),
      setTimeout(() => landSvk(),          1120),
      setTimeout(() => setRevealed(true),  1360),
      setTimeout(() => setFinish(true),    1820),
      setTimeout(() => { setIntroGone(true); endIntro(); }, 2350),
    ];
    return () => timers.forEach(clearTimeout);
  }, [skipIntro, box, landSvk, endIntro]);

  /* ── Failsafe ─────────────────────────────────────────────────────────────
     The choreography above is a chain of setTimeouts, and browsers throttle
     those hard in backgrounded tabs — a page that loads hidden can stall
     mid-chain and leave the hero at opacity 0 indefinitely. It also stalls if
     `box` never measures. The hero being invisible is never an acceptable
     resting state, so force the end state if the intro hasn't landed on its
     own, and again the moment the tab becomes visible.
  ─────────────────────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (skipIntro || introGone) return;

    const complete = () => {
      setDraw(true); setExpand(true); setRevealed(true); setFinish(true);
      setIntroGone(true); landSvk(); endIntro();
    };
    // Only catch up on visibility if the intro is genuinely overdue — tabbing
    // away and back at 800ms should not truncate a healthy run.
    const started = performance.now();
    const onVisible = () => {
      if (document.visibilityState === "visible" && performance.now() - started > 2600) complete();
    };

    const t = window.setTimeout(complete, 4000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [skipIntro, introGone, landSvk, endIntro]);

  const perim = box ? 2 * (box.w + box.h) : 0;

  return (
    <section id="hero" style={{ height: "100vh" }}>
      <div className="relative h-screen overflow-hidden">

        {/* Vignette over the aurora — light in the middle, sealed at the edges */}
        <div aria-hidden className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(115% 85% at 50% 46%, rgba(12,12,11,0.66) 0%, rgba(12,12,11,0.90) 52%, rgba(6,6,6,0.99) 100%)",
        }} />
        {/* Grain */}
        <div aria-hidden className="absolute inset-0 pointer-events-none mix-blend-overlay"
             style={{ backgroundImage: GRAIN, opacity: 0.16 }} />

        {/* ── Intro (unchanged) ──────────────────────────────────────────── */}
        {!skipIntro && !expand && !introGone && (
          <div className="fixed inset-0" style={{ background: "#050505", zIndex: 59 }} aria-hidden />
        )}

        <AnimatePresence>
          {!skipIntro && !introGone && box && (
            <motion.svg
              key="intro-frame"
              className="fixed inset-0 pointer-events-none"
              width="100%" height="100%"
              style={{ zIndex: 60 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              aria-hidden
            >
              <defs>
                <mask id="introReveal">
                  <rect x={0} y={0} width={vp.w} height={vp.h} fill="white" />
                  {expand && (
                    <motion.rect
                      fill="black"
                      initial={{ x: box.x, y: box.y, width: box.w, height: box.h, rx: 16 }}
                      animate={{ x: 0, y: 0, width: vp.w, height: vp.h, rx: 0 }}
                      transition={{ duration: 0.6, ease: PREMIUM }}
                    />
                  )}
                </mask>
              </defs>
              <rect x={0} y={0} width={vp.w} height={vp.h} fill="#050505" mask="url(#introReveal)" />
              <motion.rect
                fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={1}
                strokeDasharray={expand ? undefined : perim}
                initial={{ x: box.x, y: box.y, width: box.w, height: box.h, rx: 16, strokeDashoffset: perim, opacity: 1 }}
                animate={{
                  x: expand ? 0 : box.x, y: expand ? 0 : box.y,
                  width: expand ? vp.w : box.w, height: expand ? vp.h : box.h,
                  rx: expand ? 0 : 16,
                  strokeDashoffset: draw ? 0 : perim,
                  opacity: finish ? 0 : 1,
                }}
                transition={{
                  strokeDashoffset: { duration: 0.45, ease: PREMIUM },
                  opacity:          { duration: 0.5,  ease: "easeInOut" },
                  default:          { duration: 0.6,  ease: PREMIUM },
                }}
              />
            </motion.svg>
          )}
        </AnimatePresence>

        {!skipIntro && !svkInNav && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center pointer-events-none">
            <motion.span
              ref={svkRef}
              layoutId="svk-logo"
              className="font-[family-name:var(--font-display)] select-none"
              style={{
                color: "var(--accent)", fontSize: "clamp(2.4rem,5.5vw,4rem)",
                fontWeight: 600, letterSpacing: "-0.01em", display: "inline-block",
              }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              SVK
            </motion.span>
          </div>
        )}

        {/* ── Centre: the name, light weight, lots of air ─────────────────── */}
        <motion.div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
        >
          <motion.h1
            className="font-[family-name:var(--font-sans)]"
            style={{
              fontWeight: 200,
              fontSize: "clamp(2.1rem,7.4vw,5.6rem)",
              letterSpacing: "-0.025em",
              lineHeight: 1.02,
              color: "var(--text)",
            }}
            initial={{ opacity: 0, filter: "blur(14px)", y: 12 }}
            animate={shown ? { opacity: 1, filter: "blur(0px)", y: 0 } : { opacity: 0, filter: "blur(14px)", y: 12 }}
            transition={{ duration: 1.1, delay: skipIntro ? 0 : 0.2, ease: EASE }}
          >
            {hero.name.first} {hero.name.last}
          </motion.h1>

          {/* Role line, directly under the name — Robin Louw's structure. Sits
              inside the lockup rather than stranded in a corner. */}
          <motion.p
            className="mt-4 md:mt-5 font-[family-name:var(--font-sans)]"
            style={{
              fontWeight: 200,
              fontSize: "clamp(0.95rem,2.1vw,1.55rem)",
              letterSpacing: "0.01em",
              color: "var(--text2)",
            }}
            initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
            animate={shown ? { opacity: 1, filter: "blur(0px)", y: 0 } : { opacity: 0, filter: "blur(8px)", y: 10 }}
            transition={{ duration: 0.9, delay: skipIntro ? 0 : 0.42, ease: EASE }}
          >
            {hero.pre}
          </motion.p>
        </motion.div>

        {/* Scroll cue — a hairline, not a word. Echoes the intro's drawn stroke
            and the Experience timeline, so it reads as the site's own language. */}
        <motion.div
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 bottom-9 md:bottom-11 z-10"
        >
          <motion.div
            className="relative overflow-hidden"
            style={{ width: 1, height: 52, background: "rgba(239,239,237,0.10)" }}
            initial={{ opacity: 0, scaleY: 0 }}
            animate={shown ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.9, delay: skipIntro ? 0 : 0.6, ease: PREMIUM }}
          >
            <motion.div
              className="absolute left-0 w-px"
              style={{ height: 18, background: "linear-gradient(to bottom, transparent, var(--accent), transparent)" }}
              animate={{ y: [-18, 52] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.5 }}
            />
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
