"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { RiArrowRightUpLine } from "@remixicon/react";
import { AsciiBackground } from "@/components/AsciiBackground";
import { ThemePicker } from "@/components/ThemePicker";
import { Button } from "@/components/base/buttons/button";
import { about, certifications, contact, experience, featured, moreWork, resumeHref, skillGroups } from "@/lib/data";
import { mountViz } from "./viz";
import { Lately } from "./Lately";
import { useAboutTick } from "./aboutClock";
import { STAGE_QUERY, buildStage } from "./stage";
import { SECTIONS, navTracker } from "./nav";

const NAV = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

/** One span per character, so the loader and the sign-off can animate letters. */
const Chars = ({ text }: { text: string }) => (
  <>
    {[...text].map((c, i) => (
      <span className="ch" aria-hidden="true" key={i}>
        {c === " " ? " " : c}
      </span>
    ))}
  </>
);

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Story() {
  const root = useRef<HTMLDivElement>(null);
  // The portrait changes on About's shared clock, together with the Lately rows.
  const photo = useAboutTick() % about.photos.length;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [menu, setMenu] = useState(false);

  // The phone menu closes on Escape, and gives focus back to its button.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      root.current?.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menu]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let unmountViz: (() => void) | undefined;
    let cancelled = false;
    const stageMedia = matchMedia(STAGE_QUERY);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    // Phones, short screens and reduced motion get the flowing layout,
    // with a light fade-up unless motion is reduced.
    let io: IntersectionObserver | undefined;
    const flow = () => {
      document.documentElement.classList.toggle("flow-motion", !reduced.matches);
      io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io?.unobserve(e.target); }
      }), { rootMargin: "0px 0px -10% 0px" });
      el.querySelectorAll("[data-reveal]").forEach((n) => io?.observe(n));
      // The current section is the last one whose top has passed 40% of the screen.
      const nav = navTracker(el);
      const targets = SECTIONS.map((h) => el.querySelector<HTMLElement>(h));
      let frame = 0;
      const track = () => {
        frame = 0;
        const line = innerHeight * 0.4;
        let i = -1;
        targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top <= line) i = k; });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = targets.length - 1;
        nav.set(i);
      };
      const onScroll = () => { frame ||= requestAnimationFrame(track); };
      addEventListener("scroll", onScroll, { passive: true });
      track();
      return () => {
        io?.disconnect();
        cancelAnimationFrame(frame);
        removeEventListener("scroll", onScroll);
        nav.destroy();
        document.documentElement.classList.remove("flow-motion");
      };
    };

    const start = () => {
      stop?.();
      const staged = stageMedia.matches;
      document.documentElement.classList.toggle("staged", staged);
      if (!staged) document.documentElement.classList.remove("booting");
      stop = staged ? buildStage(el) : flow();
    };

    document.fonts.ready.then(() => {
      if (cancelled) return;
      start();
      unmountViz = mountViz(el);
    });
    stageMedia.addEventListener("change", start);
    return () => {
      cancelled = true;
      stageMedia.removeEventListener("change", start);
      stop?.();
      unmountViz?.();
    };
  }, []);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch(`https://formspree.io/f/${contact.formspreeId}`, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Unable to send");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <div ref={root}>
      <AsciiBackground />
      <header className="site-header">
        <a className="logo" href="#top" aria-label="svk. Back to top">svk.</a>
        <nav aria-label="Sections">
          <div className="nav-links">
            <span className="nav-pill" aria-hidden="true" />
            {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
          </div>
          <ThemePicker />
          <button type="button" className="menu-toggle" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu((m) => !m)}>
            {menu ? "Close" : "Menu"}
          </button>
        </nav>
        {/* Phones: the section links open from a menu under the header. */}
        <div id="menu" className="menu-sheet" data-open={menu || undefined} inert={!menu} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
          {NAV.map((n) => <a key={n.href} href={n.href} className="serif">{n.label}</a>)}
        </div>
      </header>
      <div className="boot" aria-hidden="true"><b>svk.</b><i /></div>

      <main className="stage" id="top">
        {/* 1 · Hero and About share a scene: the name settles in beside the portrait. */}
        <section className="scene intro-s" aria-label="Introduction">
          <div className="inner intro">
            <div className="hero">
              <h1 className="name" aria-label="Shreyas Kambhampati">
                <span className="mask"><span className="serif"><Chars text="Shreyas" /></span></span>
                <span className="mask"><span><Chars text="Kambhampati" /></span></span>
                <i className="wline" aria-hidden="true" />
              </h1>
              <div className="hero-foot">
                <p>Computer Science &amp; AI student at Northeastern University.</p>
                <div>
                  <a className="link" href="#about">About me →</a>
                  <a className="link" href={resumeHref} {...external}>View résumé ↗</a>
                </div>
              </div>
            </div>
            <div className="about" id="about">
              <div className="about-left">
                <div className="slot" />
                <figure className="portrait" data-reveal>
                  {about.photos.map((p, i) => (
                    <Image key={p.src} src={p.src} alt={p.alt} fill sizes="(max-width: 899px) 260px, 420px" priority={i === 0}
                      className={i === photo ? "on" : i === (photo + about.photos.length - 1) % about.photos.length ? "was" : undefined} aria-hidden={i !== photo} />
                  ))}
                </figure>
              </div>
              <div className="about-copy">
                <h2 className="eyebrow" data-reveal>About</h2>
                <p className="lead" data-reveal>{about.bio[0]}</p>
                {about.bio.slice(1).map((t) => <p className="body" data-reveal key={t}>{t}</p>)}
                <Lately />
                <p className="acts" data-reveal>
                  <a className="link" href={contact.linkedin} {...external}>LinkedIn ↗</a>
                  <a className="link" href={resumeHref} {...external}>View résumé ↗</a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2 · Experience: the roles swap one at a time beside an index. */}
        <section className="scene exp" aria-label="Experience">
          <div className="inner">
            <div className="deck" id="experience">
              <h2 className="chapter" data-reveal><span className="mask"><span>Experience</span></span></h2>
              <div className="deck-grid">
                <ol className="deck-index">
                  {experience.map((r) => <li key={r.company}><span>{r.company}</span><small>{r.period}</small></li>)}
                </ol>
                <div className="deck-stage">
                  {experience.map((r) => (
                    <article className="deck-card" key={r.company} data-reveal>
                      <p className="eyebrow">{r.period} · {r.location}</p>
                      <h3>{r.company}</h3>
                      <p className="role">{r.role}</p>
                      {r.bullets.length > 0 && <ul>{r.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 · Projects: three featured panels slide across, then More work. */}
        <section className="scene work" aria-label="Projects">
          <div className="inner projects-inner" id="projects">
            <div className="projects-head">
              <h2 className="chapter" data-reveal>Featured projects</h2>
              <div aria-hidden="true">
                <span className="pcount">01 / 03</span>
                <div className="dots"><i className="on" /><i /><i /></div>
              </div>
            </div>
            <div className="rail">
              {featured.map((p, i) => (
                <article className="panel" key={p.name}>
                  <div className="lead-col">
                    <h3 data-reveal>{p.name}</h3>
                    <figure className="viz" data-viz={p.viz} data-reveal />
                  </div>
                  <div className="copy" data-reveal>
                    <p className="eyebrow">0{i + 1} · {p.context}</p>
                    <p className="lead">{p.text}</p>
                    <p className="body">{p.result}</p>
                    <p className="acts"><a className="link" href={p.link.href} {...external}>{p.link.label}</a></p>
                  </div>
                </article>
              ))}
              <article className="panel more">
                <h3 className="serif" data-reveal>More work</h3>
                <ul className="more-list">
                  {moreWork.map((m, i) => (
                    <li key={m.name} className={m.wide ? "wide" : undefined} data-reveal>
                      <div className="mw-top">
                        <span>{String(i + 4).padStart(2, "0")} · {m.kind}</span>
                        {m.href && <a className="link" href={m.href} {...external} aria-label={`${m.name} on ${m.href.includes("github.com") ? "GitHub" : "the web"}`}>{m.href.includes("github.com") ? "GitHub" : "Open"} ↗</a>}
                      </div>
                      <figure className="viz" data-viz={m.viz} />
                      <b>{m.name}</b>
                      <p>{m.text}</p>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* 4 · Skills: a spec sheet, with certifications beside it. */}
        <section className="scene skills" aria-label="Skills">
          <div className="inner skills-body" id="skills">
            <h2 className="chapter" data-reveal><span className="mask"><span>Skills</span></span></h2>
            <div className="skill-grid">
              <ul className="skill-rows">
                {skillGroups.map(([name, tags]) => (
                  <li key={name} data-reveal>
                    <h3>{name}</h3>
                    <div className="tags">{tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
                  </li>
                ))}
              </ul>
              <div className="certs" data-reveal>
                <h3>Certifications</h3>
                <ul>
                  {certifications.map(([n, code]) => (
                    <li className="cert" key={n}><span>{n}</span>{code && <small>{code}</small>}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5 · Contact */}
        <section className="scene finale" aria-label="Contact">
          <div className="bars" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
          <div className="inner contact" id="contact">
            <p className="eyebrow">Contact</p>
            <h2 aria-label="Let’s talk."><span className="mask"><span><Chars text="Let’s talk." /></span></span></h2>
            <div className="contact-grid" data-reveal>
              <div className="contact-side">
                <p className="body">{contact.sub}</p>
                <p className="acts">
                  <a className="link" href={`mailto:${contact.email}`}>Email ↗</a>
                  <a className="link" href={contact.linkedin} {...external}>LinkedIn ↗</a>
                  <a className="link" href={contact.github} {...external}>GitHub ↗</a>
                </p>
              </div>
              <form className="contact-form" onSubmit={sendMessage}>
                <div className="form-pair">
                  <label>Your name<input name="name" required autoComplete="name" placeholder="Alex Morgan" /></label>
                  <label>Email address<input name="email" type="email" required autoComplete="email" placeholder="alex@example.com" /></label>
                </div>
                <label>What’s on your mind?<textarea name="message" required rows={3} placeholder="Tell me a little about it…" /></label>
                <div className="form-foot">
                  <Button
                    variant="secondary"
                    trailingIcon={RiArrowRightUpLine}
                    type="submit"
                    aria-busy={status === "sending"}
                    disabled={status === "sending" || status === "sent"}
                  >
                    {status === "sending" ? "Sending…" : status === "sent" ? "Message sent" : "Send a message"}
                  </Button>
                  <p className="form-status" role="status">
                    {status === "error"
                      ? "Your message couldn’t be sent. Please try again or use the email link."
                      : status === "sent"
                        ? "Thanks for reaching out. I’ll be in touch."
                        : ""}
                  </p>
                </div>
              </form>
            </div>
            <footer className="site-foot">
              <span>© {new Date().getFullYear()} Shreyas Kambhampati</span>
              <a className="link" href="#top">Back to top ↑</a>
            </footer>
          </div>
        </section>
        <i className="split-edge" aria-hidden="true" />
        <i className="split-edge" aria-hidden="true" />
      </main>
      <div id="spacer" aria-hidden="true" />
    </div>
  );
}
