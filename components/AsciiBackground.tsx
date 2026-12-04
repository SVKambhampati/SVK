"use client";

import { useEffect, useRef } from "react";

/**
 * Scene state the scroll choreography tweens; the field reads it every frame.
 * energy: brightness · center: where the band sits · spread: band width ·
 * focus: 0 favours the edges, 1 gathers the field toward the middle ·
 * shift: phase offset, pushed sideways while the project panels slide.
 */
export const asciiScene = { energy: 1, center: 0.6, spread: 1, focus: 0, shift: 0 };

/** A low-frequency light field sampled into a fixed grid of characters. */
export function AsciiBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, last = 0, time = 0;
    let ink = "";
    const glyphs = ".:+=xX0#";
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ink;
      const step = Math.max(8, Math.ceil(width / 150));
      const row = step * 1.35;
      ctx.font = `${step}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      // Moving contours, rather than isolated symbols on a static grid.
      for (let y = -row; y < height + row; y += row) {
        for (let x = -step; x < width + step; x += step) {
          const u = x / width, v = y / height;
          const { shift } = asciiScene;
          const bend = Math.sin(u * 5.2 - time * 0.65 - shift * 6) * 0.12
            + Math.sin(u * 9 + time * 0.4 - shift * 4) * 0.035;
          const wave = v + u * 0.55 - bend;
          const { energy, spread, focus } = asciiScene;
          const center = asciiScene.center + Math.sin(time * 0.42) * 0.19;
          const band = Math.exp(-Math.pow((wave - center) / (0.055 * spread), 2));
          const second = Math.exp(-Math.pow((wave - center - 0.25) / (0.085 * spread), 2)) * 0.55;
          const current = 0.78 + 0.22 * Math.sin(u * 24 - v * 15 - time * 1.8 - shift * 10);
          const field = Math.min(1, (band + second) * current);
          if (field < 0.09) continue;
          const edge = 0.5 + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 0.7);
          const gather = Math.max(0, 1 - Math.hypot(u - 0.5, (v - 0.5) * 0.8) * 1.6);
          const mask = edge + (gather * 1.4 - edge) * focus;
          ctx.globalAlpha = Math.min(1, field * mask * 0.22 * energy);
          ctx.fillText(glyphs[Math.min(7, Math.floor(field * 8))],
            x + Math.sin(time * 0.55 + v * 4) * step * 0.6,
            y + Math.cos(time * 0.45 + u * 3) * row * 0.5);
        }
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink = getComputedStyle(canvas).color;
      draw();
    };
    const tick = (now: number) => {
      if (now - last >= 1000 / 24) {
        time += Math.min((now - last) / 1000, 0.1);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      ink = getComputedStyle(canvas).color;
      draw();
      if (!reduced.matches && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const theme = new MutationObserver(sync);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} className="ascii-background" aria-hidden="true" />;
}
