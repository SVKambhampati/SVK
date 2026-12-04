// All site content lives here — update this file to change anything on the site.

export interface ExperienceItem {
  period: string;
  location: string;
  isCurrent: boolean;
  role: string;
  company: string;
  bullets: string[];
}

export interface ProjectStat {
  label: string;
}

export interface ProjectCard {
  num: string;
  name: string;
  shortDesc: string;
  techDesc: string;
  stats: ProjectStat[];
  link?: { label: string; href: string };
  thumbnail?: { src: string; alt: string };
  isWide?: boolean;
  isSpan2?: boolean;
}

export interface SkillCategory {
  name: string;
  count: number;
  tags: string[];
}

// ─── Hero ──────────────────────────────────────────────────────────────────
export const hero = {
  pre: "CS · AI · Cloud · XR",
  name: { first: "Shreyas", last: "Kambhampati" },
} as const;

// ─── About ─────────────────────────────────────────────────────────────────
export const about = {
  photoSrc: "/images/shreyas.png",
  photoAlt: "Shreyas Kambhampati",
  /** The About portrait crossfades through these (4:5 crops, in public/images). */
  photos: [
    { src: "/images/about/suit.jpg", alt: "Shreyas in a dark suit, outdoors" },
    { src: "/images/about/lake-pier.jpg", alt: "Shreyas on a pier by a lake at dusk" },
    { src: "/images/about/falls.jpg", alt: "Shreyas at a waterfall overlook in the forest" },
    { src: "/images/about/fountain.jpg", alt: "Shreyas beside a reflecting pool on a sunny day" },
    { src: "/images/shreyas.png", alt: "Shreyas in sunglasses and a suit" },
  ],
  bio: [
    "Hi, I'm Shreyas, a third-year Computer Science student at Northeastern University, concentrating in Artificial Intelligence.",
    "I like building where software engineering, cloud infrastructure and AI meet. Most recently I interned at Manulife John Hancock, where I built internal tools, automated cloud workflows and an LLM-powered agent. On the side, I'm always building personal projects that push me as an engineer.",
    "Outside of tech, I'm a huge movie person, from Indian cinema to Hollywood. I love video games too, and away from a screen you'll usually find me playing badminton, basketball or just about any other sport.",
  ],
} as const;

// ─── Lately ────────────────────────────────────────────────────────────────
/** On repeat: shown under About, and played in order by "Listen with Shreyas". */
export const onRepeat = [
  { id: "1mv4lh1rW1K6xhxhJmEezy", title: "Music Sounds Better With You", artist: "Stardust", art: "/images/music/music-sounds-better.jpg" },
  { id: "5hTl2uxJGd1sbLtovguuuk", title: "Stars Align", artist: "Majid Jordan, Drake", art: "/images/music/stars-align.jpg" },
  { id: "5vRvTccr05SrSnqVvNAmVX", title: "Mr. Cool", artist: "Kenya Grace", art: "/images/music/mr-cool.jpg" },
  { id: "7koaKeYj2Xkw1vItkRUlX4", title: "Go Easy", artist: "Dua Lipa", art: "/images/music/go-easy.jpg" },
  { id: "3DjYU54tU6YCEy822r8TcY", title: "Ongoing Thing", artist: "20syl, Oddisee", art: "/images/music/ongoing-thing.jpg" },
] as const;

/** Games I'm playing now. */
export const playing = ["Grand Theft Auto VI", "The Legend of Zelda: Ocarina of Time"] as const;

/** Films I'm waiting for, with the date they come out. */
export const upNext = [
  { title: "Avengers: Doomsday", date: "Dec 18" },
  { title: "Dune: Part Three", date: "Dec 18" },
  { title: "Fauzi", date: "Mar 17" },
  { title: "Varanasi", date: "Apr 7" },
] as const;

