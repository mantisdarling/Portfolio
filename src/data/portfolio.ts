export interface Project {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  duration: string;
  category: string;
  summary: string;
  challenge: string;
  architecture: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  highlights: string[];
  accent: string;
  pattern: "grid" | "diagonal" | "radial" | "bars" | "signal";
  image?: string;
  liveUrl: string;
  repoUrl: string;
}

export interface Capability {
  index: string;
  title: string;
  description: string;
  tags: string[];
  previewAccent: string;
  previewLabel: string;
}

export interface FieldNote {
  name: string;
  role: string;
  quote: string;
  project: string;
  href?: string;
  image?: string;
}

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  location: string;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  tag: string;
  year: string;
  aspect: "landscape" | "portrait" | "square";
  accent: string;
  image?: string;
}

export const SITE = {
  brand: "MANTISDARLING",
  monogram: "MD",
  name: "Harṣẖit (Mantis Dave) K",
  role: "Empirical Researcher",
  location: "India",
  availability: "IIT Madras DS · UT Austin Affiliated · YC Startup School",
  email: "admin@mantisdarling.in",
  altEmails: ["mantisdarling@proton.me", "harshitzmishraa@gmail.com"],
  github: "https://github.com/mantisdarling",
  linkedin: "https://www.linkedin.com/in/mantisdarling/",
  x: "https://x.com/mantisxdarling",
  bluesky: "https://bsky.app/profile/mantisdarling.bsky.social",
  orcid: "https://orcid.org/0009-0004-6916-3526",
  googleDev: "https://me.developers.google.com/u/mantisdarling",
  website: "https://mantisdarling.in",
  articleUrl:
    "https://www.linkedin.com/pulse/ethical-implications-human-agency-age-artificial-intelligence--joo2f/",
  eyebrow: "AI SYSTEMS · SECURITY · EMPIRICAL RESEARCH",
  heroHeadline: "BITTEN BY CURIOSITY, TANGLED IN CODE.",
  heroSubcopy:
    "Data Science undergrad at IIT Madras and empirical researcher exploring where AI systems, cybersecurity, privacy, and policy collide, building toward a proprietary operating system.",
  aboutQuote:
    "Relish understanding how technology works under the hood, where AI, security, and the policy questions neither field likes to answer collide.",
  aboutBio: [
    "Data Science major at IIT Madras with a self-directed CS track through OSSU. Affiliated Researcher & HETDEX Consortium Collaborator at UT Austin (TACC supercomputing, NASA's Dark Energy Explorers) and citizen scientist for the NSF and DOE Vera C. Rubin Observatory.",
    "Co-founder at a stealth startup recasting 5,000+ years of intellectual inheritance for 950M+ digital India, Director at XY Combinator, and offensive security researcher on public army.mil assets via the U.S. DoD VDP.",
  ],
};

export const SPEAKER_BIO =
  "Harshit (Mantis Dave) K is an Empirical Researcher and Systems Builder studying Data Science at IIT Madras alongside OSSU's Computer Science track. He is an Affiliated Researcher and HETDEX Consortium Collaborator at UT Austin (TACC), a NASA and Vera C. Rubin Observatory citizen scientist, Co-Founder at a Stealth Digital India venture, Director at XY Combinator, and an Offensive Security Researcher via the U.S. DoD Vulnerability Disclosure Program. Long term, he is building a proprietary operating system.";

export const PROFILE_CITATION = `@misc{mantisdarling2026,
  author       = {Harshit (Mantis Dave) K},
  title        = {Empirical Research, Systems Architecture, and Open Notebook},
  year         = {2026},
  url          = {https://mantisdarling.in},
  note         = {ORCID: https://orcid.org/0009-0004-6916-3526}
}`;

export const STACK_STRIP = [
  "OPEN-SOURCE DEV",
  "SYSTEM ADMIN",
  "DATA SCIENCE",
  "AI & SECURITY",
];

