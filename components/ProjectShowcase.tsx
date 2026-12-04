"use client";
import { Button, Glass } from "glisse";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ProjectWalkthrough } from "./ProjectWalkthrough";
const stories = [
  {
    name: "Probe",
    context: "HackHarvard 2026",
    description:
      "We used an LLM to fabricate clinical trial sites and tested which ones slipped past a fraud detector.",
    note: "After hardening the checks, the detector caught every escape in four held-out runs. The false alarm rate stayed at 3.9% on 1,000 reference sites.",
    label: "Held-out evaluation",
    lines: [
      "Attack runs: 4",
      "Escapes caught: all",
      "Reference sites: 1,000",
      "False alarms: 3.9%",
    ],
    result: "Caught every escape across 4 held-out attack runs, with false alarms flat at 3.9% on 1,000 real sites.",
    href: "https://github.com/garvnn/probe",
  },
  {
    name: "CloudDeploy",
    context: "Cloud infrastructure",
    description:
      "A Kubernetes deployment dashboard with authenticated APIs, persistent deployment state, and live workload diagnostics.",
    note: "An authenticated Express API handles deployment requests. PostgreSQL keeps the deployment state; health checks and logs show how the workload is running.",
    label: "Deployment path",
    lines: [
      "Dashboard → Express API",
      "            ↓",
      "         Kubernetes",
      "            ↓",
      "      Health checks + logs",
    ],
    result: "Ships containerized apps to Kubernetes through authenticated REST APIs, end to end from dashboard to running workload.",
    href: "https://github.com/SVKambhampati/CloudDeploy",
  },
  {
    name: "SentimentSignal",
    context: "Natural language processing",
    description:
      "SentimentSignal follows how people talk about more than 50 equities on Reddit, X, and StockTwits.",
    note: "Async Python workers normalize the posts. A BERT classifier trained with financial vocabulary labels each one bullish, bearish, or neutral.",
    label: "Classifier output",
    lines: ["bullish", "bearish", "neutral"],
    result: "Redis caching cut inference latency from 300ms to under 5ms across 50+ tracked equities.",
    href: "https://sentimentsignal.vercel.app/",
  },
];
export function ProjectShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const [detail, setDetail] = useState<"Probe" | "CloudDeploy">("Probe");
  // The dialog lives on <body> so pinning can never pull it out of the top layer.
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => setPortalReady(true), []);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(pref.matches);
    sync();
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, []);
  // On a staged screen the page scroll drives the track, so the controls ask the
  // page to scroll there; elsewhere they scroll the track directly.
  const move = (index: number) => {
    const track = root.current!;
    const i = Math.max(0, Math.min(stories.length - 1, index));
    if (track.classList.contains("is-scrubbed")) {
      window.dispatchEvent(new CustomEvent("showcase:go", { detail: i }));
      return;
    }
    const max = track.scrollWidth - track.clientWidth;
    track.scrollTo({ left: (max * i) / (stories.length - 1), behavior: reduced ? "instant" : "smooth" });
  };
  return (
    <>
      <section
        className="featured-carousel"
        aria-label="Featured projects"
        aria-roledescription="carousel"
      >
        <Glass
          className="carousel-nav"
          role="group"
          aria-label="Carousel controls"
        >
          <span>
            {selected + 1} / {stories.length}
          </span>
          <Button
            variant="glass"
            icon={<RiArrowLeftLine size={16} aria-hidden="true" />}
            aria-label="Previous project"
            onClick={() => move(selected - 1)}
          />
          <Button
            variant="glass"
            icon={<RiArrowRightLine size={16} aria-hidden="true" />}
            aria-label="Next project"
            onClick={() => move(selected + 1)}
          />
        </Glass>
        <div
          data-glisse-backdrop
          className="carousel-track"
          ref={root}
          tabIndex={0}
          aria-label="Project slides"
          data-lenis-prevent-horizontal
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              e.preventDefault();
              move(selected + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
          onScroll={(e) => {
            const t = e.currentTarget;
            const max = t.scrollWidth - t.clientWidth;
            setSelected(max > 0 ? Math.round((t.scrollLeft / max) * (stories.length - 1)) : 0);
          }}
        >
          {stories.map((story, n) => {
            const i = n;
            return (
              <article
                className="showcase-card field-study"
                key={n}
                id={`case-${story.name.toLowerCase()}`}
              >
                <div className="project-card-meta"><p className="showcase-top">{story.context}</p></div>
                <div className="showcase-body">
                  <div>
                    <h3>{story.name}</h3>
                    <p className="study-description">{story.description}</p>
                    <p className="study-result">{story.result}</p>

                    <div className="study-actions">
                      <a
                        href={story.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {i === 2 ? "Open SentimentSignal" : "GitHub"} ↗
                      </a>
                      {i < 2 && (
                        <button
                            onClick={() => {
                            setDetail(i === 0 ? "Probe" : "CloudDeploy");
                            dialog.current?.showModal();
                          }}
                        >
                          How it works →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      {portalReady &&
        createPortal(
          <dialog
            className="study-dialog"
            ref={dialog}
            aria-label={detail + " walkthrough"}
            data-lenis-prevent
          >
            <button onClick={() => dialog.current?.close()}>Close ×</button>
            {/* Mount the selected diagram independently of the pinned stage. */}
            <ProjectWalkthrough key={detail} name={detail} />
          </dialog>,
          document.body,
        )}
    </>
  );
}