// ─── Experience ────────────────────────────────────────────────────────────
export const experience: ExperienceItem[] = [
  {
    period: "June — Aug 2026",
    location: "Boston, MA · Hybrid",
    isCurrent: false,
    role: "Software Engineering Intern",
    company: "John Hancock / Manulife",
    bullets: [
      "Owned a production PostgreSQL performance-monitoring system that surfaces slow queries, alerts, and database load across 40+ Grafana dashboards.",
      "Moved the GitHub Copilot chargeback pipeline off a deprecated licensing API onto three Power Platform APIs, restoring accurate chargeback data across 1,452 environments.",
      "Built a FinOps agent on Azure AI Foundry that answers plain-language questions about Azure cost, forecasts, and resources, shaped directly with finance and leadership.",
    ],
  },
  {
    period: "Jan — April 2026",
    location: "Boston, MA · Hybrid",
    isCurrent: false,
    role: "Software Engineer",
    company: "Oasis at Northeastern",
    bullets: [
      "Built a real-time NLP pipeline and Flask API that reads Reddit, X, and StockTwits, scoring sentiment for 50+ equities with a fine-tuned finance transformer checked against actual market moves.",
      "Added Redis caching for frequent ticker lookups, cutting inference latency from 300ms to under 5ms at a 70% cache hit rate.",
    ],
  },
  {
    period: "May — Dec 2024",
    location: "Dallas, TX · Hybrid",
    isCurrent: false,
    role: "Research Intern, Multimodal Interactions Lab",
    company: "University of Texas at Dallas",
    bullets: [
      "Designed and validated spatial tracking algorithms for distributed XR systems.",
      "Built real-time IoT sync pipelines that keep state consistent across distributed nodes, with fault-tolerant propagation when a node drops.",
      "Built a haptic data visualization system in Unity that lets people feel shifts in a dataset through tactile feedback, not just see them.",
    ],
  },
  {
    period: "May — Dec 2023",
    location: "Alpharetta, GA · Remote",
    isCurrent: false,
    role: "Technical Communications Intern",
    company: "LexisNexis",
    bullets: [
      "Wrote technical documentation and produced media for developer-facing launches on the LexisNexis legal research platform.",
      "Designed motion graphics in After Effects and Photoshop for campaigns sent to tens of thousands of legal professionals.",
    ],
  },
  {
    period: "May — Jul 2023",
    location: "Atlanta, GA · On-site",
    isCurrent: false,
    role: "Software Developer Intern",
    company: "DeKalb County IT",
    bullets: [
      "Built a service that keeps shipping addresses in sync between Oracle EBS and Oracle Commerce Cloud, ending a recurring class of failed FedEx deliveries on county orders.",
      "Mapped fields between the two systems with no existing API contract and wrote PL/SQL checks that catch and correct mismatched addresses before shipment.",
    ],
  },
];

