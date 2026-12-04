"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { skills } from "@/lib/data";
import { WordReveal } from "@/components/scroll/WordReveal";
import { FadeUp } from "@/components/scroll/FadeUp";
import { useMergedStage } from "@/components/sections/Projects";

export function Skills() {
  const merged = useMergedStage();
  // In full interactive, Skills is rendered inside the merged Projects stage.
  return merged ? null : <SkillsClassic />;
}

/* ── Classic: the technology list (unchanged) ─────────────────────────────── */

function TagChip({ tag, delay }: { tag: string; delay: number }) {
  const ref    = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-4% 0px -4% 0px" });

  return (
    <motion.span
      ref={ref}
      initial={{ opacity: 0, scale: 0.88, y: 10 }}
      animate={inView ? { opacity: 1, scale: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="text-xs px-3 py-1.5 rounded-full whitespace-nowrap"
      style={{
        background: "rgba(255,255,255,0.055)",
        border: "1px solid rgba(255,255,255,0.12)",
        color: "var(--text2)",
      }}
    >
      {tag}
    </motion.span>
  );
}

function SkillsClassic() {
  return (
    <section id="skills" className="relative z-10 py-24 md:py-32 px-6 sm:px-8 md:px-16 lg:px-24">
      <div className="max-w-6xl mx-auto">
        <FadeUp>
          <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text3)" }}>04</p>
        </FadeUp>
        <h2 className="font-[family-name:var(--font-serif)] italic text-[clamp(2.5rem,6vw,5rem)] leading-none mb-16" style={{ color: "var(--text)" }}>
          <WordReveal text="Skills" />
        </h2>

        <div className="flex flex-col gap-10">
          {skills.map((cat, ci) => (
            <FadeUp key={cat.name} delay={ci * 0.07}>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{cat.name}</span>
                  <span className="text-xs" style={{ color: "var(--text3)" }}>· {cat.count}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.tags.map((tag, ti) => (
                    <TagChip key={tag} tag={tag} delay={ci * 0.04 + ti * 0.035} />
                  ))}
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
