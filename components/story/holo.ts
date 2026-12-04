// More work hover sheen: feeds the pointer position into CSS variables on each
// card. Mouse/trackpad only; touch and reduced motion get the plain cards.

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function mountHolo(root: HTMLElement): () => void {
  const media = matchMedia(QUERY);
  let detach: (() => void) | undefined;

  const attach = () => {
    detach?.();
    detach = undefined;
    if (!media.matches) return;
    const offs = [...root.querySelectorAll<HTMLElement>(".more-list li")].map((el) => {
      let frame = 0;
      let last: PointerEvent | null = null;
      const paint = () => {
        frame = 0;
        if (!last) return;
        const r = el.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (last.clientX - r.left) / r.width));
        const y = Math.min(1, Math.max(0, (last.clientY - r.top) / r.height));
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        el.style.setProperty("--hx", (x - 0.5).toFixed(3));
      };
      const move = (e: PointerEvent) => { last = e; if (!frame) frame = requestAnimationFrame(paint); };
      const enter = (e: PointerEvent) => { el.classList.add("holo-on"); move(e); };
      const leave = () => el.classList.remove("holo-on");
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        cancelAnimationFrame(frame);
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.classList.remove("holo-on");
      };
    });
    detach = () => offs.forEach((off) => off());
  };

  attach();
  media.addEventListener("change", attach);
  return () => { media.removeEventListener("change", attach); detach?.(); };
}