// ─── Projects ──────────────────────────────────────────────────────────────
export const projects: ProjectCard[] = [
  {
    num: "01",
    name: "SentimentSignal",
    shortDesc:
      "Turns Reddit, Twitter/X, and StockTwits noise into market signals — in real time.",
    techDesc:
      "Multi-source NLP pipeline across Reddit, X, and StockTwits. BERT classifier with custom financial vocab, async Python workers, Redis queuing — sub-200ms latency at 10k events/hr.",
    stats: [
      { label: "50+ equities" },
      { label: "<500ms" },
      { label: "3 sources" },
    ],
    link: {
      label: "sentimentsignal.vercel.app ↗",
      href: "https://sentimentsignal.vercel.app",
    },
    thumbnail: {
      src: "/images/thumb-sentimentsignal.jpg",
      alt: "SentimentSignal dashboard",
    },
    isSpan2: true,
  },
  {
    num: "02",
    name: "EnvisionVR",
    shortDesc:
      "VR curriculum for students who learn better by touching things. Anatomy, astronomy, geometry — on Meta Quest.",
    techDesc:
      "Unity XR on Meta Quest with C# hand-tracking controllers and procedural 3D scenes. Custom physics interactions, real-time haptics, and spatial audio — sustained 72fps across all modules.",
    stats: [
      { label: "72fps stable" },
      { label: "3 modules" },
      { label: "Meta Quest" },
    ],
  },
  {
    num: "03",
    name: "MovieMind",
    shortDesc:
      "Two filtering models, one engine. Ranked movie recommendations in under 100ms.",
    techDesc:
      "Hybrid collaborative + content-based filtering on 100k+ titles. Matrix factorization with cosine-similarity fallback, Flask REST API, in-memory model cache — P95 under 80ms.",
    stats: [
      { label: "100k+ titles" },
      { label: "P95 <80ms" },
      { label: "2 filters" },
    ],
    link: {
      label: "movimind.vercel.app ↗",
      href: "https://movimind.vercel.app",
    },
  },
  {
    num: "04",
    name: "AddressSync",
    shortDesc:
      "Stopped a recurring class of failed government deliveries. No API existed — so I reverse-engineered one.",
    techDesc:
      "PL/SQL validation layer bridging Oracle EBS and Commerce Cloud via reverse-engineered OCC REST API. Batch normalization to FedEx/USPS standards to reduce failed deliveries.",
    stats: [
      { label: "Address validation" },
      { label: "2 Oracle systems" },
      { label: "PL/SQL" },
    ],
  },
  {
    num: "05",
    name: "StyleForecast",
    shortDesc:
      "Recommends what to wear based on today's actual weather. Full-stack, your wardrobe, live forecast data.",
    techDesc:
      "Flask + SQLite wardrobe schema scored against OpenWeatherMap temperature, precipitation, and UV data. Weighted recommendation engine with server-side rendering and live forecast polling.",
    stats: [
      { label: "live forecast" },
      { label: "5 weather params" },
      { label: "full-stack" },
    ],
    link: {
      label: "thestyleforecast.vercel.app ↗",
      href: "https://thestyleforecast.vercel.app",
    },
  },
  {
    num: "06",
    name: "CloudOps Monitor",
    shortDesc:
      "Real-time Azure telemetry pipeline. Event-driven architecture built the way production monitoring systems actually work.",
    techDesc:
      "Flask backend streams health, metrics, and error events through Azure Event Hub. Decoupled producer/consumer design with Application Insights, Log Analytics, and Blob Storage.",
    stats: [{ label: "real-time" }, { label: "Event Hub" }, { label: "Azure" }],
    link: {
      label: "cloudopsmonitor.vercel.app ↗",
      href: "https://cloudopsmonitor.vercel.app",
    },
    isWide: true,
  },
  {
    num: "07",
    name: "Probe",
    shortDesc:
      "Adversarial AI security testing for clinical trial integrity, using isolated sandboxes to challenge fraud detection.",
    techDesc:
      "Built an LLM attacker that generated fabricated clinical trial sites inside isolated Daytona sandboxes. Hardened the fraud detector to catch every escape across four held-out attack runs, while the false-alarm rate on 1,000 reference sites remained at 3.9%.",
    stats: [
      { label: "4 held-out attack runs" },
      { label: "1,000 reference sites" },
      { label: "3.9% false alarms" },
    ],
    link: {
      label: "View repository ↗",
      href: "https://github.com/garvnn/probe",
    },
  },
  {
    num: "08",
    name: "CloudDeploy",
    shortDesc:
      "An end-to-end cloud platform that deploys containerized applications to Kubernetes through authenticated REST APIs.",
    techDesc:
      "Built with Next.js, TypeScript, Node.js/Express, PostgreSQL, and Kubernetes. Validated deployment workflows with pytest and integration tests; implemented health checks, structured logging, resource monitoring, and real-time diagnostic streaming.",
    stats: [
      { label: "Next.js / Express" },
      { label: "PostgreSQL" },
      { label: "Kubernetes" },
    ],
    link: {
      label: "View repository ↗",
      href: "https://github.com/SVKambhampati/CloudDeploy",
    },
  },
];

