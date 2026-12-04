"use client";

import { useEffect, useRef } from "react";

/** A procedural point cloud. No video, image downloads, or WebGL dependency. */
export function SignalField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const points = Array.from({ length: 540 }, (_, index) => {
      const y = 1 - (index / 539) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = index * Math.PI * (3 - Math.sqrt(5));
      return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius };
    });
    let width = 0,
      height = 0,
      frame = 0,
      visible = true;
    let pointerX = 0,
      pointerY = 0,
      tiltX = 0,
      tiltY = 0;
    let elapsed = 0,
      previous = 0;
    const draw = (now: number) => {
      if (!width || !height) return;
      if (previous) elapsed += Math.min(now - previous, 40);
      previous = now;
      tiltX += (pointerX - tiltX) * 0.045;
      tiltY += (pointerY - tiltY) * 0.045;
      const angle = reduced.matches ? 0.4 : elapsed * 0.000065 + tiltX * 0.3;
      const inclination = -0.25 + (reduced.matches ? 0 : tiltY * 0.22);
      context.clearRect(0, 0, width, height);
      const radius = Math.min(width, height) * 0.35;
      const projected = points.map((point) => {
        const x = point.x * Math.cos(angle) - point.z * Math.sin(angle);
        const z = point.x * Math.sin(angle) + point.z * Math.cos(angle);
        const y = point.y * Math.cos(inclination) - z * Math.sin(inclination);
        const depth =
          point.y * Math.sin(inclination) + z * Math.cos(inclination);
        const perspective = 3 / (3 - depth * 0.45);
        return {
          x: width / 2 + x * radius * perspective,
          y: height / 2 + y * radius * perspective,
          depth,
        };
      });
      context.lineWidth = 0.5;
      projected.forEach((point, index) => {
        if (point.depth > -0.1) {
          // Fibonacci neighbors form a sparse, shifting structural mesh.
          for (const offset of [21, 34]) {
            const other = projected[index + offset];
            if (!other || other.depth < -0.1) continue;
            const distance = Math.hypot(point.x - other.x, point.y - other.y);
            if (distance < radius * 0.24) {
              context.strokeStyle = `rgba(205,214,185,${((0.18 - (distance / radius) * 0.45) * (point.depth + 1)) / 2})`;
              context.beginPath();
              context.moveTo(point.x, point.y);
              context.lineTo(other.x, other.y);
              context.stroke();
            }
          }
        }
        context.fillStyle = `rgba(221,226,206,${0.15 + (point.depth + 1) * 0.34})`;
        context.beginPath();
        context.arc(
          point.x,
          point.y,
          0.7 + (point.depth + 1) * 0.65,
          0,
          Math.PI * 2,
        );
        context.fill();
      });
      context.strokeStyle = "rgba(205,214,185,.22)";
      context.beginPath();
      context.ellipse(
        width / 2,
        height / 2,
        radius * 1.32,
        radius * 0.28,
        -0.45,
        0,
        Math.PI * 2,
      );
      context.stroke();
      if (visible && !document.hidden && !reduced.matches)
        frame = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      draw(performance.now());
    };
    const resize = new ResizeObserver(() => {
      const bounds = element.getBoundingClientRect();
      width = element.clientWidth;
      height = element.clientHeight;
      if (!bounds.width || !bounds.height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      element.width = width * ratio;
      element.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      restart();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) restart();
      else cancelAnimationFrame(frame);
    });
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = element.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
      pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
    };
    const reset = () => {
      pointerX = 0;
      pointerY = 0;
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", restart);
    reduced.addEventListener("change", restart);
    resize.observe(element);
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", restart);
      reduced.removeEventListener("change", restart);
    };
  }, []);
  return <canvas ref={canvas} className="signal-field" aria-hidden="true" />;
}