export const PROJECTS: Project[] = [
  {
    slug: "neurosched",
    index: "01",
    title: "NeuroSched",
    subtitle: "Freestanding 32-bit x86 OS kernel with neural scheduler",
    year: "2026",
    role: "Creator & Systems Dev",
    duration: "OSDEV / X86",
    category: "OPERATING SYSTEMS",
    summary:
      "A freestanding 32-bit x86 operating system kernel that replaces traditional scheduling heuristics with an embedded neural network inference engine to optimize process wait times at hardware speed.",
    challenge:
      "Classic static scheduling heuristics struggle to adapt to changing process workloads without introducing heavy kernel overhead.",
    architecture:
      "Combines bare-metal x86 assembly and freestanding C with an embedded MLP inference engine directly inside the process scheduler, tested under QEMU alongside an interactive web demo.",
    stack: ["C", "Assembly", "x86", "QEMU", "MLP"],
    metrics: [
      { label: "Architecture", value: "32-bit x86" },
      { label: "Scheduler", value: "Embedded NN" },
      { label: "Runtime", value: "Bare-Metal" },
      { label: "GitHub Stars", value: "4" },
    ],
    highlights: [
      "Replaces static scheduling heuristics with embedded neural network inference.",
      "Runs freestanding in bare-metal 32-bit x86 mode with QEMU verification.",
      "Directly aligned with the long-term goal of building a proprietary OS.",
    ],
    accent: "#dc2f02",
    pattern: "signal",
    image: "/images/projects/neurosched.png",
    liveUrl: "https://neurosched.vercel.app",
    repoUrl: "https://github.com/mantisdarling/NeuroSched",
  },
  {
    slug: "idiot-box",
    index: "02",
    title: "Idiot Box",
    subtitle: "Open-source desktop IDE with Android & Linux emulators",
    year: "2026",
    role: "Core Contributor",
    duration: "DESKTOP IDE",
    category: "DEVELOPER TOOLS",
    summary:
      "Free, open-source desktop IDE built with Electron, React, and CodeMirror, featuring integrated Android and Linux emulators, Git workflows, terminal access, and a built-in browser.",
    challenge:
      "Switching between an editor, terminal, emulators, and browser breaks developer focus and slows down cross-platform testing.",
    architecture:
      "Unifies code editing (CodeMirror), shell execution, version control, browser preview, and emulator panes inside a single Electron and React workspace.",
    stack: ["Electron", "React", "JavaScript", "CodeMirror", "Git"],
    metrics: [
      { label: "GitHub Stars", value: "19" },
      { label: "Emulators", value: "Android/Linux" },
      { label: "License", value: "Open Source" },
      { label: "Platform", value: "Desktop" },
    ],
    highlights: [
      "Most-starred build in the portfolio showcase with 19 GitHub stars.",
      "Bundles editor, terminal, built-in browser, and Android/Linux emulators.",
      "Built openly under TheWonderlandStudio.",
    ],
    accent: "#0f766e",
    pattern: "grid",
    image: "/images/projects/idiot-box.png",
    liveUrl: "https://thewonderlandstudio.github.io/Idiot_Box/",
    repoUrl: "https://github.com/TheWonderlandStudio/Idiot_Box",
  },
  {
    slug: "techfest-iitb-parallax",
    index: "03",
    title: "Techfest Parallax",
    subtitle: "3D WebGL experience in strict manga monochrome",
    year: "2026",
    role: "Creator & Frontend Dev",
    duration: "3D WEBGL",
    category: "CREATIVE DEV",
    summary:
      "An interactive 3D WebGL experience for Asia's largest science and technology festival, crafted in strict Japanese manga monochrome: pure ink, halftone screentones, and crosshatching.",
    challenge:
      "Delivering an expressive, high-contrast 3D parallax experience while strictly avoiding gradients and generic AI visual styles.",
    architecture:
      "Engineered in TypeScript and deployed on Cloudflare Workers, layering pure-ink silhouettes, halftone patterns, and scroll-linked parallax depth.",
    stack: ["TypeScript", "WebGL", "3D Parallax", "Cloudflare"],
    metrics: [
      { label: "Style", value: "Manga Ink" },
      { label: "Gradients", value: "Zero" },
      { label: "Deploy", value: "CF Workers" },
      { label: "GitHub Stars", value: "1" },
    ],
    highlights: [
      "Strict monochrome aesthetic using halftone screentones and crosshatching.",
      "Zero gradients and zero AI-generated visuals.",
      "Hosted on Cloudflare Workers for fast edge delivery.",
    ],
    accent: "#161615",
    pattern: "diagonal",
    image: "/images/projects/techfest-parallax.png",
    liveUrl: "https://techfest.mantisdarling.workers.dev/",
    repoUrl: "https://github.com/mantisdarling/Techfest-IITB-Parallax",
  },
  {
    slug: "her-story",
    index: "04",
    title: "her-story",
    subtitle: "Open-source interactive evidence investigation game",
    year: "2026",
    role: "Contributor",
    duration: "GAME DEV",
    category: "INTERACTIVE / OS",
    summary:
      "Every clue tells a story. An open-source investigation experience where players inspect evidence, uncover hidden connections, and piece together what really happened.",
    challenge:
      "Making nonlinear storytelling feel intuitive and tactile so every discovered artifact leads naturally to the next deduction.",
    architecture:
      "Built in JavaScript with an OS-inspired investigative interface and deployed globally via Cloudflare Pages.",
    stack: ["JavaScript", "Game Dev", "Open Source", "Cloudflare Pages"],
    metrics: [
      { label: "Genre", value: "Investigation" },
      { label: "Deploy", value: "CF Pages" },
      { label: "License", value: "Open Source" },
      { label: "GitHub Stars", value: "3" },
    ],
    highlights: [
      "Evidence-first gameplay focused on uncovering connections and deductions.",
      "Clean OS-style browser interface hosted under Iksura-Nomoi.",
      "Open-source repository with 3 GitHub stars.",
    ],
    accent: "#b45309",
    pattern: "radial",
    image: "/images/projects/her-story.png",
    liveUrl: "https://her-stori.pages.dev/",
    repoUrl: "https://github.com/Iksura-Nomoi/her-story",
  },
  {
    slug: "wonderbroadcast",
    index: "05",
    title: "wonderBroadcast",
    subtitle: "Browser-based OBS-style live streaming studio",
    year: "2026",
    role: "Core Contributor",
    duration: "LIVE VIDEO",
    category: "MEDIA / STREAMING",
    summary:
      "Browser-based live streaming studio with scenes, sources, audio mixer, and RTMP output to YouTube, Twitch, Kick, and more without installing desktop software.",
    challenge:
      "Traditional live broadcast workflows require heavy local installs, complex scene setups, and steep configuration overhead.",
    architecture:
      "Built with React, Vite, MUI, and FFmpeg-powered media pipelines for real-time scene switching, mixing, and multi-platform RTMP streaming.",
    stack: ["React", "Vite", "FFmpeg", "RTMP", "MUI"],
    metrics: [
      { label: "Output", value: "RTMP" },
      { label: "Features", value: "Scenes/Mixer" },
      { label: "Runtime", value: "Browser" },
      { label: "GitHub Stars", value: "2" },
    ],
    highlights: [
      "Supports scenes, sources, and live audio mixing directly in the browser.",
      "Streams via RTMP to YouTube, Twitch, Kick, and compatible endpoints.",
      "Open-source project under TheWonderlandStudio.",
    ],
    accent: "#4338ca",
    pattern: "bars",
    image: "/images/projects/wonderbroadcast.png",
    liveUrl: "https://thewonderlandstudio.github.io/wonderBroadcast/",
    repoUrl: "https://github.com/TheWonderlandStudio/wonderBroadcast",
  },
];

