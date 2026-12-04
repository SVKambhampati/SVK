"use client";

import { useEffect, useRef } from "react";

const SECTION_TARGETS: Record<string, number[][]> = {
  hero:       [[30, 80, 200],  [10, 160, 220], [60, 40, 180]],
  about:      [[30, 64, 175],  [99, 102, 241], [49, 46, 129]],
  experience: [[6,  95, 70],   [2,  132, 199], [30, 64, 175]],
  projects:   [[91, 33, 182],  [29, 78,  216], [76, 29, 149]],
  skills:     [[146,64, 14],   [180,83,  9],   [120,53, 15]],
  contact:    [[14, 116,144],  [79, 70,  229], [6,  148,162]],
};

export function AuroraBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    let W = 0, H = 0, animId = 0, t = 0;
    let mx = 0.5, my = 0.5;

    const blobs = [
      { x: 0.2,  y: 0.2,  r: 0.55, rgb: [30,  80,  200], phase: 0   },
      { x: 0.75, y: 0.3,  r: 0.48, rgb: [10,  160, 220], phase: 2.1 },
      { x: 0.5,  y: 0.75, r: 0.52, rgb: [60,  40,  180], phase: 4.2 },
    ];

    let target = SECTION_TARGETS.hero;
    let targetOpacity = 0.28; // lerped per-section opacity
    let currentOpacity = 0.28;

    // Render at ~half resolution and let CSS upscale — the aurora is soft
    // gradients, so this is visually identical but ~4x cheaper to fill,
    // freeing the main thread (keeps the cursor + scroll at 60fps).
    const SCALE = 0.5;
    function resize() {
      W = canvas!.width  = Math.round(window.innerWidth  * SCALE);
      H = canvas!.height = Math.round(window.innerHeight * SCALE);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);

    function onMouse(e: MouseEvent) {
      mx += (e.clientX / innerWidth  - mx) * 0.05;
      my += (e.clientY / innerHeight - my) * 0.05;
    }
    window.addEventListener("mousemove", onMouse, { passive: true });

    // Section observer
    const sections = Object.keys(SECTION_TARGETS);
    const ios: IntersectionObserver[] = [];
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            target = SECTION_TARGETS[id];
            targetOpacity = id === "contact" ? 0.52 : 0.28;
          }
        },
        { threshold: 0.3 }
      );
      obs.observe(el);
      ios.push(obs);
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function draw() {
      t += 0.008;
      currentOpacity += (targetOpacity - currentOpacity) * 0.04;
      blobs.forEach((b, i) => {
        const tgt = target[i];
        b.rgb[0] += (tgt[0] - b.rgb[0]) * 0.04;
        b.rgb[1] += (tgt[1] - b.rgb[1]) * 0.04;
        b.rgb[2] += (tgt[2] - b.rgb[2]) * 0.04;
      });

      ctx.clearRect(0, 0, W, H);

      // Dark background gradient
      const bg = ctx.createRadialGradient(W*0.5, H*0.5, 0, W*0.5, H*0.5, Math.max(W,H)*0.8);
      bg.addColorStop(0, "rgba(8,8,28,1)");
      bg.addColorStop(1, "rgba(4,4,13,1)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      blobs.forEach((b) => {
        const px = b.x + Math.sin(t*0.7 + b.phase)*0.18 + (mx-0.5)*0.06;
        const py = b.y + Math.cos(t*0.55 + b.phase)*0.14 + (my-0.5)*0.04;
        const x  = px * W, y = py * H;
        const r  = b.r * Math.min(W, H) * 0.75;
        const g  = ctx.createRadialGradient(x, y, 0, x, y, r);
        const [rr, gg, bb] = b.rgb;
        g.addColorStop(0,   `rgba(${rr},${gg},${bb},${currentOpacity.toFixed(3)})`);
        g.addColorStop(0.4, `rgba(${rr},${gg},${bb},${(currentOpacity * 0.4).toFixed(3)})`);
        g.addColorStop(1,   `rgba(${rr},${gg},${bb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle dot grid
      const gs = 52;
      for (let gx = gs/2; gx < W; gx += gs) {
        for (let gy = gs/2; gy < H; gy += gs) {
          const d = Math.hypot(gx - mx*W, gy - my*H);
          const a = Math.max(0, 0.018 - d/40000) + 0.008;
          ctx.fillStyle = `rgba(96,165,250,${a})`;
          ctx.beginPath();
          ctx.arc(gx, gy, 0.8, 0, Math.PI*2);
          ctx.fill();
        }
      }

      // Reduced motion: paint one static frame, no animation loop
      if (!reducedMotion) animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      window.removeEventListener("mousemove", onMouse);
      ios.forEach((o) => o.disconnect());
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
