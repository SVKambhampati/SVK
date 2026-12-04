"use client";

import { useRef, useLayoutEffect, useSyncExternalStore } from "react";
import { useInView, useReducedMotion, motion } from "framer-motion";
import { projects, capabilities, experience, type ProjectCard } from "@/lib/data";
import { WordReveal } from "@/components/scroll/WordReveal";
import { FadeUp } from "@/components/scroll/FadeUp";
import { GlassCard } from "@/components/ui/GlassCard";
import { useExperienceMode } from "@/components/providers/ExperienceModeProvider";
import { useInteractiveGsap } from "@/components/providers/InteractiveGsapProvider";

const SPRING: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PROJECT_ACCENTS: [number, number, number][] = [
  [59, 130, 246], [167, 139, 250], [34, 211, 238], [201, 169, 110], [45, 212, 191], [56, 189, 248],
];

// Vertical distance between career stations, as a fraction of the viewport.
// Under 0.5 so the previous and next destination stay on screen — the path has
// to be visible for the travel to read as travel.
const STATION_VH = 0.46;

// Shared decision: the merged stage runs only in full interactive (not touch /
// reduced-motion). Skills.tsx uses the same test to render null when merged.
const COARSE = "(pointer: coarse)";
const subscribeCoarse = (onChange: () => void) => {
  const mq = window.matchMedia(COARSE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

export function useMergedStage() {
  const { mode } = useExperienceMode();
  const reduced = useReducedMotion();
  // SSR renders the non-touch answer; the client corrects it on hydration.
  const isTouch = useSyncExternalStore(
    subscribeCoarse,
    () => window.matchMedia(COARSE).matches,
    () => false,
  );
  return mode === "interactive" && !reduced && !isTouch;
}

export function Projects() {
  const merged = useMergedStage();
  return merged ? <MergedStage /> : <ProjectsClassic />;
}

/* ── Merged Projects + Skills: one pinned stage, one master timeline ───────
   No section seam: Projects and Skills live on the SAME pinned stage. Scroll
   scrubs one timeline — projects crossfade, then recede into depth as the
   Skills entry emerges forward in place, then the filmstrip scrubs across.
─────────────────────────────────────────────────────────────────────────── */

function MergedStage() {
  const { gsap, ScrollTrigger, ready } = useInteractiveGsap();

  const sectionRef   = useRef<HTMLElement>(null);
  const expLayerRef  = useRef<HTMLDivElement>(null);
  const expTrackRef  = useRef<HTMLDivElement>(null);
  const lineRef      = useRef<HTMLDivElement>(null);
  const projLayerRef = useRef<HTMLDivElement>(null);
  const skLayerRef    = useRef<HTMLDivElement>(null);
  const trackRef     = useRef<HTMLDivElement>(null);
  const bloomRef     = useRef<HTMLDivElement>(null);
  const panelRefs    = useRef<(HTMLDivElement | null)[]>([]);
  const indexRef     = useRef<HTMLDivElement>(null);
  const idxRefs      = useRef<(HTMLSpanElement | null)[]>([]);

  const expCount  = experience.length;
  const projCount = projects.length;
  const skPanels  = capabilities.length + 2; // entry + chapters + overview

  useLayoutEffect(() => {
    if (!ready || !gsap || !ScrollTrigger) return;
    const section = sectionRef.current, track = trackRef.current;
    const expLayer = expLayerRef.current, expTrack = expTrackRef.current;
    const projLayer = projLayerRef.current, skLayer = skLayerRef.current;
    if (!section || !track || !expLayer || !expTrack || !projLayer || !skLayer) return;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      const bloom = bloomRef.current;

      // ── timeline unit layout ────────────────────────────────────────────
      // NOTE: nothing may be scheduled at a negative position. GSAP cannot hold
      // timeline content before zero, so a negative insert shifts the WHOLE
      // master timeline and desyncs every reveal from the travel that centers
      // it. EXP_LEAD is the arrival beat that buys station 0 its entrance room.
      const EXP_LEAD    = 0.9;                     // empty screen; the line draws itself
      const EXP_GAP     = 1.35;                    // scroll units between stations
      const expCenter   = (i: number) => EXP_LEAD + i * EXP_GAP;
      const EXP_END     = expCenter(expCount - 1);
      const EXP_HANDOFF = EXP_END + 0.9;           // experience → projects (push-through)
      const PROJ_START  = EXP_HANDOFF + 1;
      const PROJ_GAP    = 1.2;                     // dwell per project panel
      const projAt      = (k: number) => PROJ_START + k * PROJ_GAP;
      const PROJ_HANDOFF = projAt(projCount - 1) + 0.9; // projects → skills (distill & bloom)
      const SK_START    = PROJ_HANDOFF + 1.2;
      const totalUnits  = SK_START + (skPanels - 1) + 0.5;

      // ── initial states ──────────────────────────────────────────────────
      gsap.set(expLayer,  { opacity: 1, transformOrigin: "50% 50%" });
      gsap.set(projLayer, { opacity: 0, scale: 1, transformOrigin: "50% 50%" });
      gsap.set(skLayer,   { opacity: 0, scale: 1.1, filter: "blur(20px)", transformOrigin: "50% 50%" });
      if (bloom) gsap.set(bloom, { opacity: 0, scale: 0.2 });
      if (indexRef.current) gsap.set(indexRef.current, { opacity: 0 });
      idxRefs.current.forEach((el) => { if (el) gsap.set(el, { opacity: 0.3 }); });
      panelRefs.current.forEach((p, i) => { if (p) gsap.set(p, { opacity: i === 0 ? 1 : 0 }); });
      const expNodes: Element[] = q("[data-expnode]");
      expNodes.forEach((node) => {
        const nq = gsap.utils.selector(node);
        // Resting state = a destination on the path: dim, soft, but present.
        gsap.set(nq(".exp-head"),   { opacity: 0.26, filter: "blur(1.5px)" });
        gsap.set(nq(".exp-detail"), { opacity: 0, y: 8, filter: "blur(6px)" });
        gsap.set(nq(".exp-dot"),    { boxShadow: "0 0 0 0px rgba(201,169,110,0), 0 0 0px rgba(201,169,110,0)" });
      });
      const chapters: Element[] = q("[data-mchapter]");
      chapters.forEach((ch) => gsap.set(gsap.utils.selector(ch)(".mk-reveal"), { opacity: 0, y: 26, filter: "blur(8px)" }));

      const UPP = () => window.innerHeight * 0.72; // scroll px per timeline unit

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + totalUnits * UPP(),
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self: { progress: number }) => {
            const u = self.progress * totalUnits;
            expLayer.style.pointerEvents  = u < EXP_HANDOFF ? "auto" : "none";
            projLayer.style.pointerEvents = (u >= EXP_HANDOFF && u < PROJ_HANDOFF) ? "auto" : "none";
            skLayer.style.pointerEvents   = u >= PROJ_HANDOFF ? "auto" : "none";
          },
        },
      });

      // ── EXPERIENCE — travel the timeline; each station unfolds then retracts
      // Arrival: the line draws itself down an otherwise empty screen.
      if (lineRef.current) tl.from(lineRef.current, { scaleY: 0, transformOrigin: "50% 0%", duration: EXP_LEAD }, 0);

      // The camera decelerates into each station, holds, then accelerates away.
      // One linear tween across the whole run is what made this feel mechanical.
      const HOLD = 0.5;                            // units spent stopped at a station
      for (let i = 1; i < expCount; i++) {
        tl.to(expTrack, {
          y: () => -i * window.innerHeight * STATION_VH,
          duration: EXP_GAP - HOLD,
          ease: "power2.inOut",
        }, expCenter(i - 1) + HOLD / 2);
      }

      expNodes.forEach((node, i) => {
        const c  = expCenter(i);   // unit at which this station sits dead centre
        const nq = gsap.utils.selector(node);
        // Heads never blank out — they dim to a "destination" state, so there is
        // always something on the line. Only the detail folds away completely.
        // Timed against the camera's HOLD: everything is settled and readable
        // for the whole time the station is stopped at centre, and only starts
        // retracting as the camera pulls away.
        tl.to(nq(".exp-head"),   { opacity: 1, filter: "blur(0px)", duration: 0.45, stagger: 0.05 }, c - 0.8)
          .to(nq(".exp-detail"), { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.07 }, c - 0.7)
          .to(nq(".exp-dot"),    { scale: 1.45, boxShadow: `0 0 0 5px rgba(201,169,110,0.09), 0 0 24px rgba(201,169,110,0.42)`, duration: 0.4 }, c - 0.5)
          .to(nq(".exp-detail"), { opacity: 0, y: -8, filter: "blur(6px)", duration: 0.4, stagger: 0.04 }, c + 0.28)
          .to(nq(".exp-dot"),    { scale: 1, boxShadow: `0 0 0 0px rgba(201,169,110,0), 0 0 0px rgba(201,169,110,0)`, duration: 0.45 }, c + 0.35)
          .to(nq(".exp-head"),   { opacity: 0.26, filter: "blur(1.5px)", duration: 0.45 }, c + 0.4);
      });

      // ── EXPERIENCE → PROJECTS — timeline recedes, the work rises (push-through)
      tl.to(expLayer, { opacity: 0, scale: 0.94, filter: "blur(8px)", duration: 1 }, EXP_HANDOFF)
        .fromTo(projLayer, { opacity: 0, yPercent: 12, scale: 1.03 }, { opacity: 1, yPercent: 0, scale: 1, duration: 1 }, EXP_HANDOFF + 0.2);

      // ── PROJECTS — crossfade through the full-bleed panels
      for (let k = 1; k < projCount; k++) {
        const at = projAt(k) - 0.3;
        tl.to(panelRefs.current[k],     { opacity: 1, duration: 0.6 }, at)
          .to(panelRefs.current[k - 1], { opacity: 0, duration: 0.6 }, at);
      }

      // Project index: only meaningful while the work is on screen.
      const idx = idxRefs.current.filter((el): el is HTMLSpanElement => !!el);
      if (indexRef.current) {
        tl.to(indexRef.current, { opacity: 1, duration: 0.5 }, PROJ_START - 0.5)
          .to(indexRef.current, { opacity: 0, duration: 0.5 }, PROJ_HANDOFF);
      }
      idx.forEach((el, k) => {
        tl.to(el, { opacity: 1, duration: 0.4 }, projAt(k) - 0.3);
        if (k < projCount - 1) tl.to(el, { opacity: 0.3, duration: 0.4 }, projAt(k + 1) - 0.3);
      });

      // ── PROJECTS → SKILLS — distill to a point of light, bloom into CAPABILITIES
      tl.to(projLayer, { scale: 0.35, opacity: 0, filter: "blur(12px)", duration: 1 }, PROJ_HANDOFF);
      if (bloom) {
        tl.fromTo(bloom, { scale: 0.2, opacity: 0 }, { scale: 1.3, opacity: 0.55, duration: 0.55 }, PROJ_HANDOFF + 0.15)
          .to(bloom, { scale: 2.6, opacity: 0, duration: 0.7 }, PROJ_HANDOFF + 0.6);
      }
      tl.fromTo(skLayer, { opacity: 0, scale: 0.5, filter: "blur(18px)" },
        { opacity: 1, scale: 1, filter: "blur(0px)", duration: 1 }, PROJ_HANDOFF + 0.4);

      // ── SKILLS — filmstrip scrubs across, chapters reveal
      tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth), duration: skPanels - 1 }, SK_START);
      chapters.forEach((ch, idx) => {
        const cu = SK_START + (idx + 1);
        tl.to(gsap.utils.selector(ch)(".mk-reveal"),
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, stagger: 0.06 }, cu - 0.6);
      });
    }, section);

    return () => ctx.revert();
  }, [ready, gsap, ScrollTrigger, expCount, projCount, skPanels]);

  return (
    <section id="experience" ref={sectionRef} className="relative h-screen overflow-hidden">
      {/* Experience layer — traveled timeline */}
      <div ref={expLayerRef} className="absolute inset-0">
        {/* fixed vertical line + faint flowing energy */}
        <div ref={lineRef} className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 overflow-hidden" style={{ width: 1, background: "linear-gradient(to bottom, transparent, rgba(255,255,255,0.16) 12%, rgba(255,255,255,0.16) 88%, transparent)" }}>
          <div className="absolute left-0 w-px" style={{ height: "16%", top: 0, background: "linear-gradient(to bottom, transparent, rgba(201,169,110,0.7), transparent)", animation: "expFlow 6s linear infinite" }} />
        </div>
        {/* traveling stations — spaced so the previous and next destination stay
            on screen. Head (period + company) is always legible; the detail
            unfolds out of the line only for the station at centre. */}
        <div ref={expTrackRef} className="absolute inset-x-0" style={{ top: `calc(50% - ${(STATION_VH / 2) * 100}vh)` }}>
          {experience.map((job, i) => (
            <div key={i} data-expnode className="relative w-full" style={{ height: `${STATION_VH * 100}vh` }}>
              <div className="exp-dot absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center" style={{ width: 16, height: 16, background: "var(--bg)", border: "1px solid rgba(255,255,255,0.5)" }}>
                <span className="rounded-full" style={{ width: 6, height: 6, background: job.isCurrent ? "var(--cyan)" : "var(--accent)" }} />
              </div>
              {/* anchored AT the dot and flowing down, so unfolding the detail
                  never nudges the company name off the line */}
              <div className="absolute" style={{ left: "calc(50% + 44px)", top: "50%", marginTop: -14, maxWidth: "min(42vw,34rem)" }}>
                <div className="exp-head text-[11px] tracking-[0.25em] uppercase mb-2" style={{ color: job.isCurrent ? "var(--cyan)" : "var(--accent)" }}>
                  {job.period}{job.isCurrent ? " · Current" : ""}
                </div>
                <div className="exp-head font-[family-name:var(--font-sans)] font-bold mb-1" style={{ fontSize: "clamp(1.4rem,3.4vw,2.5rem)", color: "var(--text)" }}>{job.company}</div>
                <div className="exp-detail text-base md:text-lg mb-4" style={{ color: "var(--text)" }}>{job.role}</div>
                <div className="exp-detail text-xs tracking-wide uppercase mb-3" style={{ color: "var(--text3)" }}>{job.location}</div>
                <div className="exp-detail text-sm leading-relaxed" style={{ color: "var(--text2)" }}>{job.bullets[0]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <span id="projects" aria-hidden className="absolute top-0 left-0" />

      {/* Projects layer */}
      <div ref={projLayerRef} className="absolute inset-0" style={{ opacity: 0 }}>
        {projects.map((p, i) => (
          <div key={p.num} ref={(el) => { panelRefs.current[i] = el; }} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
            <ShowcasePanel project={p} accent={PROJECT_ACCENTS[i]} n={projCount} />
          </div>
        ))}
      </div>

      {/* Skills layer (emerges in place) */}
      <div ref={skLayerRef} className="absolute inset-0" style={{ opacity: 0 }}>
        <span id="skills" aria-hidden className="absolute top-0 left-0" />
        <div ref={trackRef} className="flex h-full">
          {/* entry */}
          <div className="w-screen h-full shrink-0 flex flex-col items-center justify-center px-8 text-center">
            <span className="text-xs tracking-[0.4em] uppercase mb-6" style={{ color: "var(--text2)" }}>What I build with</span>
            <h2 className="font-[family-name:var(--font-display)] font-bold leading-[0.9] tracking-tight" style={{ fontSize: "clamp(2.5rem,13vw,12rem)", color: "var(--text)" }}>
              CAPABILITIES
            </h2>
          </div>
          {/* chapters */}
          {capabilities.map((cap) => {
            const accent = `rgb(${cap.accent})`;
            return (
              <div key={cap.key} data-mchapter className="relative w-screen h-full shrink-0 flex items-center px-8 md:px-16 lg:px-28">
                <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(50vw 50vw at 45% 50%, rgba(${cap.accent},0.12), transparent 60%)` }} />
                <div className="relative w-full max-w-3xl">
                  <div className="mk-reveal flex items-center gap-4 mb-6">
                    <span className="text-sm font-mono" style={{ color: accent }}>{cap.index}</span>
                    <span className="h-px w-14" style={{ background: accent, opacity: 0.6 }} />
                    <span className="text-[11px] tracking-[0.3em] uppercase" style={{ color: "var(--text2)" }}>Capability</span>
                  </div>
                  <h3 className="mk-reveal font-[family-name:var(--font-sans)] font-bold leading-[0.95] tracking-tight mb-6" style={{ fontSize: "clamp(2.5rem,6.5vw,6rem)", color: "var(--text)" }}>
                    {cap.title}
                  </h3>
                  <p className="mk-reveal text-lg md:text-xl leading-relaxed max-w-xl mb-8" style={{ color: "var(--text2)" }}>{cap.tagline}</p>
                  <div className="mk-reveal flex flex-wrap gap-2">
                    {cap.tech.map((t) => (
                      <span key={t} className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: `rgba(${cap.accent},0.28)`, color: "var(--text)" }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          {/* overview */}
          <div className="w-screen h-full shrink-0 flex flex-col justify-center px-8 md:px-16 lg:px-28">
            <div className="mk-reveal w-full max-w-5xl mx-auto">
              <p className="text-[11px] tracking-[0.3em] uppercase mb-8" style={{ color: "var(--text3)" }}>The full picture</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                {capabilities.map((cap) => (
                  <div key={cap.key} className="p-6 md:p-8" style={{ background: "var(--bg)" }}>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-2 h-2 rounded-full" style={{ background: `rgb(${cap.accent})` }} />
                      <span className="text-sm font-mono" style={{ color: "var(--text3)" }}>{cap.index}</span>
                      <h4 className="text-base font-medium" style={{ color: "var(--text)" }}>{cap.title}</h4>
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--text2)" }}>{cap.tagline}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* handoff bloom — spark of light the work distills into, then blooms out */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 40 }}>
        <div ref={bloomRef} className="rounded-full" style={{
          width: "60vmax", height: "60vmax", opacity: 0,
          background: "radial-gradient(circle, rgba(255,255,255,0.7), rgba(201,169,110,0.28) 32%, transparent 66%)",
          filter: "blur(24px)",
        }} />
      </div>

      {/* right-side project index — fades in with the work, tracks the active panel */}
      <div ref={indexRef} className="absolute right-5 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3 pointer-events-none" style={{ zIndex: 50, opacity: 0 }}>
        {projects.map((p, i) => (
          <span
            key={p.num}
            ref={(el) => { idxRefs.current[i] = el; }}
            className="text-[11px] font-mono"
            style={{ color: "var(--text)", opacity: 0.3 }}
          >
            {p.num}
          </span>
        ))}
      </div>
    </section>
  );
}

function ShowcasePanel({ project, accent, n }: { project: ProjectCard; accent: [number, number, number]; n: number }) {
  const rgb = accent.join(",");
  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0" style={{
        background: `
          radial-gradient(120% 120% at 78% 18%, rgba(${rgb},0.34), transparent 55%),
          radial-gradient(100% 100% at 12% 92%, rgba(${rgb},0.16), transparent 52%),
          linear-gradient(155deg, rgba(12,14,22,0.35), rgba(0,0,0,0.9))
        `,
      }} />
      <span aria-hidden className="absolute font-[family-name:var(--font-display)] font-bold leading-none select-none"
        style={{ right: "-2%", top: "2%", fontSize: "min(78vh,52vw)", color: `rgba(${rgb},0.10)`, letterSpacing: "-0.05em", animation: "pfDrift1 24s ease-in-out infinite" }}>
        {project.num}
      </span>
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.15) 45%, transparent 70%)" }} />
      <div className="absolute inset-x-0 bottom-0 px-8 md:px-16 lg:px-24 pb-20 md:pb-24">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 mb-5">
            <span className="text-sm font-mono" style={{ color: `rgb(${rgb})` }}>{project.num} / {String(n).padStart(2, "0")}</span>
            <span className="h-px w-10" style={{ background: `rgba(${rgb},0.5)` }} />
            <span className="text-[11px] tracking-[0.28em] uppercase" style={{ color: "rgba(255,255,255,0.55)" }}>Case study</span>
          </div>
          <h3 className="font-[family-name:var(--font-display)] font-bold tracking-tight leading-[0.95] mb-5" style={{ fontSize: "clamp(2.6rem,8vw,6.5rem)", color: "var(--text)" }}>
            {project.name}
          </h3>
          <p className="text-base md:text-xl leading-relaxed mb-7 max-w-2xl" style={{ color: "rgba(255,255,255,0.72)" }}>{project.shortDesc}</p>
          <div className="flex flex-wrap gap-2 mb-7">
            {project.stats.map((s, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)", border: `1px solid rgba(${rgb},0.3)`, color: "var(--text)" }}>{s.label}</span>
            ))}
          </div>
          {project.link && (
            <a href={project.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium transition-opacity duration-200 hover:opacity-70" style={{ color: "var(--text)" }}>
              {project.link.label}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Classic: the current grid (unchanged) ────────────────────────────────── */

function Card({ project, index }: { project: ProjectCard; index: number }) {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-6% 0px -6% 0px" });

  return (
    <GlassCard
      ref={ref}
      className={`rounded-2xl flex flex-col ${
        project.isSpan2 ? "md:col-span-2" : ""
      } ${project.isWide ? "md:col-span-3" : ""}`}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      whileHover={{ y: -6, scale: 1.008, transition: { duration: 0.4, ease: SPRING } }}
      transition={{
        opacity: { duration: 0.55, delay: (index % 3) * 0.08, ease: SPRING },
        y:       { duration: 0.55, delay: (index % 3) * 0.08, ease: SPRING },
      }}
    >
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 160% 110% at 96% 4%, rgba(34,211,238,0.04) 0%, transparent 42%)",
      }} />

      <div className={`relative z-10 flex flex-col h-full p-6 md:p-7 ${
        project.isWide ? "md:flex-row md:items-center md:gap-12" : ""
      }`}>
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <span className="text-xs font-mono shrink-0" style={{ color: "var(--text3)" }}>{project.num}</span>
          <h3 className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>{project.name}</h3>
        </div>

        <motion.div
          initial="hidden"
          animate={inView ? "show" : "hidden"}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.2 + (index % 3) * 0.08 } } }}
          className={`flex flex-col flex-1 mt-5 ${project.isWide ? "md:flex-row md:items-center md:gap-12 md:mt-0 md:flex-1" : ""}`}
        >
          <motion.p
            variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: SPRING } } }}
            className="text-sm leading-relaxed mb-5 flex-1" style={{ color: "var(--text2)" }}
          >
            {project.shortDesc}
          </motion.p>
          <motion.div
            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: SPRING } } }}
            className={`flex flex-col gap-3 ${project.isWide ? "md:items-end md:shrink-0" : "mt-auto"}`}
          >
            <div className="flex flex-wrap gap-2">
              {project.stats.map((s, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.10)", color: "var(--text2)" }}>{s.label}</span>
              ))}
            </div>
            {project.link && (
              <a href={project.link.href} target="_blank" rel="noopener noreferrer" className="text-xs opacity-75 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100" style={{ color: "var(--blue)" }}>
                {project.link.label}
              </a>
            )}
          </motion.div>
        </motion.div>
      </div>
    </GlassCard>
  );
}

function ProjectsClassic() {
  return (
    <section id="projects" className="relative z-10 py-24 md:py-32 px-6 sm:px-8 md:px-16 lg:px-24">
      <div className="max-w-6xl mx-auto">
        <FadeUp>
          <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text3)" }}>03</p>
        </FadeUp>
        <h2 className="font-[family-name:var(--font-serif)] italic text-[clamp(2.5rem,6vw,5rem)] leading-none mb-16" style={{ color: "var(--text)" }}>
          <WordReveal text="Projects" />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.map((p, i) => (<Card key={p.num} project={p} index={i} />))}
        </div>
      </div>
    </section>
  );
}
