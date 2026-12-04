"use client";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const flows = {
  Probe: {
    label: "Testing the detector",
    steps: [
      {
        name: "Generate",
        title: "Create an adversarial trial site.",
        detail:
          "An LLM attacker generates fabricated site data inside an isolated Daytona sandbox. The test targets the monitoring system, not patient records.",
      },
      {
        name: "Challenge",
        title: "Find what the detector misses.",
        detail:
          "Fraud checks evaluate the fabricated site. Escapes expose gaps in the detector and become examples for hardening it.",
      },
      {
        name: "Harden",
        title: "Improve the checks without adding noise.",
        detail:
          "The detector is hardened against escapes while the false-alarm rate on the reference sites is tracked.",
      },
      {
        name: "Retest",
        title: "Evaluate on held-out attacks.",
        detail:
          "The hardened detector caught every escape across four held-out attack runs. False alarms across 1,000 reference sites remained at 3.9%.",
      },
    ],
  },
  CloudDeploy: {
    label: "Following a deployment",
    steps: [
      {
        name: "Request",
        title: "Start with a containerized application.",
        detail:
          "The Next.js dashboard sends a deployment request through an authenticated REST API.",
      },
      {
        name: "Coordinate",
        title: "Keep deployment state explicit.",
        detail:
          "A Node.js/Express backend and PostgreSQL support the deployment workflow behind the dashboard.",
      },
      {
        name: "Deploy",
        title: "Run the application on Kubernetes.",
        detail:
          "The platform deploys containerized applications to Kubernetes. Deployment workflows are validated with pytest and integration tests.",
      },
      {
        name: "Observe",
        title: "Make the running system inspectable.",
        detail:
          "Health checks, structured logs, resource monitoring, and live diagnostic streams give the deployment a visible operational state.",
      },
    ],
  },
};
function ArchitectureDrawing({
  name,
  active,
}: {
  name: keyof typeof flows;
  active: number;
}) {
  const labels =
    name === "Probe"
      ? [
          ["LLM ATTACKER", "Synthetic site"],
          ["FRAUD CHECKS", "Counterexample"],
          ["DETECTOR", "Updated checks"],
          ["HELD-OUT TEST", "Independent attacks"],
        ]
      : [
          ["DASHBOARD", "Container request"],
          ["API + DATABASE", "Deployment state"],
          ["KUBERNETES", "Running workload"],
          ["DIAGNOSTICS", "Logs & health"],
        ];
  return (
    <>
      <svg
        className="architecture-drawing"
        viewBox="0 0 800 250"
        role="img"
        aria-label={`${name} architecture: ${labels.map((label) => label[0]).join(" to ")}. Selected stage: ${labels[active][0]}.`}
      >
        <defs>
          <pattern
            id={`${name}-dots`}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".65" fill="currentColor" opacity=".15" />
          </pattern>
        </defs>
        <rect width="800" height="250" fill={`url(#${name}-dots)`} />
        <path className="architecture-wire" d="M105 125H695" />
        {name === "Probe" && (
          <path className="architecture-loop" d="M500 153V211H300V153" />
        )}
        {name === "CloudDeploy" && (
          <path
            className="architecture-loop"
            d="M500 153v45h90v-45M500 198h-90v-45"
          />
        )}
        {labels.map(([label, caption], index) => (
          <g
            key={label}
            className={`architecture-node ${index === active ? "is-active" : ""}`}
            transform={`translate(${25 + index * 195} 75)`}
          >
            <rect
              className="architecture-box"
              width="165"
              height="100"
              rx="2"
            />
            <path
              className="architecture-glyph"
              d={
                name === "Probe"
                  ? [
                      "M72 15h20v20H72zM78 10v5m8-5v5m-8 20v5m8-5v5",
                      "M72 15h20v20H72zm4 10 4 4 8-9",
                      "M72 15h20v20H72zm5 7h10m-10 6h10",
                      "M72 15h20v20H72zm4 10 4 4 8-9",
                    ][index]
                  : [
                      "M68 13h28v22H68zm0 6h28",
                      "M71 16q11-8 22 0v17q-11 8-22 0zm0 0q11 8 22 0",
                      "m82 10 14 8v16l-14 8-14-8V18zm-14 8 14 8 14-8m-14 8v16",
                      "M68 34h28m-25-5 6-8 7 4 9-12",
                    ][index]
              }
            />
            <text
              x="82.5"
              y="63"
              textAnchor="middle"
              className="architecture-label"
            >
              {label}
            </text>
            <text
              x="82.5"
              y="83"
              textAnchor="middle"
              className="architecture-caption"
            >
              {caption}
            </text>
          </g>
        ))}
        <circle
          className="architecture-signal"
          cx={107 + active * 195}
          cy="48"
          r="4"
        />
        <text
          x="400"
          y="238"
          textAnchor="middle"
          className="architecture-caption"
        >
          {name === "Probe"
            ? "Feedback from escapes informs detector hardening"
            : "Application state stays visible after deployment"}
        </text>
      </svg>
      <div
        className="architecture-mobile"
        role="img"
        aria-label={`${name} stages. Selected stage: ${labels[active][0]}.`}
      >
        {labels.map(([label, caption], index) => (
          <div key={label} className={index === active ? "is-active" : ""}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{label}</strong>
            <small>{caption}</small>
          </div>
        ))}
      </div>
    </>
  );
}
export function ProjectWalkthrough({ name }: { name: keyof typeof flows }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const flow = flows[name];
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const sequence = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top 85%",
            end: "top 35%",
            scrub: 0.6,
          },
        });
        sequence.from(".flow-trace", {
          scaleX: 0,
          transformOrigin: "left",
          ease: "none",
        });
        sequence.from(
          ".flow-node",
          { y: 12, opacity: 0.25, stagger: 0.1, ease: "none" },
          0,
        );
      }, root);

      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".flow-explanation > h4, .flow-explanation > p",
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.06,
          ease: "power2.out",
        },
      );
    }, root);
    return () => ctx.revert();
  }, [active]);
  return (
    <div className="walkthrough" ref={root}>
      <div className="walkthrough-heading">
        <span>{flow.label}</span>
        <span>Explore the steps</span>
      </div>
      <ArchitectureDrawing name={name} active={active} />
      <div className="flow-diagram">
        <div className="flow-trace" aria-hidden="true" />
        <div
          className="flow-tabs"
          role="tablist"
          aria-label={`${name} architecture`}
        >
          {flow.steps.map((step, index) => (
            <button
              className="flow-node"
              key={step.name}
              type="button"
              role="tab"
              id={`${name}-tab-${index}`}
              aria-selected={active === index}
              aria-controls={`${name}-panel`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                const target =
                  event.key === "ArrowRight"
                    ? (index + 1) % 4
                    : event.key === "ArrowLeft"
                      ? (index + 3) % 4
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? 3
                          : null;
                if (target !== null) {
                  event.preventDefault();
                  setActive(target);
                  document.getElementById(`${name}-tab-${target}`)?.focus();
                }
              }}
            >
              <span className="flow-dot" aria-hidden="true" />
              {step.name}
            </button>
          ))}
        </div>
      </div>
      <div
        className="flow-explanation"
        role="tabpanel"
        id={`${name}-panel`}
        aria-labelledby={`${name}-tab-${active}`}
        tabIndex={0}
      >
        <h4>{flow.steps[active].title}</h4>
        <p>{flow.steps[active].detail}</p>
        <div className="flow-controls">
          <span>
            Step {active + 1} of {flow.steps.length}
          </span>
          <button
            type="button"
            aria-label={`Previous ${name} step`}
            disabled={active === 0}
            onClick={() => setActive(active - 1)}
          >
            ← Previous
          </button>
          <button
            type="button"
            aria-label={`Next ${name} step`}
            disabled={active === flow.steps.length - 1}
            onClick={() => setActive(active + 1)}
          >
            Next →
          </button>
        </div>
      </div>
      <p className="flow-note">
        Architecture walkthrough · illustrative, not a live system
      </p>
    </div>
  );
}
