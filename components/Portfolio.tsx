"use client";
import { Button } from "@/components/base/buttons/button";
import { RiArrowRightUpLine } from "@remixicon/react";
import { AsciiBackground, asciiScene } from "./AsciiBackground";
import { ThemePicker } from "./ThemePicker";
import Image from "next/image";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, contact, experience, projects, skills } from "@/lib/data";

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="arrow">
      <path
        d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h16m-6-6 6 6-6 6"}
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
const featured = [projects[6], projects[7], projects[0]];
const additional = projects.filter((project) => !featured.includes(project));

export function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(
      {
        all: "all",
        reduced: "(prefers-reduced-motion: reduce)",
        desktop: "(min-width: 1001px) and (min-height: 761px)",
        // Scene holds need a mouse or trackpad; pinning feels sticky on touch.
        stage: "(min-width: 761px) and (min-height: 600px) and (hover: hover) and (pointer: fine)",
      },
      (context) => {
        if (context.conditions?.reduced) return;
        // Staged screens swap in layouts built for held scenes (see refinement.css).
        if (context.conditions?.stage) root.current?.classList.add("has-stage");
        const lenis = new Lenis({
          lerp: 0.09,
          smoothWheel: true,
          syncTouch: false,
          anchors: true,
        });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        // Scene jumps (carousel and role index) ask the page to scroll; removed on revert.
        const listeners: [string, EventListener][] = [];
        const listen = (type: string, fn: EventListener) => {
          window.addEventListener(type, fn);
          listeners.push([type, fn]);
        };
        const ctx = gsap.context(() => {
          gsap.from(".hero-line > span", {
            yPercent: 105,
            duration: 1.25,
            stagger: 0.13,
            ease: "power4.out",
            delay: 0.12,
          });
          gsap.from(".hero-intro, .hero-bottom", {
            opacity: 0,
            y: 16,
            duration: 0.9,
            stagger: 0.12,
            delay: 0.45,
          });
          gsap.from(".portrait-image", {
            clipPath: "inset(0 0 100% 0)",
            duration: 1.3,
            ease: "power3.inOut",
            scrollTrigger: {
              trigger: ".portrait",
              start: "top 85%",
              once: true,
            },
          });
          gsap.fromTo(
            ".portrait-image img",
            { scale: 1.14, yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: {
                trigger: ".portrait",
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
          // Scene 5: the tool tags arrive scattered and assemble into their rows.
          gsap.utils.toArray<HTMLElement>(".skill-row").forEach((row) => {
            const spread = window.innerWidth < 761 ? 0.35 : 1;
            gsap.from(row.querySelectorAll("p span"), {
              x: () => gsap.utils.random(-260, 260) * spread,
              y: () => gsap.utils.random(-140, 160) * spread,
              rotation: () => gsap.utils.random(-28, 28),
              scale: () => gsap.utils.random(0.7, 1.25),
              autoAlpha: 0,
              ease: "power2.out",
              stagger: { each: 0.04, from: "random" },
              scrollTrigger: { trigger: row, start: "top 98%", end: "top 62%", scrub: 0.9 },
            });
          });
          gsap.utils.toArray<HTMLElement>(".job").forEach((job) => {
            gsap.from(job, {
              "--rule-progress": 0,
              ease: "none",
              scrollTrigger: {
                trigger: job,
                start: "top 92%",
                end: "top 60%",
                scrub: 0.8,
              },
            });
          });
          // Chapter timelines use short holds only where the scene fits the viewport.
          // Full-size moves for any mouse-driven screen; touch and narrow screens get gentler ones.
          const compact = !context.conditions?.desktop && !context.conditions?.stage;
          const travel = compact ? 28 : 80;
          const fits = (selector: string) => {
            const scene = root.current?.querySelector<HTMLElement>(selector);
            return !!context.conditions?.stage && !!scene && scene.offsetHeight <= window.innerHeight;
          };

          // Scene 1 → 2: the hero holds while the name slides out through its masks;
          // About rises into the clear stage.
          const holdHero = fits(".hero");
          gsap.timeline({
            scrollTrigger: {
              trigger: ".hero",
              // The sticky header sits above the hero in flow; hold from the first scroll.
              start: () => "top " + (document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0) + "px",
              end: holdHero ? "+=" + Math.round(window.innerHeight * 0.75) : "bottom top",
              pin: holdHero,
              // No spacer: About rises while the name is still flying away, so no empty screen.
              pinSpacing: false,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
            defaults: { ease: "none" },
          })
            .to(".hero-bottom > *", { autoAlpha: 0, y: -24, duration: 0.15 }, 0)
            .to(".hero-description", { autoAlpha: 0, y: -32, duration: 0.2 }, 0.02)
            // The name leaves the way it arrived: each line slides up out of its own mask.
            .fromTo(".hero-line > span", { yPercent: 0 },
              { yPercent: -112, ease: "power3.in", duration: 0.34, stagger: 0.08, immediateRender: false }, 0.04)
            .to({}, { duration: 0.5 }, 0.5);

          // About arrives as its own scene rather than the next page.
          gsap.timeline({
            scrollTrigger: { trigger: ".about", start: "top bottom", end: "top 20%", scrub: 0.8 },
            defaults: { ease: "none" },
          })
            .from(".about-heading", { autoAlpha: 0, scale: 0.82, y: travel, transformOrigin: "left center" }, 0)
            .from(".portrait", { autoAlpha: 0, scale: 0.86, transformOrigin: "center" }, 0.08)
            .from(".about-copy > *", { autoAlpha: 0, y: travel * 0.6, stagger: 0.05 }, 0.12);

          // Scene 2 → rest: once About fills the screen it holds for a beat,
          // dissolves, and only then does Experience rise into the empty stage.
          // Hold with the heading where every section heading lands, just below the header.
          const aboutScene = root.current?.querySelector<HTMLElement>(".about");
          const aboutHeading = root.current?.querySelector<HTMLElement>(".about-heading");
          const headingLine = 130;
          const holdAbout = !!context.conditions?.stage && !!aboutScene && !!aboutHeading &&
            aboutScene.offsetHeight - aboutHeading.offsetTop + headingLine <= window.innerHeight;
          const aboutStart = () => holdAbout && aboutHeading
            ? "top " + (headingLine - aboutHeading.offsetTop) + "px"
            : "bottom 70%";
          const aboutHold = Math.round(window.innerHeight * 0.3);
          // A brief hold so About can be read as a whole…
          const aboutPin = holdAbout
            ? ScrollTrigger.create({
              trigger: ".about", start: aboutStart, end: "+=" + aboutHold, pin: true,
              invalidateOnRefresh: true,
            })
            : null;
          // …then it splits apart while it scrolls away, with Experience already rising.
          gsap.timeline({
            scrollTrigger: {
              trigger: ".about",
              // Starts exactly where the hold lets go.
              start: aboutPin ? () => aboutPin.end : "bottom 70%",
              end: "+=" + Math.round(window.innerHeight * 0.55),
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
            defaults: { ease: "none" },
          })
            .to(".about-heading h2", { autoAlpha: 0, y: -travel * 0.5, duration: 0.4 }, 0)
            .to(".portrait-image", {
              x: () => -window.innerWidth * (compact ? 0.15 : 0.3), rotation: compact ? -3 : -6,
              autoAlpha: 0, ease: "power2.in", duration: 0.7,
            }, 0.05)
            .to(".about-copy", {
              x: () => window.innerWidth * (compact ? 0.2 : 0.45), autoAlpha: 0,
              ease: "power2.in", duration: 0.7,
            }, 0.05);

          // Later chapters dim and lift as the next one takes the stage.
          [".more-work", ".skills"].forEach((selector) => {
            gsap.to(selector, {
              autoAlpha: 0.12, y: -travel * 0.6, ease: "none",
              scrollTrigger: { trigger: selector, start: "bottom 55%", end: "bottom 5%", scrub: 0.8 },
            });
          });
          const chapter = (trigger: string, end = "top 25%") =>
            gsap.timeline({
              scrollTrigger: { trigger, start: "top 92%", end, scrub: 0.65 },
              defaults: { ease: "none" },
            });

          chapter(".experience")
            .from(".experience-intro", { autoAlpha: 0, y: travel }, 0)
            // The heading wipes on from the start edge as the stage clears.
            .fromTo(".experience-intro h2", { clipPath: "inset(-10% 100% -10% 0%)" },
              { clipPath: "inset(-10% 0% -10% 0%)", ease: "power2.out" }, 0.05)
            .from(".experience-list, .role-stage, .role-index", { autoAlpha: 0, y: travel * 1.2, stagger: 0.05 }, 0.15);
          gsap.fromTo(".experience-list",
            { "--timeline-progress": 0 },
            { "--timeline-progress": 1, ease: "none",
              scrollTrigger: {
                trigger: ".experience-list", start: "top 65%", end: "bottom 55%",
                scrub: 0.4,
              },
            },
          );
          // Scene 3: Experience holds and deals one role at a time; the index on the
          // left tracks where you are and jumps straight to a role when clicked.
          const roleCards = gsap.utils.toArray<HTMLElement>(".role-card");
          const roleMarks = gsap.utils.toArray<HTMLElement>(".role-index button");
          const expScene = root.current?.querySelector<HTMLElement>(".experience");
          const expHeading = root.current?.querySelector<HTMLElement>(".experience-intro");
          const holdRoles = !!context.conditions?.stage && !!expScene && !!expHeading &&
            roleCards.length > 1 &&
            expScene.offsetHeight - expHeading.offsetTop + headingLine <= window.innerHeight;
          let roleTimeline: gsap.core.Timeline | null = null;
          if (holdRoles) {
            gsap.set(roleCards.slice(1), { autoAlpha: 0 });
            const markRole = () => {
              const t = roleTimeline?.time() ?? 0;
              const active = Math.min(roleCards.length - 1, Math.floor(t + 0.25));
              roleMarks.forEach((mark, k) => mark.classList.toggle("is-active", k === active));
              root.current?.style.setProperty(
                "--role-progress", String(t / (roleTimeline?.duration() || 1)),
              );
            };
            roleTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: ".experience",
                start: () => "top " + (headingLine - expHeading.offsetTop) + "px",
                end: "+=" + Math.round(window.innerHeight * 0.6 * roleCards.length),
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
              defaults: { ease: "none" },
              onUpdate: markRole,
            });
            roleCards.forEach((card, i) => {
              if (i > 0) {
                roleTimeline!.fromTo(card, { autoAlpha: 0, y: 48 },
                  { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, i - 0.28);
              }
              if (i < roleCards.length - 1) {
                // Leaves before the next one lands, so two roles never read on top of each other.
                roleTimeline!.to(card, { autoAlpha: 0, y: -40, duration: 0.3, ease: "power2.in" }, i + 0.4);
              }
            });
            roleTimeline.to({}, { duration: 0.6 }, roleCards.length - 0.75);
            markRole();
          }
          function goToRole(event: Event) {
            const st = roleTimeline?.scrollTrigger;
            if (!st || !roleTimeline) return;
            const i = (event as CustomEvent<number>).detail;
            const t = i === 0 ? 0 : i + 0.3;
            lenis.scrollTo(st.start + ((st.end - st.start) * t) / roleTimeline.duration());
          }
          listen("roles:go", goToRole);
          // Triggers inside a held scene must know about the hold, or they fire mid-scene.
          gsap.to(".experience-layout", {
            autoAlpha: 0.12, y: -travel * 0.6, ease: "none",
            scrollTrigger: {
              trigger: ".experience-layout", start: "bottom 55%", end: "bottom 5%", scrub: 0.8,
              pinnedContainer: holdRoles ? ".experience" : undefined,
            },
          });

          gsap.utils.toArray<HTMLElement>(".job").forEach((job) => {
            gsap.from(job.querySelector("summary"), {
              opacity: 0.65, ease: "none",
              scrollTrigger: { trigger: job, start: "top 90%", end: "top 65%", scrub: 0.5 },
            });
          });

          let projectTimeline: gsap.core.Timeline | null = null;
          function goToProject(event: Event) {
            const st = projectTimeline?.scrollTrigger;
            if (!st || !projectTimeline) return;
            const t = 0.1 + 1.2 * ((event as CustomEvent<number>).detail / 2);
            lenis.scrollTo(st.start + ((st.end - st.start) * t) / projectTimeline.duration());
          }
          listen("showcase:go", goToProject);
          const projectStage = root.current?.querySelector<HTMLElement>(".project-scene");
          // Only stage a scene that fits: zoomed browsers and short screens flow normally.
          const canHoldProjects = !!context.conditions?.stage && !!projectStage &&
            projectStage.offsetHeight + headingLine <= window.innerHeight;
          if (canHoldProjects) {
            // Scene 4 arrives like Experience: the heading wipes on from the start edge
            // and the cards are dealt in from the side they will travel toward…
            const track = root.current!.querySelector<HTMLElement>(".carousel-track")!;
            track.classList.add("is-scrubbed");
            track.scrollLeft = 0;
            const range = () => Math.max(0, track.scrollWidth - track.clientWidth);
            gsap.timeline({
              scrollTrigger: {
                trigger: ".project-scene", start: "top 92%", end: "top " + headingLine + "px",
                scrub: 0.7, invalidateOnRefresh: true,
              },
              defaults: { ease: "none" },
            })
              .fromTo(".project-scene h2", { clipPath: "inset(-10% 100% -10% 0%)" },
                { clipPath: "inset(-10% 0% -10% 0%)", ease: "power2.out", duration: 0.5 }, 0)
              .fromTo(".carousel-track .field-study",
                { x: () => window.innerWidth * 0.45, autoAlpha: 0 },
                { x: 0, autoAlpha: 1, ease: "power3.out", duration: 0.6, stagger: 0.1 }, 0.15)
              .fromTo(".carousel-nav", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 0.7);
            // …then it holds with the heading on the shared line while the scroll
            // carries the cards sideways, one story after another.
            projectTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: ".project-scene",
                start: "top " + headingLine + "px",
                end: () => "+=" + Math.round(window.innerHeight * 0.25 + range() * 2.4),
                pin: true,
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
              defaults: { ease: "none" },
            })
              .fromTo(track, { scrollLeft: 0 }, { scrollLeft: range, duration: 1.2, ease: "power1.inOut" }, 0.1)
              .to({}, { duration: 0.15 }, 1.3);
          } else {
            gsap.timeline({
              scrollTrigger: { trigger: ".project-scene", start: "top 90%", end: "top 20%", scrub: 0.7 },
              defaults: { ease: "none" },
            })
              .from(".project-scene h2", { opacity: 0.65, duration: 0.4 }, 0)
              .from(".featured-carousel", {
                clipPath: "inset(0 5% 0 5%)", y: 40, scale: 0.94, duration: 0.65,
              }, 0.1);
          }

          // The background answers each scene, so the page reads as one continuous piece.
          const fieldStates: [string, Partial<typeof asciiScene>][] = [
            [".about", { energy: 0.45, center: 0.9, spread: 0.8, focus: 0 }],
            [".experience", { energy: 0.6, center: 0.35, spread: 1, focus: 0 }],
            [".work", { energy: 1.35, center: 0.55, spread: 1.7, focus: 0.2 }],
            [".skills", { energy: 0.5, center: 0.75, spread: 0.9, focus: 0 }],
            [".contact", { energy: 1.1, center: 0.5, spread: 1.4, focus: 1 }],
          ];
          let previous = { energy: 1, center: 0.6, spread: 1, focus: 0 };
          fieldStates.forEach(([trigger, state], index) => {
            const next = { ...previous, ...state };
            gsap.fromTo(asciiScene, { ...previous }, {
              ...next, ease: "none", immediateRender: index === 0,
              scrollTrigger: { trigger, start: "top 85%", end: "top 25%", scrub: 1 },
            });
            previous = next;
          });

          chapter(".skills")
            .from(".skills > .section-heading", { autoAlpha: 0, y: travel }, 0);
          gsap.utils.toArray<HTMLElement>(".skill-row").forEach((row) => {
            gsap.from(row, {
              opacity: 0.65,
              ease: "none",
              scrollTrigger: { trigger: row, start: "top 95%", end: "top 65%", scrub: 0.7 },
            });
          });

          chapter(".contact", "top 20%")
            // Final scene: the invitation starts screen-sized and settles into place.
            .from(".contact-heading", {
              y: compact ? travel * 2 : travel * 3, scale: compact ? 1.7 : 3,
              transformOrigin: "left center", autoAlpha: 0, ease: "sine.out",
            }, 0)
            .from(".contact-copy", { y: travel * 0.6, opacity: 0.2 }, 0.2)
            .from(".contact-form", { y: travel, opacity: 0.2 }, 0.35);

          gsap.utils
            .toArray<HTMLElement>(".project-panel-trigger")
            .forEach((panel) => {
              gsap.from(panel, {
                y: 32,
                opacity: 0.4,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 98%",
                  end: "top 78%",
                  scrub: 0.7,
                },
              });
            });
          gsap.to(".reading-progress", {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: true },
          });
        }, root);
        return () => {
          root.current?.classList.remove("has-stage");
          root.current?.querySelector(".carousel-track")?.classList.remove("is-scrubbed");
          listeners.forEach(([type, fn]) => window.removeEventListener(type, fn));
          gsap.ticker.remove(tick);
          lenis.destroy();
          ctx.revert();
        };
      },
    );
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    // Native disclosure panels change document height; keep scroll cues aligned.
    const refresh = () => ScrollTrigger.refresh();
    // Only disclosure panels change layout; dialogs also fire "toggle".
    const onToggle = (event: Event) => {
      if (event.target instanceof HTMLDetailsElement) refresh();
    };
    const element = root.current;
    element?.addEventListener("toggle", onToggle, true);
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) refresh();
    });
    return () => {
      mounted = false;
      element?.removeEventListener("toggle", onToggle, true);
      media.revert();
    };
  }, []);
  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(
        `https://formspree.io/f/${contact.formspreeId}`,
        {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        },
      );
      if (!response.ok) throw new Error("Unable to send");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }
  const toggleExperience = (selected: HTMLDetailsElement) => {
    const expand = selected.dataset.expanded
      ? selected.dataset.expanded !== "true"
      : !selected.open;
    root.current
      ?.querySelectorAll<HTMLDetailsElement>(".job")
      .forEach((panel) => {
        const next = panel === selected && expand;
        panel.dataset.expanded = String(next);
        gsap.killTweensOf(panel);
        const start = panel.getBoundingClientRect().height;
        panel.style.height = "auto";
        panel.open = next;
        const end = panel.getBoundingClientRect().height;
        panel.open = true;
        gsap.fromTo(
          panel,
          { height: start },
          {
            height: end,
            duration: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? 0
              : 0.55,
            ease: "power3.inOut",
            onComplete: () => {
              panel.open = next;
              panel.style.height = "auto";
              ScrollTrigger.refresh();
            },
          },
        );
      });
  };
  const closeMenu = () => setMenuOpen(false);
  return (
    <div ref={root}>
      <AsciiBackground />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <a
          className="wordmark"
          href="#home"
          aria-label="Shreyas Kambhampati home"
          onClick={closeMenu}
        >
          svk<span>.</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#contact">
            Let’s talk <Arrow diagonal />
          </a>
        </nav>
        <ThemePicker />
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Close −" : "Menu +"}
        </button>
        {menuOpen && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Mobile navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeMenu();
                document
                  .querySelector<HTMLButtonElement>(".menu-toggle")
                  ?.focus();
              }
            }}
          >
            {[
              ["About", "about"],
              ["Experience", "experience"],
              ["Projects", "projects"],
              ["Contact", "contact"],
            ].map(([label, id]) => (
              <a href={`#${id}`} key={id} onClick={closeMenu}>
                {label}
                <Arrow diagonal />
              </a>
            ))}
          </nav>
        )}
        <div className="reading-progress" />
      </header>
      <main id="main">
        <section id="home" className="hero section-shell">
          <div className="hero-composition">
            <div className="hero-identity">
              <h1 className="hero-title">
                <span className="hero-line">
                  <span>Shreyas</span>
                </span>
                <span className="hero-line">
                  <span>Kambhampati</span>
                </span>
              </h1>
              <p className="hero-description">
                Computer Science & AI student at Northeastern University.
              </p>
            </div>
          </div>
          <div className="hero-bottom">
            <a className="text-link" href="#about">
              Meet Shreyas <Arrow />
            </a>
            <a className="text-link" href="/Shreyas-Kambhampati-Resume.pdf" target="_blank" rel="noopener noreferrer">
              View résumé <Arrow diagonal />
            </a>
          </div>
        </section>
        <section id="about" className="about section-shell">
          <div className="about-heading" data-reveal>
            <h2>
              About me
            </h2>
          </div>
          <div className="about-grid">
            <figure className="portrait" data-reveal>
              <div className="portrait-image">
                <Image
                  src={about.photoSrc}
                  alt={about.photoAlt}
                  fill
                  sizes="(max-width: 760px) 280px, (max-width: 1000px) 340px, 360px"
                />
              </div>
            </figure>
            <div className="about-copy" data-reveal>
              <p className="about-lead">
                I’m Shreyas, a Computer Science & AI student at Northeastern.
              </p>
              <p>
                I started with hardware experiments and small programs. Today,
                I work on cloud infrastructure, machine learning, and real-time systems.
              </p>
              <p>
                I’ve worked on cloud infrastructure at John Hancock / Manulife,
                real-time sentiment pipelines at Northeastern, and haptic data
                visualization in a research lab at UT Dallas.
              </p>
              <p>
                My projects explore how systems behave under pressure: deploying
                containers, testing fraud detectors against adaptive attacks,
                and making noisy data useful.
              </p>
              <p>Outside of engineering, I enjoy badminton, movies, and gaming.</p>
              <div className="about-actions">
              <a
                className="text-link"
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn <Arrow diagonal />
              </a>
              <a
                className="text-link resume-link"
                href="/Shreyas-Kambhampati-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                View résumé <Arrow diagonal />
              </a>
              </div>
            </div>
          </div>
        </section>
        <section id="experience" className="experience section-shell">
          <div className="experience-layout">
            <div className="experience-intro" data-reveal>
                <h2>
                Experience
              </h2>
              <ol className="role-index" aria-label="Roles">
                {experience.map((job, i) => (
                  <li key={job.company}>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent("roles:go", { detail: i }))}
                    >
                      {job.company}
                      <span>{job.period}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="role-stage">
              {experience.map((job) => (
                <article className="role-card" key={job.company}>
                  <p className="role-period">{job.period} · {job.location}</p>
                  <h3>{job.company}</h3>
                  <p className="role-title">{job.role}</p>
                  <ul>
                    {job.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="experience-list">
              {experience.map((job, index) => (
                <details
                  className="job"
                  key={job.company}
                  open={index === 0}
                  data-reveal
                >
                  <summary
                    onClick={(event) => {
                      event.preventDefault();
                      toggleExperience(
                        event.currentTarget.parentElement as HTMLDetailsElement,
                      );
                    }}
                  >
                    <span className="job-period">
                      {job.period}
                      {job.isCurrent && (
                        <span className="current-mark">Current</span>
                      )}
                    </span>
                    <h3>{job.company}</h3>
                    <span className="job-role">{job.role}</span>
                    <span className="plus" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <div className="job-body">
                    <p className="eyebrow">{job.location}</p>
                    <ul>
                      {job.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section id="projects" className="work section-shell">
          <div className="project-scene">
          <div className="section-heading" data-reveal>
            <h2>Featured projects</h2>
          </div>
          <ProjectShowcase />
          </div>
          <div className="more-work" data-reveal>
            <p className="eyebrow">Other projects</p>
            {additional.map((project) => (
              <details className="project-row" key={project.num}>
                <summary>
                  <h3>{project.name}</h3>
                  <span className="row-subtitle">
                    {
                      (
                        {
                          EnvisionVR: "Extended reality",
                          MovieMind: "Recommendation systems",
                          AddressSync: "Enterprise integration",
                          StyleForecast: "Full-stack development",
                          "CloudOps Monitor": "Cloud infrastructure",
                        } as Record<string, string>
                      )[project.name]
                    }
                  </span>
                  <span className="plus" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="project-row-body">
                  <p>{project.shortDesc}</p>
                  <p>{project.techDesc}</p>
                  {project.link && (
                    <a
                      className="text-link"
                      href={project.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Explore project <Arrow diagonal />
                    </a>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
        <section id="skills" className="skills section-shell">
          <div className="section-heading" data-reveal>
            <h2>
              Tools & technologies
            </h2>
          </div>
          <div className="skills-list">
            {skills.map((category) => (
              <div className="skill-row" key={category.name} data-reveal>
                <h3>{category.name}</h3>
                <p>
                  {category.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section id="contact" className="contact section-shell">
          <div className="contact-heading" data-reveal>
            <h2>
              Let’s talk.
            </h2>
          </div>
          <div className="contact-grid">
            <div className="contact-copy" data-reveal>
              <p>
                For opportunities, collaborations, or a conversation about what you’re building.
              </p>
              <a className="email-link" href={`mailto:${contact.email}`}>
                {contact.email}
                <Arrow diagonal />
              </a>
              <div className="social-links">
                <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn <Arrow diagonal />
                </a>
                <a
                  href={contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub <Arrow diagonal />
                </a>
              </div>
            </div>
            <form onSubmit={sendMessage} className="contact-form" data-reveal>
              <div className="form-pair">
                <label>
                  Your name
                  <input
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Alex Morgan"
                  />
                </label>
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="alex@example.com"
                  />
                </label>
              </div>
              <label>
                What’s on your mind?
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder="Tell me a little about it…"
                />
              </label>
              <Button
                variant="secondary"
                trailingIcon={RiArrowRightUpLine}
                className="send-button min-h-12"
                aria-busy={status === "sending"}
                type="submit"
                disabled={status === "sending" || status === "sent"}
              >
                {status === "sending"
                  ? "Sending…"
                  : status === "sent"
                    ? "Message sent. Thank you."
                    : "Send a message"}
              </Button>
              <p className="form-status" role="status">
                {status === "error"
                  ? "Your message couldn’t be sent. Please try again or use the email link."
                  : status === "sent"
                    ? "Thanks for reaching out. I’ll be in touch."
                    : ""}
              </p>
            </form>
          </div>
          <footer>
            <a className="wordmark" href="#home">
              svk.
            </a>
            <span>© {new Date().getFullYear()} Shreyas Kambhampati</span>
            <a className="text-link" href="#home">
              Back to top ↑
            </a>
          </footer>
        </section>
      </main>
    </div>
  );
}