export const EXPERIENCE_HIGHLIGHTS: ExperienceItem[] = [
  {
    role: "Co-Founder",
    org: "Stealth",
    period: "Jul 2026 to Present",
    location: "Greater Seattle Area · Hybrid",
    summary:
      "Recasting 5,000+ years of intellectual inheritance for the 950M+ digital India.",
  },
  {
    role: "Affiliated Researcher & HETDEX Collaborator",
    org: "The University of Texas at Austin",
    period: "Oct 2026 to Present",
    location: "Austin, TX · Remote",
    summary:
      "In association with TACC supercomputing: HETDEX, NASA's Dark Energy Explorers, and autonomous research.",
  },
  {
    role: "Director",
    org: "XY COMBINATOR",
    period: "May 2023 to Present",
    location: "San Francisco Bay Area · Hybrid",
    summary:
      "Leading operations and cross-functional engineering to ship custom software, AI workflows, and digital products.",
  },
  {
    role: "AI Research Specialist",
    org: "Alignerr",
    period: "Nov 2026 to Present",
    location: "San Francisco, CA · Remote",
    summary:
      "Stress-testing frontier LLMs on multi-step reasoning, code generation, and edge-case logic.",
  },
  {
    role: "AI Engineer Intern",
    org: "SkillMe",
    period: "Nov 2026 to Present",
    location: "Remote",
    summary:
      "Shipping an end-to-end agentic system across tool-calling, triage routing, policy RAG, and evals.",
  },
  {
    role: "Offensive Security Researcher",
    org: "US Army (DoD VDP)",
    period: "Jun 2026 to Present",
    location: "Vulnerability Disclosure",
    summary:
      "Tracing hidden attack surfaces, misconfigurations, and exposed logic on public army.mil assets.",
  },
];

