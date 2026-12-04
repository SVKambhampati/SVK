"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { nav } from "@/lib/data";
import { useIntro } from "@/components/providers/IntroProvider";
import { useExperienceMode } from "@/components/providers/ExperienceModeProvider";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Nav() {
  const [active, setActive]     = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY }             = useScroll();
  const { svkInNav }            = useIntro();
  const { mode, toggle }        = useExperienceMode();

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) setActive(id); },
        { threshold: 0.3 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Close menu on Escape; lock scroll while open
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Links + hamburger fade in once the intro hands SVK off to the nav
  const chromeReveal = {
    initial: { opacity: 0 },
    animate: { opacity: svkInNav ? 1 : 0 },
    transition: { duration: 0.5, delay: 0.1, ease: EASE },
  };

  return (
    <>
      <motion.header
        className="fixed top-0 inset-x-0 z-[70] flex items-center justify-between px-6 md:px-12 h-14"
        animate={{
          background: scrolled && !menuOpen
            ? "rgba(12,12,11,0.85)"
            : "rgba(12,12,11,0)",
          backdropFilter: scrolled && !menuOpen ? "blur(12px)" : "blur(0px)",
          borderBottom: scrolled && !menuOpen
            ? "1px solid rgba(255,255,255,0.06)"
            : "1px solid transparent",
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Logo — SVK flies in here from the intro (shared layout) */}
        <a href="#" aria-label="Back to top" className="font-[family-name:var(--font-display)] text-base">
          {svkInNav ? (
            <motion.span
              layoutId="svk-logo"
              style={{ color: "var(--accent)", display: "inline-block", fontWeight: 600, letterSpacing: "-0.01em" }}
              transition={{ layout: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
            >
              SVK
            </motion.span>
          ) : (
            <span aria-hidden style={{ color: "var(--accent)", opacity: 0, fontWeight: 600, letterSpacing: "-0.01em" }}>SVK</span>
          )}
        </a>

        {/* Desktop links */}
        <motion.nav className="hidden md:flex items-center gap-1 relative" aria-label="Primary" {...chromeReveal}>
          {nav.map(({ label, href }) => {
            const id       = href.slice(1);
            const isActive = id === active;
            return (
              <a
                key={href}
                href={href}
                className="relative px-3 py-1.5 text-sm transition-colors duration-200"
                style={{ color: isActive ? "var(--text)" : "var(--text2)" }}
                aria-current={isActive ? "true" : undefined}
              >
                {label}
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/5"
                    transition={{ type: "spring", stiffness: 400, damping: 40 }}
                  />
                )}
              </a>
            );
          })}

          <span className="mx-2 h-4 w-px" style={{ background: "rgba(255,255,255,0.12)" }} aria-hidden />
          <ModeToggle mode={mode} onToggle={toggle} />
        </motion.nav>

        {/* Mobile menu button */}
        <motion.button
          className="md:hidden relative flex flex-col items-center justify-center w-11 h-11 -mr-2 gap-[5px]"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          {...chromeReveal}
        >
          <motion.span
            className="block w-5 h-px"
            style={{ background: "var(--text)" }}
            animate={menuOpen ? { rotate: 45, y: 3 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          />
          <motion.span
            className="block w-5 h-px"
            style={{ background: "var(--text)" }}
            animate={menuOpen ? { rotate: -45, y: -3 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          />
        </motion.button>
      </motion.header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Primary"
            className="fixed inset-0 z-[65] flex flex-col justify-center px-10 md:hidden"
            style={{ background: "rgba(12,12,11,0.97)", backdropFilter: "blur(20px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <ul className="flex flex-col gap-2">
              {nav.map(({ label, href }, i) => (
                <li key={href} className="overflow-hidden">
                  <motion.a
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3 font-[family-name:var(--font-serif)] italic"
                    style={{
                      fontSize: "clamp(2rem,9vw,3rem)",
                      color: href.slice(1) === active ? "var(--text)" : "var(--text2)",
                      lineHeight: 1.1,
                    }}
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "110%", transition: { duration: 0.25 } }}
                    transition={{ duration: 0.55, delay: 0.05 + i * 0.06, ease: EASE }}
                  >
                    {label}
                  </motion.a>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <ModeToggle mode={mode} onToggle={() => { toggle(); setMenuOpen(false); }} />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

/* Interactive-mode toggle — "Interactive ✦" (off) / "Interactive ✓" (on). */
function ModeToggle({ mode, onToggle }: { mode: "classic" | "interactive"; onToggle: () => void }) {
  const on = mode === "interactive";
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.96 }}
      aria-pressed={on}
      aria-label={on ? "Switch to Classic mode" : "Switch to Interactive mode"}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-300"
      style={{
        background: on ? "rgba(201,169,110,0.14)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${on ? "rgba(201,169,110,0.5)" : "rgba(255,255,255,0.14)"}`,
        color: on ? "var(--accent)" : "var(--text2)",
      }}
    >
      <span>Interactive</span>
      <span aria-hidden style={{ fontSize: "0.85em" }}>{on ? "✓" : "✦"}</span>
    </motion.button>
  );
}