// ─── Skills ────────────────────────────────────────────────────────────────
export const skills: SkillCategory[] = [
  {
    name: "Languages",
    count: 9,
    tags: [
      "Python",
      "C++",
      "Java",
      "C#",
      "JavaScript",
      "TypeScript",
      "SQL",
      "Bash",
      "Swift",
    ],
  },
  {
    name: "Frameworks & Libraries",
    count: 7,
    tags: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "NumPy / Pandas",
      "Matplotlib",
      "Flask",
      "React",
    ],
  },
  {
    name: "Cloud & Infra",
    count: 7,
    tags: [
      "AWS",
      "Azure",
      "Docker",
      "Linux",
      "Git / GitHub",
      "CI / CD",
      "REST APIs",
    ],
  },
  {
    name: "XR & Methods",
    count: 7,
    tags: [
      "Unity",
      "Meta XR SDK",
      "Haptic Systems",
      "Spatial Computing",
      "HCI Research",
      "Agile / Scrum",
      "Multithreading",
    ],
  },
  {
    name: "Certifications",
    count: 7,
    tags: [
      "AWS Cloud Practitioner",
      "Azure Fundamentals · AZ-900",
      "Azure AI Fundamentals · AI-900",
      "Python Certified Developer · PCEP-30-01",
      "MySQL Developer",
      "Unity Game Dev Specialization",
      "Database for Full Stack Dev",
    ],
  },
];

// ─── Capabilities (cinematic Skills experience) ─────────────────────────────
export interface Capability {
  key: string;
  index: string; // "01"
  title: string;
  tagline: string; // one sentence — story, not a list
  tech: string[];
  project: { label: string; name: string; blurb: string };
  accent: string; // "r,g,b" for atmosphere + accents
}

export const capabilities: Capability[] = [
  {
    key: "ai",
    index: "01",
    title: "Artificial Intelligence",
    tagline:
      "Turning noisy, real-world signals into models that actually decide something.",
    tech: [
      "PyTorch",
      "TensorFlow",
      "FinBERT / NLP",
      "Scikit-learn",
      "Pandas · NumPy",
    ],
    project: {
      label: "Where I used it",
      name: "SentimentSignal",
      blurb:
        "A FinBERT pipeline scoring 50+ equities in real time from live Reddit, X, and StockTwits streams.",
    },
    accent: "59,130,246", // blue
  },
  {
    key: "swe",
    index: "02",
    title: "Software Engineering",
    tagline:
      "Full-stack systems built the way production software actually works.",
    tech: ["TypeScript", "React", "Flask", "REST APIs", "Python"],
    project: {
      label: "Where I used it",
      name: "MovieMind",
      blurb:
        "A hybrid recommendation engine ranking 100k+ titles with P95 latency under 80ms.",
    },
    accent: "229,231,235", // clean white
  },
  {
    key: "cloud",
    index: "03",
    title: "Cloud Engineering",
    tagline:
      "Infrastructure designed to stay observable, efficient, and cost-aware at scale.",
    tech: ["AWS", "Azure", "Docker", "CI / CD", "Event Hub"],
    project: {
      label: "Where I used it",
      name: "John Hancock · Manulife",
      blurb:
        "Cloud & FinOps work optimizing cost visibility and resource efficiency across distributed systems.",
    },
    accent: "34,211,238", // cyan
  },
  {
    key: "xr",
    index: "04",
    title: "Extended Reality",
    tagline:
      "Spatial, tactile interfaces where people feel data instead of only seeing it.",
    tech: ["Unity", "Meta XR SDK", "Haptics", "Spatial Computing", "C#"],
    project: {
      label: "Where I used it",
      name: "UTD HCI Research Lab",
      blurb:
        "A haptic data-visualization system in Unity with sub-50ms IoT spatial sync across hardware.",
    },
    accent: "167,139,250", // violet
  },
];

// ─── Contact ───────────────────────────────────────────────────────────────
export const contact = {
  heading: "Let's build something.",
  kicker: "Based in Atlanta & Boston",
  sub: "Let's connect if you're working on something cool — or if you just want to talk tech, opportunities, or anything else.",
  email: "kambhampati.s@northeastern.edu",
  linkedin: "https://linkedin.com/in/shreyas-kambhampati",
  github: "https://github.com/SVKambhampati",
  formspreeId: "mwpbpblk",
} as const;

// ─── Nav ───────────────────────────────────────────────────────────────────
export const nav = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Say hi", href: "#contact" },
] as const;

// ─── Scroll story (the current page) ────────────────────────────────────────
// Content for components/story. The older exports above still feed the legacy
// components, which the page no longer renders.

