"use client";

import { useEffect, useRef } from "react";

/**
 * Premium custom cursor. The dot tracks the pointer 1:1 (feels attached);
 * the ring lerps behind it just enough to add depth without lag.
 * All hover/press state is toggled via classes on <html> so pointer moves
 * never trigger React re-renders. Disabled on coarse pointers + reduced motion.
 */
export function CustomCursor() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine    = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return; // native cursor fallback

    const dot  = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const root = document.documentElement;
    root.classList.add("cursor-active");

    let tx = window.innerWidth / 2, ty = window.innerHeight / 2; // pointer target
    let rx = tx, ry = ty;                                        // ring (lerped)
    let visible = false;

    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%)`;
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
    };

    const leave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const over = (e: PointerEvent) => {
      const el = (e.target as Element)?.closest?.("a, button, [data-cursor], input, textarea");
      if (!el) {
        root.classList.remove("cursor-hover", "cursor-text");
        return;
      }
      const kind = (el as HTMLElement).dataset.cursor
        ?? (el.tagName === "INPUT" || el.tagName === "TEXTAREA" ? "text" : "hover");
      root.classList.toggle("cursor-text", kind === "text");
      root.classList.toggle("cursor-hover", kind !== "text");
    };

    const down = () => root.classList.add("cursor-down");
    const up   = () => root.classList.remove("cursor-down");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup",   up,   { passive: true });
    document.addEventListener("pointerleave", leave);

    let raf = 0;
    const loop = () => {
      // Tight follow — enough interpolation to smooth jitter, not enough to lag.
      rx += (tx - rx) * 0.35;
      ry += (ty - ry) * 0.35;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup",   up);
      document.removeEventListener("pointerleave", leave);
      root.classList.remove("cursor-active", "cursor-hover", "cursor-text", "cursor-down");
    };
  }, []);

  return (
    <>
      <div ref={dotRef}  className="cursor-dot"  aria-hidden />
      <div ref={ringRef} className="cursor-ring" aria-hidden />
    </>
  );
}
