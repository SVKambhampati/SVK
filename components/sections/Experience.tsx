"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { experience } from "@/lib/data";
import { WordReveal } from "@/components/scroll/WordReveal";
import { FadeUp } from "@/components/scroll/FadeUp";
import { useMergedStage } from "@/components/sections/Projects";

export function Experience() {
  const merged = useMergedStage();
  // In full interactive, Experience is the first scene of the merged stage.
  return merged ? null : <ExperienceClassic />;
}

function ExperienceClassic() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="experience" className="relative z-10 py-24 md:py-32 px-6 sm:px-8 md:px-16 lg:px-24">
      <div className="max-w-4xl mx-auto">
        <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text3)" }}>02</p>
        <h2 className="font-[family-name:var(--font-serif)] italic text-[clamp(2.5rem,6vw,5rem)] leading-none mb-16" style={{ color: "var(--text)" }}>
          <WordReveal text="Experience" />
        </h2>

        <div className="flex flex-col">
          {experience.map((job, i) => {
            const isOpen  = open === i;
            const panelId = `experience-panel-${i}`;
            return (
              <FadeUp key={i} delay={i * 0.06}>
                <div className="border-t" style={{ borderColor: "var(--border)" }}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full text-left py-6 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          {job.isCurrent && (
                            <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full"
                              style={{ background: "rgba(34,211,238,0.1)", color: "var(--cyan)", border: "1px solid rgba(34,211,238,0.2)" }}>
                              Current
                            </span>
                          )}
                          <span className="text-xs" style={{ color: "var(--text3)" }}>{job.period}</span>
                        </div>
                        <p className="text-base font-medium transition-colors duration-200" style={{ color: "var(--text)" }}>
                          {job.role}
                        </p>
                        <p className="text-sm mt-0.5" style={{ color: "var(--text2)" }}>{job.company}</p>
                      </div>

                      <motion.span
                        aria-hidden
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="text-xl flex-shrink-0 mt-1 transition-colors duration-200 group-hover:text-[var(--text)]"
                        style={{ color: "var(--text3)" }}
                      >
                        +
                      </motion.span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6">
                          <p className="text-xs mb-4" style={{ color: "var(--text3)" }}>{job.location}</p>
                          <ul className="flex flex-col gap-3">
                            {job.bullets.map((b, j) => (
                              <li key={j} className="flex gap-3 text-sm leading-relaxed" style={{ color: "var(--text2)" }}>
                                <span aria-hidden className="flex-shrink-0 mt-1.5 w-1 h-1 rounded-full" style={{ background: "var(--blue)" }} />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </FadeUp>
            );
          })}
          <div className="border-t" style={{ borderColor: "var(--border)" }} />
        </div>
      </div>
    </section>
  );
}