/** Which canvas drawing a project gets; see components/story/viz.ts. */
export type VizKind = "probe" | "deploy" | "tape" | "cube" | "rank" | "sync" | "weather" | "telemetry" | "vinyl";

export interface FeaturedProject {
  name: string;
  context: string;
  text: string;
  result: string;
  viz: VizKind;
  link: { label: string; href: string };
}

export const featured: FeaturedProject[] = [
  {
    name: "Probe",
    context: "HackHarvard 2026",
    text: "We used an LLM to fabricate clinical trial sites and tested which ones slipped past a fraud detector.",
    result: "Caught every escape across 4 held-out attack runs.",
    viz: "probe",
    link: { label: "GitHub ↗", href: "https://github.com/garvnn/probe" },
  },
  {
    name: "CloudDeploy",
    context: "Cloud infrastructure",
    text: "A Kubernetes deployment dashboard with authenticated APIs, persistent state, and live diagnostics.",
    result: "Dashboard to running workload, end to end.",
    viz: "deploy",
    link: { label: "GitHub ↗", href: "https://github.com/SVKambhampati/CloudDeploy" },
  },
  {
    name: "SentimentSignal",
    context: "Natural language processing",
    text: "Follows how people talk about 50+ equities on Reddit, X, and StockTwits.",
    result: "300ms → under 5ms with Redis caching.",
    viz: "tape",
    link: { label: "Live site ↗", href: "https://sentimentsignal.vercel.app" },
  },
];

export interface MoreWork {
  name: string;
  kind: string;
  text: string;
  viz: VizKind;
  href?: string;
  wide?: boolean;
}

export const moreWork: MoreWork[] = [
  { name: "EnvisionVR", kind: "XR · Education", viz: "cube", text: "VR curriculum on Meta Quest for students who learn by touching things." },
  { name: "MovieMind", kind: "Recommendations", viz: "rank", text: "Two filtering models, one engine. Ranked recommendations in under 100ms.", href: "https://movimind.vercel.app" },
  { name: "AddressSync", kind: "Systems integration", viz: "sync", text: "Reverse-engineered an API to stop a recurring class of failed government deliveries." },
  { name: "StyleForecast", kind: "Full-stack", viz: "weather", text: "Recommends what to wear from today's actual weather and your wardrobe.", href: "https://thestyleforecast.vercel.app" },
  { name: "CloudOps Monitor", kind: "Cloud telemetry", viz: "telemetry", text: "Real-time Azure telemetry through an event-driven pipeline, built the way production monitoring actually works.", href: "https://cloudopsmonitor.vercel.app" },
  { name: "Sleeve", kind: "macOS app", viz: "vinyl", text: "Turns the album you're playing into your Mac's desktop, with synced lyrics and a visualizer, at about 0.2% CPU." },
];

/** Skills grouped by what they're used for. */
export const skillGroups: [string, string[]][] = [
  ["Languages", ["Python", "TypeScript", "JavaScript", "Java", "C++", "C#", "SQL", "Swift", "Bash"]],
  ["AI & data", ["PyTorch", "TensorFlow", "Scikit-learn", "NumPy / Pandas", "Matplotlib"]],
  ["Web & APIs", ["React", "Flask", "REST APIs"]],
  ["Cloud & DevOps", ["AWS", "Azure", "Docker", "Linux", "Git / GitHub", "CI / CD"]],
  ["XR & HCI", ["Unity", "Meta XR SDK", "Haptic Systems", "Spatial Computing", "HCI Research"]],
  ["Engineering", ["Multithreading", "Agile / Scrum"]],
];

/** Certification name and exam code, when there is one. */
export const certifications: [string, string][] = [
  ["AWS Cloud Practitioner", ""],
  ["Azure Fundamentals", "AZ-900"],
  ["Azure AI Fundamentals", "AI-900"],
  ["Certified Entry-Level Python Programmer", "PCEP-30-01"],
  ["MySQL Developer", ""],
  ["Unity Game Development", ""],
  ["Database for Full Stack Development", ""],
];

export const resumeHref = "/Shreyas-Kambhampati-Resume.pdf";