export const CAPABILITIES: Capability[] = [
  {
    index: "01",
    title: "AI Systems & Applied Research",
    description:
      "Tool-calling LLM agents, multi-step triage routing, policy-grounded RAG pipelines, evaluation harnesses, safety guardrails, and frontier model red-teaming.",
    tags: ["LLMs", "AI Agents", "RAG", "Evals", "Empirical Research"],
    previewAccent: "#dc2f02",
    previewLabel: "AGENT / GROUNDED",
  },
  {
    index: "02",
    title: "Security, Privacy & Policy",
    description:
      "Offensive web & AI attack-surface research, IAM/access-control analysis, NDA vulnerability assessments, and exploring GDPR, IT law, and AI ethics.",
    tags: ["DoD VDP", "AI Security", "GDPR", "Cybersecurity Law"],
    previewAccent: "#0f766e",
    previewLabel: "SURFACE / MAPPED",
  },
  {
    index: "03",
    title: "Systems, Open Source & QA",
    description:
      "Production server administration, exploratory QA & root-cause isolation, open-source engineering, and low-level CS foundations toward building a proprietary OS.",
    tags: ["Linux", "Git / GitHub", "QA", "System Admin", "OSSU CS"],
    previewAccent: "#1f2937",
    previewLabel: "SYSTEM / HARDENED",
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    name: "NASA Dragonfly Boarding Pass",
    role: "NASA · Titan Rotorcraft Mission (2028 → 2034)",
    project: "SPACE EXPLORATION",
    quote:
      "Added my name to NASA's Dragonfly mission: a nuclear-powered rotorcraft scheduled to launch aboard a SpaceX Falcon Heavy in July 2028 and arrive at Titan in December 2034 (~2.2 billion miles).",
    image: "/images/nasa-dragonfly.jpg",
  },
  {
    name: "Delegate, UNICEF",
    role: "UNGDS MUN 2026 · Child Protection",
    project: "MODEL UN / POLICY",
    quote:
      "Debating two international child protection agendas: ending forced begging and exploitation of Talibé/Almodou children in West Africa, and protection systems for Khmer boys in Southeast Asia.",
    image: "/images/unicef-ungds-mun-2026.jpg",
  },
  {
    name: "Delegate of New Zealand, CSW",
    role: "GENZ III MUN 2026 · Commission on the Status of Women",
    project: "PUBLIC POLICY",
    quote:
      "Representing New Zealand in debates on workplace parity, bodily autonomy, and equal leadership. Grounding arguments in New Zealand's legal frameworks to draft practical resolutions.",
    image: "/images/genz-mun-delegate-badge.jpg",
  },
  {
    name: "Published Article",
    role: "LinkedIn Pulse · Jul 17, 2026",
    project: "AI ETHICS & POLICY",
    quote:
      "Ethical Implications and Human Agency in the Age of Artificial Intelligence: examining where autonomous systems, responsibility, and human agency intersect.",
    href: "https://www.linkedin.com/pulse/ethical-implications-human-agency-age-artificial-intelligence--joo2f/",
  },
  {
    name: "Replicathon Star Performer",
    role: "Not Your College · IIT Madras · Sep 2026",
    project: "HONORS & AWARDS",
    quote:
      "Recognized for deconstructing and rebuilding production-grade systems from scratch under tight sprint constraints, focusing on reliability and clean architecture.",
  },
  {
    name: "MultiGP Drone Racing League",
    role: "Callsign MANTISDARLING · Pilot ID 50772",
    project: "FPV / RACING",
    quote:
      "Representing India in competitive FPV time trials in the world's largest drone racing league while producing race stories, event visuals, and digital media.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "WHAT ARE YOU STUDYING?",
    answer:
      "Bachelor of Science in Data Science at IIT Madras (May 2026 to May 2030), alongside OSSU's self-directed four-year Computer Science curriculum focused on OS and distributed systems.",
  },
  {
    question: "WHAT RESEARCH ARE YOU INVOLVED IN?",
    answer:
      "Affiliated Researcher & HETDEX Consortium Collaborator at UT Austin (TACC), NASA Dark Energy Explorers citizen scientist, and deep-field tagging for the Vera C. Rubin Observatory.",
  },
  {
    question: "WHAT IS YOUR LONG-TERM GOAL?",
    answer:
      "Building a proprietary operating system from the ground up, while working where AI systems, cybersecurity, privacy, and policy intersect.",
  },
  {
    question: "DO YOU DO SECURITY RESEARCH?",
    answer:
      "Yes, volunteering as an Offensive Security Researcher on public army.mil assets via the U.S. DoD VDP, plus NDA vulnerability assessments on web apps and AI workflows.",
  },
  {
    question: "TELL ME ABOUT THE CONTACT PIPELINE",
    answer:
      "This site uses Zod validation, a honeypot trap, Upstash Redis sliding-window rate limiting, UUID idempotency keys, and QStash async dispatch with HMAC-SHA256 verification.",
  },
  {
    question: "WHAT ABOUT YOUR STARTUP & XYC?",
    answer:
      "I co-founded a stealth startup recasting 5,000+ years of intellectual inheritance for 950M+ digital India, and direct engineering operations at XY Combinator.",
  },
  {
    question: "ARE YOU INTO MOTORSPORT & FPV?",
    answer:
      "Yes! I fly FPV drones in the MultiGP league as MANTISDARLING (Pilot ID 50772) and am an active member of the international student Motorsport Academy.",
  },
  {
    question: "HOW CAN WE COLLABORATE?",
    answer:
      "Reach out via the contact modal, email admin@mantisdarling.in (or mantisdarling@proton.me), or connect on LinkedIn and GitHub if you care about open source, research, or fundamental CS.",
  },
];

