// The desktop scroll story: one fixed stage of stacked scenes, driven by a single GSAP
// timeline that the scroll position scrubs. When scrolling stops, the page eases onto
// the nearest finished moment so it never rests mid-transition.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { asciiScene } from "@/components/AsciiBackground";
import { SECTIONS, navTracker } from "./nav";

/** Screens that get the staged story. Everything else gets the flowing layout. */
export const STAGE_QUERY = "(min-width: 760px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
const INTRO_KEY = "svk-intro-seen";

type Box = { x: number; y: number; w: number; h: number };

export function buildStage(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const html = document.documentElement;
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];

  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const cleanups: (() => void)[] = [];
  const ctx = gsap.context(() => {
    // ── Loader, first visit per session: a small "svk." over a hairline that grows from the
    // middle, then the mark flies up into the header as the logo. "Kambhampati" appears hairline
    // thin and a weight wave fills it out left to right, then "Shreyas" rises in.
    let seen = false;
    try { seen = sessionStorage.getItem(INTRO_KEY) === "1"; } catch {}
    // A link straight to a section (shreyasvk.com/#projects) skips the intro and opens there.
    // The head script takes the hash out of the address first (see layout.tsx), so the browser's
    // own jump to the #fragment can't fight the story; the story puts it back once it's there.
    const w = window as Window & { __svkDeep?: string };
    const deepHash = w.__svkDeep ?? location.hash;
    w.__svkDeep = undefined;
    const deep = (SECTIONS as readonly string[]).includes(deepHash);
    if (deep) seen = true;
    const nameChars = $$(".name .ch");
    const serif = nameChars.filter((c) => c.closest(".serif")), sans = nameChars.filter((c) => !c.closest(".serif"));
    const boot = $(".boot"), mark = $(".boot b"), logo = $(".site-header .logo");
    if (!seen) { history.scrollRestoration = "manual"; scrollTo(0, 0); lenis.stop(); }
    gsap.set([".site-header", ".hero-foot"], { autoAlpha: 0 });
    gsap.set(boot, { display: "grid" }); gsap.set(logo, { autoAlpha: 0 });
    gsap.set(serif, { yPercent: 110 }); gsap.set(sans, { autoAlpha: 0, fontWeight: 100 });
    html.classList.remove("booting");
    let from = new DOMRect(), to = new DOMRect();
    const loader = gsap.timeline({ onComplete: () => { lenis.start(); try { sessionStorage.setItem(INTRO_KEY, "1"); } catch {} } })
      .fromTo(mark, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0)
      .fromTo(".boot i", { scaleX: 0 }, { scaleX: 1, duration: 0.75, ease: "power2.inOut" }, 0.1)
      .to(".boot i", { autoAlpha: 0, duration: 0.25 }, 0.85)
      .add(() => { from = mark.getBoundingClientRect(); to = logo.getBoundingClientRect(); }, 0.9)
      .to(mark, { x: () => to.left - from.left, y: () => to.top - from.top, scale: () => to.width / from.width, duration: 0.7, ease: "power3.inOut" }, 0.9)
      .set(logo, { autoAlpha: 1 }, 1.6).set(boot, { display: "none" }, 1.6)
      .to(sans, { autoAlpha: 0.4, duration: 0.35, ease: "power1.out" }, 0.95)
      .to(sans, { fontWeight: 400, autoAlpha: 1, duration: 0.45, ease: "power2.inOut", stagger: 0.06 }, 1.1)
      .fromTo(".wline", { scaleX: 0, autoAlpha: 0.5 }, { scaleX: 1, duration: 1.05, ease: "power1.inOut", immediateRender: false }, 1.1)
      .to(".wline", { autoAlpha: 0, duration: 0.3 }, 2.15)
      .to(serif, { yPercent: 0, duration: 0.8, ease: "power4.out", stagger: 0.025 }, 1.6)
      .fromTo(".site-header", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" }, 1.25)
      .fromTo(".hero-foot", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 1.95);
    if (seen) loader.progress(1);

    // ── Scroll story ─────────────────────────────────────────────────────
    const scenes = $$(".scene"); // intro, exp, work, skills, finale
    const inner = (i: number) => scenes[i].querySelector<HTMLElement>(".inner")!;
    const stageEl = $(".stage");
    const tl = gsap.timeline({ defaults: { ease: "none" } });
    const field = (at: number, vars: Partial<typeof asciiScene>, duration = 1) => tl.to(asciiScene, { ...vars, duration, ease: "power1.inOut" }, at);
    const within = (el: HTMLElement, stop: HTMLElement, k: "offsetLeft" | "offsetTop") => {
      let v = 0;
      for (let e: HTMLElement | null = el; e && e !== stop; e = e.offsetParent as HTMLElement | null) v += e[k];
      return v;
    };
    // A staggered fromTo only primes its first target inside a scrubbed timeline, so build one per element.
    const each = (els: Element[], from: gsap.TweenVars, to: gsap.TweenVars, at: number, step = 0) =>
      els.forEach((el, k) => tl.fromTo(el, { ...from }, { ...to, immediateRender: true }, at + k * step));

    // 1 · Hero → About: the name shrinks into its slot above the portrait.
    const box = inner(0), name = $(".name"), slot = $(".slot");
    const scale = () => slot.offsetWidth / name.offsetWidth;
    const fit = () => { slot.style.height = name.offsetHeight * scale() + "px"; };
    fit(); ScrollTrigger.addEventListener("refreshInit", fit);
    cleanups.push(() => { ScrollTrigger.removeEventListener("refreshInit", fit); slot.style.height = ""; });
    gsap.set(".about-copy > *", { autoAlpha: 0 });
    tl.to(".hero-foot > *", { autoAlpha: 0, y: -20, duration: 0.3, stagger: 0.06 }, 0.1)
      .to(name, { x: () => within(slot, box, "offsetLeft") - name.offsetLeft, y: () => within(slot, box, "offsetTop") - name.offsetTop, scale, ease: "power2.inOut", duration: 1 }, 0.2)
      .fromTo(".portrait", { clipPath: "inset(100% 0% 0% 0% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "power3.out", duration: 0.8 }, 0.8)
      .fromTo(".about-copy > *", { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.6, stagger: 0.1 }, 0.9);
    field(0.2, { energy: 0.45, center: 0.9, spread: 0.8 });

    // 2 · About → Experience: the chapter title rises huge mid-screen, then settles into its
    // heading line. About clears completely first, so the two never overlap.
    const expHead = $(".exp h2"), expBox = inner(1);
    const sc = () => Math.min(2.6, (innerWidth * 0.8) / expHead.offsetWidth);
    tl.to(inner(0), { y: -60, autoAlpha: 0, filter: "blur(6px)", duration: 0.4, ease: "power2.in" }, 2.4)
      .fromTo(scenes[1], { visibility: "hidden" }, { visibility: "visible", duration: 0.01, immediateRender: true }, 2.8)
      .fromTo(".exp h2 .mask > span", { yPercent: 105 }, { yPercent: 0, duration: 0.5, ease: "power3.out", immediateRender: true }, 2.82)
      .fromTo(expHead, {
        transformOrigin: "0 0", scale: sc,
        x: () => (innerWidth - expHead.offsetWidth * sc()) / 2 - within(expHead, expBox, "offsetLeft"),
        y: () => (innerHeight - expHead.offsetHeight * sc()) / 2 - within(expHead, expBox, "offsetTop"),
      }, { scale: 1, x: 0, y: 0, duration: 0.95, ease: "power3.inOut", immediateRender: true }, 3.2)
      .fromTo(".exp .deck-grid", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: true }, 3.7);
    field(2.4, { energy: 0.6, center: 0.35, spread: 1 });
    const cards = $$(".exp .deck-card"), marks = $$(".exp .deck-index li");
    const roleBase = 3.3;
    // Everything after Experience shifts by however many roles there are beyond three.
    const D = cards.length - 3;
    // Opacity, not autoAlpha: hidden roles stay in the accessibility tree, so a screen reader
    // on Experience can read every role, not just the one on screen.
    gsap.set(cards.slice(1), { opacity: 0 });
    cards.forEach((c, i) => {
      if (!i) return;
      tl.to(cards[i - 1], { opacity: 0, y: -40, duration: 0.3, ease: "power2.in" }, roleBase + i)
        .fromTo(c, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, roleBase + i + 0.32);
    });

    // 3 · Experience → Projects: Experience is squeezed flat into a hairline, like a screen
    // switching off; the line then opens into two edges that carry Projects open between them.
    const [edgeA, edgeB] = $$(".split-edge");
    gsap.set([edgeA, edgeB], { scaleX: 1, autoAlpha: 0 });
    tl.to(inner(1), { scaleY: 0.004, scaleX: 1.04, transformOrigin: "50% 50%", duration: 0.5, ease: "power3.in" }, 6.3 + D)
      .to(inner(1), { autoAlpha: 0, duration: 0.06 }, 6.76 + D)
      .fromTo([edgeA, edgeB], { y: 0, autoAlpha: 0 }, { autoAlpha: 0.7, duration: 0.04, immediateRender: false }, 6.74 + D)
      .set(scenes[2], { visibility: "visible" }, 6.88 + D)
      .fromTo(scenes[2], { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut", immediateRender: true }, 6.88 + D)
      .to(edgeA, { y: () => -innerHeight / 2, duration: 0.7, ease: "power3.inOut" }, 6.88 + D)
      .to(edgeB, { y: () => innerHeight / 2, duration: 0.7, ease: "power3.inOut" }, 6.88 + D)
      .to([edgeA, edgeB], { autoAlpha: 0, duration: 0.2 }, 7.38 + D)
      .fromTo(".panel:not(.more) h3", { yPercent: 30 }, { yPercent: 0, duration: 0.8, ease: "power3.out" }, 6.93 + D);
    field(6.3 + D, { energy: 1.35, center: 0.55, spread: 1.7, focus: 0.2 });
    [7.7, 9.0, 10.3].forEach((at, i) => tl.to(".rail", { x: () => -(i + 1) * innerWidth, duration: 1, ease: "power2.inOut" }, at + D));
    tl.to(".projects-head", { autoAlpha: 0, y: -20, duration: 0.4 }, 10.35 + D);
    tl.to(asciiScene, { shift: 3, duration: 3.6, ease: "none" }, 7.7 + D); // the field streams with the panels

    // 4 · More work → Skills (Fold): the cards empty, then each outline flattens into one of the
    // spec sheet's hairlines before the tags fill in along them.
    const cardsEls = $$(".more-list li"), rowEls = $$(".skill-rows > li");
    const rows = [...rowEls, $(".certs h3")];
    const tags = $$(".tag"), certs = $$(".cert");
    // Where a card sits once the rail has slid to the last panel (offsets ignore transforms).
    const card = (li: HTMLElement): Box => ({ x: within(li, stageEl, "offsetLeft") - 3 * innerWidth, y: within(li, stageEl, "offsetTop"), w: li.offsetWidth, h: li.offsetHeight });
    const line = (el: HTMLElement): Box => ({ x: within(el, stageEl, "offsetLeft"), y: within(el, stageEl, "offsetTop"), w: el.offsetWidth, h: 1 });
    gsap.set([...tags, ...certs, ...rows], { autoAlpha: 0 });
    tl.set(scenes[3], { visibility: "visible" }, 11.6 + D);
    const ghosts = cardsEls.map(() => {
      const g = document.createElement("i");
      g.className = "ghost"; g.setAttribute("aria-hidden", "true");
      stageEl.append(g);
      return g;
    });
    cleanups.push(() => ghosts.forEach((g) => g.remove()));
    ghosts.forEach((g, i) => {
      const a = () => card(cardsEls[i]), b = () => line(rowEls[Math.min(i, rowEls.length - 1)]);
      tl.fromTo(g, { left: () => a().x, top: () => a().y, width: () => a().w, height: () => a().h, borderRadius: 20, autoAlpha: 0, "--f": 74 },
        { autoAlpha: 1, duration: 0.01, immediateRender: true }, 11.84 + D)
        .to(g, { left: () => b().x, top: () => b().y, width: () => b().w, height: 1, borderRadius: 0, "--f": 0, duration: 0.6, ease: "power3.inOut" }, 11.86 + D + i * 0.05)
        .to(g, { autoAlpha: 0, duration: 0.12 }, 12.56 + D);
    });
    tl.to(cardsEls.flatMap((li) => [...li.children]), { autoAlpha: 0, filter: "blur(6px)", duration: 0.25, stagger: 0.01, ease: "power2.in" }, 11.6 + D)
      .set(cardsEls, { autoAlpha: 0 }, 11.85 + D)
      .to(".panel.more h3", { autoAlpha: 0, y: -20, duration: 0.3, ease: "power2.in" }, 11.65 + D)
      .fromTo(".skills h2 .mask > span", { yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power3.out" }, 12.0 + D)
      .fromTo(rows, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: true }, 12.5 + D);
    each(tags, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" }, 12.45 + D, 0.008);
    each(certs, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: "power2.out" }, 12.5 + D, 0.03);
    field(11.6 + D, { energy: 0.5, center: 0.75, spread: 0.9, focus: 0 });
    // Projects sits above Skills; take it out once it has gone so it never blocks clicks.
    tl.set(scenes[2], { visibility: "hidden" }, 12.7 + D);

    // 5 · Skills → Contact: columns rise from the edges to build the last scene,
    // then dissolve so the field gathers behind the sign-off.
    const talkChars = $$(".contact h2 .ch");
    gsap.set(talkChars, { yPercent: 110, rotate: 8 });
    tl.set(scenes[4], { visibility: "visible" }, 13.5 + D)
      .fromTo(".finale .bars i", { yPercent: 101 }, { yPercent: 0, duration: 0.9, ease: "power4.inOut", stagger: { each: 0.06, from: "edges" }, immediateRender: true }, 13.5 + D)
      .to(inner(3), { scale: 0.94, autoAlpha: 0, duration: 0.9, ease: "power2.inOut" }, 13.5 + D)
      .fromTo(".contact .eyebrow", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 14.5 + D)
      .fromTo(talkChars, { yPercent: 110, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: "power3.out", stagger: 0.04 }, 14.55 + D)
      .fromTo([".contact-grid", ".site-foot"], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 15.0 + D)
      .to(".finale .bars i", { autoAlpha: 0, duration: 0.6, stagger: { each: 0.04, from: "center" } }, 15.1 + D)
      .to({}, { duration: 0.4 }, 15.9 + D);
    field(14.6 + D, { energy: 1.1, center: 0.5, spread: 1.4, focus: 1 });

    const spacer = $("#spacer");
    spacer.style.height = tl.duration() * 70 + 100 + "vh";
    cleanups.push(() => { spacer.style.height = ""; });
    const st = ScrollTrigger.create({ animation: tl, trigger: spacer, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true });

    // ── Settle points: when scrolling stops, ease onto the nearest finished moment,
    // leaning the way you were heading.
    const roleRests = cards.slice(1).map((_, k) => roleBase + k + 1 + 0.8);
    const rests = [0, 2.0, 4.25, ...roleRests, 7.6 + D, 8.8 + D, 10.1 + D, 11.4 + D, 13.2 + D, tl.duration()];
    const toScroll = (t: number) => st.start + ((st.end - st.start) * t) / tl.duration();
    let settleTimer = 0, settling = false, lastDir = 1;
    const settle = () => {
      const t = ((scrollY - st.start) / (st.end - st.start)) * tl.duration();
      let i = rests.findIndex((r, k) => t >= r && t < (rests[k + 1] ?? Infinity));
      if (i < 0) i = t < 0 ? 0 : rests.length - 1;
      const a = rests[i], b = rests[i + 1] ?? a, frac = b > a ? (t - a) / (b - a) : 0;
      const target = lastDir > 0 ? (frac > 0.18 ? b : a) : (frac < 0.82 ? a : b);
      const y = toScroll(target);
      if (Math.abs(y - scrollY) < 3) return;
      settling = true;
      lenis.scrollTo(y, { duration: Math.min(1.1, 0.35 + Math.abs(y - scrollY) / 1400), easing: (x) => 1 - Math.pow(1 - x, 3), onComplete: () => { settling = false; } });
    };
    lenis.on("scroll", (l: Lenis) => {
      if (l.direction) lastDir = l.direction;
      if (settling) return;
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    });
    cleanups.push(() => clearTimeout(settleTimer));

    // ── Indicators and nav
    const pcount = $(".pcount"), dots = $$(".dots i");
    const sceneAt = [2.0, 4.25, 7.6 + D, 13.2 + D, tl.duration()];
    const atOf = (hash: string) => (hash === "#top" ? 0 : sceneAt[(SECTIONS as readonly string[]).indexOf(hash)]);
    const nav = navTracker(root);
    cleanups.push(nav.destroy);
    const sync = () => {
      const t = tl.time();
      const active = Math.max(0, Math.min(cards.length - 1, Math.floor(t - roleBase - 0.3)));
      marks.forEach((m, i) => m.classList.toggle("on", i === active));
      scenes[1].style.setProperty("--p", Math.max(0, Math.min(100, ((t - 2.6) / (3.6 + D)) * 100)) + "%");
      const p = t < 8.2 + D ? 0 : t < 9.5 + D ? 1 : t < 10.8 + D ? 2 : 3;
      pcount.textContent = "0" + Math.min(3, p + 1) + " / 03";
      dots.forEach((d, i) => d.classList.toggle("on", i === p));
      const s = t < 0.6 ? -1 : t < 3.0 ? 0 : t < 6.8 + D ? 1 : t < 12.0 + D ? 2 : t < 14.4 + D ? 3 : 4;
      nav.set(s);
    };
    tl.eventCallback("onUpdate", sync);
    // A refresh (e.g. once the page finishes loading) re-renders the timeline at its start and
    // then restores it without an update, which would leave the header saying "no section".
    ScrollTrigger.addEventListener("refresh", sync);
    cleanups.push(() => ScrollTrigger.removeEventListener("refresh", sync));
    marks[0]?.classList.add("on");
    // Section links (header nav, hero, back to top) jump to their scene's resting point.
    const jump = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const at = atOf(a.getAttribute("href")!);
      if (at === undefined) return;
      e.preventDefault();
      go(at);
    };
    // A neighbouring scene glides over. Anything further would fast-forward through every
    // scene in between, so instead the stage dips out, the story cuts to the target, and it
    // fades back in there.
    const fade = [stageEl, ".ascii-background"];
    let cut: gsap.core.Timeline | undefined;
    let aim: number | undefined; // where a glide in progress is heading
    /** Put the story at `at` at once, with no scrub catching up through the scenes between. */
    const cutTo = (at: number) => {
      lenis.resize(); // Lenis clamps to the scroll height it last measured, which may be stale
      lenis.scrollTo(toScroll(at), { immediate: true, force: true });
      ScrollTrigger.update();
      st.getTween()?.progress(1);
      tl.time(at);
    };
    const go = (at: number) => {
      const now = aim ?? tl.time();
      if (Math.abs(at - now) < 0.05 || cut?.isActive()) return;
      settling = true;
      clearTimeout(settleTimer);
      if (Math.abs(at - now) <= 2.4) {
        aim = at;
        lenis.scrollTo(toScroll(at), { duration: 1.1, easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), onComplete: () => { settling = false; aim = undefined; } });
        return;
      }
      const dir = at > now ? 1 : -1;
      aim = undefined;
      cut = gsap.timeline({ onComplete: () => { settling = false; } })
        .to(fade, { autoAlpha: 0, y: -14 * dir, duration: 0.32, ease: "power2.in" })
        .add(() => cutTo(at))
        .fromTo(fade, { y: 18 * dir }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" });
    };
    // ScrollTrigger only measures itself once the page has loaded, so measure now for the cut.
    if (deep) { history.scrollRestoration = "manual"; st.refresh(); cutTo(atOf(deepHash)); }
    // Someone edits the hash by hand, or follows an in-page link from elsewhere.
    const onHash = () => { const at = atOf(location.hash || "#top"); if (at !== undefined) go(at); };
    addEventListener("hashchange", onHash);
    cleanups.push(() => removeEventListener("hashchange", onHash));

    // Keyboard: arrows, Page Up/Down, Space and J/K step one moment of the story at a time
    // (native key scrolling would nudge a few pixels and then snap back); Home/End go to the ends.
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.closest?.("input, textarea, select, button, [contenteditable], [role=slider], iframe, .listen-dock")) return;
      const fwd = ["ArrowDown", "PageDown", "j", "J"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const back = ["ArrowUp", "PageUp", "k", "K"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!fwd && !back && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const from = aim ?? tl.time();
      const at = e.key === "Home" ? 0 : e.key === "End" ? tl.duration()
        : fwd ? rests.find((r) => r > from + 0.05) : rests.findLast((r) => r < from - 0.05);
      if (at !== undefined) go(at);
    };
    addEventListener("keydown", onKey);
    cleanups.push(() => removeEventListener("keydown", onKey));
    cleanups.push(() => { cut?.kill(); gsap.set(fade, { clearProps: "all" }); });
    root.addEventListener("click", jump);
    cleanups.push(() => root.removeEventListener("click", jump));
    // Keyboard: tabbing onto a link in a scene that isn't showing scrolls the story to it,
    // so focus never sits on something invisible.
    const panels = $$(".work .panel");
    const reveal = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.matches(":focus-visible") || !el.closest(".stage")) return;
      const panel = el.closest<HTMLElement>(".panel");
      const at = panel ? [7.6 + D, 8.8 + D, 10.1 + D, 11.4 + D][panels.indexOf(panel)]
        : el.closest(".hero") ? 0 : el.closest(".about") ? sceneAt[0] : el.closest(".exp") ? sceneAt[1]
        : el.closest(".skills") ? sceneAt[3] : el.closest(".finale") ? sceneAt[4] : undefined;
      if (at === undefined || Math.abs(toScroll(at) - scrollY) < 3) return;
      go(at);
    };
    root.addEventListener("focusin", reveal);
    cleanups.push(() => root.removeEventListener("focusin", reveal));
    // Development only: lets a moment of the story be inspected directly.
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __story: { tl, st, lenis, rests } });
  }, root);

  return () => {
    cleanups.forEach((f) => f());
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis.destroy();
    Object.assign(asciiScene, { energy: 1, center: 0.6, spread: 1, focus: 0, shift: 0 });
  };
}
