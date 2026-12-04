"use client";

import { createContext, useContext, useState, useCallback, useEffect, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type ExperienceMode = "classic" | "interactive";

type Ctx = {
  mode: ExperienceMode;
  /** Flip between classic and interactive (plays the transition). */
  toggle: () => void;
  /** True during the ~750ms toggle sequence — input is frozen. */
  transitioning: boolean;
};

const ExperienceModeContext = createContext<Ctx | null>(null);

export function useExperienceMode(): Ctx {
  const ctx = useContext(ExperienceModeContext);
  if (!ctx) throw new Error("useExperienceMode must be used within ExperienceModeProvider");
  return ctx;
}

export const EXPERIENCE_MODE_KEY = "svk-exp-mode";

/* localStorage IS the store — we don't mirror it into React state.
   Mirroring meant the SSR default ("classic") lived in state for a render or
   two, and any effect that wrote state back to storage could clobber a stored
   "interactive" before it had been adopted. Reading through
   useSyncExternalStore removes that window entirely, and syncs across tabs. */
const modeListeners = new Set<() => void>();

function subscribeMode(onChange: () => void) {
  modeListeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => { modeListeners.delete(onChange); window.removeEventListener("storage", onChange); };
}

function readMode(): ExperienceMode {
  try {
    return localStorage.getItem(EXPERIENCE_MODE_KEY) === "interactive" ? "interactive" : "classic";
  } catch { return "classic"; }
}

function writeMode(next: ExperienceMode) {
  try { localStorage.setItem(EXPERIENCE_MODE_KEY, next); } catch {}
  modeListeners.forEach((l) => l());
}

/**
 * The pre-paint inline script (see layout) writes the persisted mode to
 * <html data-mode> so CSS never flashes. Section MARKUP is identical in both
 * modes — only the motion/interaction layer differs — so resolving the real
 * mode on the client costs nothing visually.
 */
export function ExperienceModeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSyncExternalStore(subscribeMode, readMode, () => "classic" as ExperienceMode);
  const [transitioning, setTransitioning] = useState(false);

  // Mirror the resolved mode onto <html> for CSS. Never runs with a stale value.
  useEffect(() => { document.documentElement.dataset.mode = mode; }, [mode]);

  const toggle = useCallback(() => {
    setTransitioning(true);
    // Flip immediately; the ripple overlay masks the swap and freezes input.
    writeMode(readMode() === "classic" ? "interactive" : "classic");
    const t = setTimeout(() => setTransitioning(false), 750);
    return () => clearTimeout(t);
  }, []);

  return (
    <ExperienceModeContext.Provider value={{ mode, toggle, transitioning }}>
      {children}
      <ModeTransition transitioning={transitioning} />
    </ExperienceModeContext.Provider>
  );
}

/* Cinematic toggle transition — a soft vertical ripple sweeps top→bottom while
   input is frozen, then control returns already in the new mode. */
function ModeTransition({ transitioning }: { transitioning: boolean }) {
  return (
    <AnimatePresence>
      {transitioning && (
        <motion.div
          key="mode-transition"
          className="fixed inset-0 overflow-hidden"
          style={{ zIndex: 10000 }} // above cursor + grain
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.12 }}
          aria-hidden
        >
          {/* faint full-screen lighting lift */}
          <motion.div
            className="absolute inset-0"
            style={{ background: "radial-gradient(70vw 70vw at 50% 50%, rgba(201,169,110,0.05), transparent 65%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.75, ease: "easeInOut" }}
          />
          {/* the ripple band */}
          <motion.div
            className="absolute inset-x-0"
            style={{
              height: "45vh",
              background: "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.06) 45%, rgba(201,169,110,0.12) 50%, rgba(255,255,255,0.06) 55%, transparent 100%)",
              filter: "blur(6px)",
            }}
            initial={{ y: "-55vh" }}
            animate={{ y: "120vh" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
