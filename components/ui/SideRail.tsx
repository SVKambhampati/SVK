"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SECTIONS = [
  { id: "about",      label: "About",      color: "#6366f1" },
  { id: "experience", label: "Experience", color: "#0ea5e9" },
  { id: "projects",   label: "Projects",   color: "#8b5cf6" },
  { id: "skills",     label: "Skills",     color: "#f59e0b" },
  { id: "contact",    label: "Contact",    color: "#22d3ee" },
];

export function SideRail() {
  const [active, setActive] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    const heroObs = new IntersectionObserver(
      ([e]) => setVisible(!e.isIntersecting),
      { threshold: 0.5 }
    );
    const hero = document.getElementById("hero");
    if (hero) heroObs.observe(hero);

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) setActive(id); },
        { threshold: 0.3 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      heroObs.disconnect();
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 12 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-5 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col items-center gap-2.5"
          aria-label="Section navigation"
        >
          {SECTIONS.map(({ id, label, color }) => {
            const isActive = id === active;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-label={label}
                className="group flex items-center justify-end gap-2"
              >
                <motion.span
                  className="text-[10px] font-medium tracking-wide opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color }}
                >
                  {label}
                </motion.span>
                <motion.span
                  className="block rounded-full"
                  animate={{
                    width: 3,
                    height: isActive ? 22 : 3,
                    background: isActive
                      ? color
                      : "rgba(255,255,255,0.18)",
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </a>
            );
          })}
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
