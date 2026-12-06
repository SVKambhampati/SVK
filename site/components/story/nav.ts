// Keeps the header in step with the section on screen: marks the current link (and the
// phone menu's), slides the highlight behind it, and mirrors it in the address bar so a
// link like shreyasvk.com/#projects can be shared. Used by both the staged story and the
// flowing layout.
export const SECTIONS = ["#about", "#experience", "#projects", "#skills", "#contact"] as const;

export function navTracker(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>(".site-header .nav-links");
  const links = [...root.querySelectorAll<HTMLAnchorElement>(".site-header .nav-links a")];
  const menuLinks = [...root.querySelectorAll<HTMLAnchorElement>(".menu-sheet a")];
  let shown = -2;

  const place = () => {
    const l = links[shown];
    bar?.classList.toggle("has-on", !!l && l.offsetWidth > 0);
    if (bar && l) { bar.style.setProperty("--x", l.offsetLeft + "px"); bar.style.setProperty("--w", l.offsetWidth + "px"); }
  };

  /** Section index on screen, or -1 for the opening (no hash). */
  const set = (i: number) => {
    if (i === shown) return;
    shown = i;
    for (const list of [links, menuLinks]) list.forEach((l, k) => {
      l.classList.toggle("on", k === i);
      if (k === i) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
    });
    place();
    const hash = i >= 0 ? SECTIONS[i] : "";
    if (location.hash !== hash) history.replaceState(history.state, "", hash || location.pathname + location.search);
  };

  addEventListener("resize", place);
  return {
    set,
    destroy: () => {
      removeEventListener("resize", place);
      bar?.classList.remove("has-on");
      for (const l of [...links, ...menuLinks]) { l.classList.remove("on"); l.removeAttribute("aria-current"); }
    },
  };
}