export const CERTIFICATIONS = [
  { title: "National Security & Defence Awareness", issuer: "NSG India", date: "Dec 2026" },
  { title: "Constitutional Literacy & Preamble", issuer: "Ministry of Parliamentary Affairs", date: "Dec 2026" },
  { title: "Self-Reliant and Modern India: Manufacturing Power", issuer: "Ministry of Defence, India", date: "Dec 2026" },
  { title: "Open Source Connect India 2026 & AI Builders Hackathon", issuer: "Open Source Connect", date: "Dec 2026" },
  { title: "AI Fluency Framework and Foundations", issuer: "Anthropic", date: "Oct 2026" },
  { title: "LFC102: Inclusive Open Source Community Orientation", issuer: "The Linux Foundation", date: "Oct 2026" },
  { title: "UK Commercial Law", issuer: "White & Case LLP", date: "Oct 2026" },
  { title: "Cybersecurity Law (Virtual Experience)", issuer: "Clifford Chance", date: "Oct 2026" },
  { title: "Cybersecurity Analyst (Virtual Experience)", issuer: "TCS", date: "Oct 2026" },
  { title: "Arduino: Build, Code & Create (Excellence)", issuer: "IIT Madras", date: "Sep 2026" },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g-nasa",
    title: "NASA Dragonfly Boarding Pass",
    tag: "TITAN MISSION · 2028",
    year: "2026",
    aspect: "landscape",
    accent: "#dc2f02",
    image: "/images/nasa-dragonfly.jpg",
  },
  {
    id: "g-unicef",
    title: "UNICEF Welcome Letter, UNGDS MUN",
    tag: "CHILD PROTECTION",
    year: "2026",
    aspect: "portrait",
    accent: "#0f766e",
    image: "/images/unicef-ungds-mun-2026.jpg",
  },
  {
    id: "g-nz",
    title: "Delegate of New Zealand, CSW",
    tag: "GENZ III MUN 2026",
    year: "2026",
    aspect: "portrait",
    accent: "#1f2937",
    image: "/images/genz-mun-delegate-badge.jpg",
  },
  { id: "g1", title: "HETDEX Spectral Mapping", tag: "UT AUSTIN / TACC", year: "2026", aspect: "landscape", accent: "#dc2f02" },
  { id: "g2", title: "MANTISDARLING · ID 50772", tag: "MULTIGP FPV", year: "2026", aspect: "square", accent: "#1f2937" },
  { id: "g3", title: "Multi-Tool Triage Agent", tag: "SKILLME AI", year: "2026", aspect: "portrait", accent: "#0f766e" },
  { id: "g4", title: "Ethical AI & Human Agency", tag: "ARTICLE", year: "2026", aspect: "landscape", accent: "#b45309" },
  { id: "g5", title: "army.mil Attack Surface", tag: "DOD VDP", year: "2026", aspect: "square", accent: "#4338ca" },
  { id: "g6", title: "Rubin Deep-Field Footprints", tag: "NSF / DOE RUBIN", year: "2026", aspect: "portrait", accent: "#dc2f02" },
];
