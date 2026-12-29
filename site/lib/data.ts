// All site content lives here — update this file to change anything on the site.

export interface ExperienceItem {
  period: string;
  location: string;
  isCurrent: boolean;
  role: string;
  company: string;
  bullets: string[];
}

// ─── About ─────────────────────────────────────────────────────────────────
export const about = {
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
  { title: "Spirit", date: "Oct 29" },
] as const;

// ─── Experience ────────────────────────────────────────────────────────────
export const experience: ExperienceItem[] = [
  {
    period: "Starting Jan 2027",
    location: "Cambridge, MA",
    isCurrent: false,
    role: "Software Engineer Co-op",
    company: "MORSE Corp",
    bullets: [],
  },
  {
    period: "Jun — Aug 2026",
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
    period: "Jan — Apr 2026",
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

// ─── Scroll story (the current page) ────────────────────────────────────────

/** Which canvas drawing a project gets; see components/story/viz.ts. */
export type VizKind = "graph" | "film" | "probe" | "deploy" | "tape" | "cube" | "rank" | "sync" | "weather" | "telemetry" | "vinyl";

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
    name: "Atlas",
    context: "Search infrastructure",
    text: "A C++ vector search engine, plus a query planner that picks a search strategy for each request based on its deadline.",
    result: "1.5× FAISS's throughput at the same recall. Under a 10× traffic burst, deadline misses drop from 26.5% to 0.8%.",
    viz: "graph",
    link: { label: "GitHub ↗", href: "https://github.com/SVKambhampati/atlas" },
  },
  {
    name: "Probe",
    context: "HackHarvard 2026",
    text: "We used an LLM to fabricate clinical trial sites and tested which ones slipped past a fraud detector.",
    result: "It caught every fake site in 4 held-out attack runs.",
    viz: "probe",
    link: { label: "GitHub ↗", href: "https://github.com/garvnn/probe" },
  },
  {
    name: "SentimentSignal",
    context: "Natural language processing",
    text: "Scores sentiment on any stock you search, from 50+ financial sources including Reuters, Bloomberg and WSJ.",
    result: "Helps people make better-informed stock decisions from what the public is saying.",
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
  { name: "CloudDeploy", kind: "Cloud infrastructure", viz: "deploy", text: "A dashboard for deploying apps to Kubernetes, with authenticated APIs, saved state and live diagnostics.", href: "https://github.com/SVKambhampati/CloudDeploy" },
  { name: "EnvisionVR", kind: "XR · Education", viz: "cube", text: "A VR curriculum on Meta Quest, built around hands-on learning." },
  { name: "MovieMind", kind: "Recommendations", viz: "rank", text: "A movie recommender that combines two filtering models and returns ranked picks in under 100ms.", href: "https://movimind.vercel.app" },
  { name: "AddressSync", kind: "Systems integration", viz: "sync", text: "Reverse-engineered an API to fix the addresses behind a recurring set of failed government deliveries." },
  { name: "StyleForecast", kind: "Full-stack", viz: "weather", text: "Suggests outfits from today's weather and your own wardrobe.", href: "https://thestyleforecast.vercel.app" },
  { name: "Tripwire", kind: "Anomaly detection", viz: "telemetry", text: "Streaming anomaly detection on Azure that learns each service's normal day. It caught 99.5% of 400 injected faults.", href: "https://github.com/SVKambhampati/tripwire" },
  { name: "Sleeve", kind: "macOS app", viz: "vinyl", text: "Turns the album you're playing into your Mac's desktop, with synced lyrics and a visualizer, at about 0.2% CPU." },
  { name: "filmprint", kind: "Web app · Data", viz: "film", text: "Turns a Letterboxd export into stats about your taste. Your ratings never leave the browser.", href: "https://github.com/SVKambhampati/filmprint" },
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
