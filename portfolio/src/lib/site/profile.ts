/** Portfolio copy based on the résumé and each project’s README or design notes. */

export interface ContactLink {
  label: string;
  href: string;
  /** Short identifier used to render an icon in the UI. */
  kind: "github" | "linkedin" | "email" | "resume" | "external";
}

export interface EducationEntry {
  school: string;
  degree: string;
  /** Free-form date range, e.g. "Sep 2025 — May 2027" */
  dates: string;
  /** Optional GPA / honors line. */
  detail?: string;
  /** Optional related courses list. */
  courses?: string[];
}

export interface ExperienceEntry {
  company: string;
  role: string;
  /** Free-form date range, e.g. "Jul 2024 — Present" */
  dates: string;
  location?: string;
  /** Two short paragraphs describing the role as a story, not bullet dump. */
  highlights: string[];
  /** Headline tech badges shown on the card. */
  stack: string[];
  /** Optional link to learn more about the company / project. */
  href?: string;
  /** Optional one-line theme that anchors the card visually. */
  theme?: string;
}

export interface ProjectEntry {
  slug: "jobradar" | "kangxi-laitu" | "heureuse-heure";
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  highlights: string[];
  repo?: string;
  /** Address where visitors can use the project. */
  site?: string;
  status: "Open source" | "Live" | "Coming soon";
}

export const PROFILE = {
  name: "Yun-Chen Lee",
  alias: "Donkey",
  /** Headline role on the hero card. */
  title: "Software Engineer",
  /** Subtitle pill on the hero. */
  subtitle: "Building AI, Graphics, and Web Experiences",
  tagline:
    "MSCS @ UW–Madison · Frontend, full-stack, and AI-assisted developer tooling.",
  location: "Madison, WI",
  phone: "608-896-5504",
  email: "donkey.leelee@gmail.com",
  website: "donkeylee.com",
  resumeHref: "/Yun-Chen-Lee-Resume.pdf",
  summary:
    "Software engineer comfortable on both sides of the stack. I've shipped frontend platforms at Appier, Crescendo Lab, 1111 Job Bank, and NTU; built backend services in Fastify and Spring Boot; and most recently spent a summer at TSMC wiring AI-assisted refactoring into legacy Java test suites. I like calm UI, durable infrastructure, and the small joy of a developer-tool that disappears into the workflow.",
  education: [
    {
      school: "University of Wisconsin–Madison",
      degree: "Master of Science in Computer Science",
      dates: "Sep 2025 — May 2027",
      detail: "GPA 3.9 / 4.0",
      courses: [
        "Distributed Systems",
        "Big Data Systems",
        "Database Management",
        "Data Visualization",
      ],
    },
    {
      school: "National Taiwan University",
      degree: "B.B.A. in Information Management",
      dates: "Sep 2020 — Jun 2024",
      detail: "GPA 3.93 / 4.0",
    },
  ] satisfies EducationEntry[],
  interests: [
    "WebGL & generative art",
    "Developer tooling & AI agents",
    "Distributed & big-data systems",
    "Tea, ceramics, badminton",
  ],
  /** Skill stacks grouped the same way the résumé presents them. */
  skills: [
    {
      group: "Languages",
      items: ["TypeScript", "JavaScript", "Python", "Java", "C", "C++", "SQL"],
    },
    {
      group: "Frontend",
      items: [
        "React",
        "Vue",
        "Next.js",
        "Nuxt.js",
        "React Native",
        "Three.js",
        "Storybook",
        "Playwright",
      ],
    },
    {
      group: "Backend",
      items: [
        "Node.js",
        "Fastify",
        "Spring Boot",
        "Django",
        "FastAPI",
        "REST",
        "gRPC",
      ],
    },
    {
      group: "Data",
      items: [
        "PostgreSQL",
        "MySQL",
        "MongoDB",
        "Redis",
        "Spark",
        "Kafka",
        "BigQuery",
      ],
    },
    {
      group: "Infra",
      items: ["Docker", "Kubernetes", "Jenkins", "CI/CD", "Helm", "NGINX"],
    },
  ],
  contact: [
    {
      label: "GitHub",
      href: "https://github.com/Donkey0322",
      kind: "github",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/yunchen-lee-donkey/",
      kind: "linkedin",
    },
    {
      label: "Email",
      href: "mailto:donkey.leelee@gmail.com",
      kind: "email",
    },
    {
      label: "Résumé",
      href: "/Yun-Chen-Lee-Resume.pdf",
      kind: "resume",
    },
  ] satisfies ContactLink[],
} as const;

/**
 * Experience entries are ordered newest-first so the timeline reads
 * top-down chronologically when laid out on the page.
 */
export const EXPERIENCE: ExperienceEntry[] = [
  {
    company: "TSMC",
    role: "Software Engineering Intern",
    dates: "May 2026 — Aug 2026",
    location: "Hsinchu, Taiwan",
    theme: "AI-assisted modernization for legacy test suites",
    highlights: [
      "Built codebase-aware AI Skills powered by Azure MCP that automatically decouple external dependencies in 500+ Spring Boot tests, turning a multi-week manual refactor into a reusable rollout across 30+ repositories.",
      "Migrated database-coupled unit tests into mock-based integration tests and Playwright E2E suites, holding 70%+ coverage while feeding decoupling ratio and SonarQube quality signals back into the team's dashboards.",
    ],
    stack: ["Java", "Spring Boot", "Azure MCP", "Playwright", "SonarQube"],
  },
  {
    company: "1111 Job Bank",
    role: "Frontend Software Engineer Intern",
    dates: "Apr 2025 — Jul 2025",
    location: "Taipei, Taiwan",
    theme: "Internal tools and an AI layout editor",
    highlights: [
      "Engineered a Vue.js event-management dashboard that orchestrates RabbitMQ workflows across 20+ services, cutting manual handling by ~70% via CRUD tooling, RBAC, and type-safe API integrations.",
      "Prototyped a Nuxt.js AI layout editor wired into Figma MCP so non-technical users can compose 3 block types across 5+ templates without pulling in an engineer.",
    ],
    stack: ["Vue.js", "Nuxt.js", "TypeScript", "Figma MCP", "RabbitMQ"],
  },
  {
    company: "NTU — Office of Academic Affairs",
    role: "Backend Software Engineer Intern",
    dates: "Sep 2023 — Jul 2025",
    location: "Taipei, Taiwan",
    theme: "Course allocation & registration platform",
    highlights: [
      "Refactored a legacy course-allocation system handling 1M+ course–student pairs in Python and PostgreSQL, with Jenkins-triggered API pipelines that automate workflows for 30K+ students.",
      "Architected and shipped NTU's greenfield course-enrollment module in Fastify, designing API, validation framework, and repository architecture to fold 20+ registrar policies into reusable services.",
    ],
    stack: ["Fastify", "Python", "PostgreSQL", "Jenkins", "TypeScript"],
    href: "https://www.aca.ntu.edu.tw/w/acaEN/Index",
  },
  {
    company: "Appier",
    role: "Frontend Software Engineer Intern",
    dates: "Jan 2024 — Mar 2025",
    location: "Taipei, Taiwan",
    theme: "Pipeline health and UI reliability",
    highlights: [
      "Diagnosed dependency-graph fragmentation in the build system and enforced deterministic package resolution, dropping CI/CD pipeline build time by ~65%.",
      "Resolved long-standing async race conditions with deterministic request sequencing and client-side interaction locks, cutting Datadog-tracked rendering failures by 87%.",
    ],
    stack: ["React", "TypeScript", "GitHub Actions", "Datadog"],
    href: "https://www.appier.com/en/",
  },
  {
    company: "Crescendo Lab",
    role: "Frontend Software Engineer Intern",
    dates: "Jul 2023 — Jan 2024",
    location: "Taipei, Taiwan",
    theme: "Reusable component libraries",
    highlights: [
      "Built company-wide reusable React + TypeScript UI libraries as internal npm packages, plumbed into Storybook and a Django BFF — pulling repeated feature delivery from weeks down to hours.",
    ],
    stack: ["React", "TypeScript", "Storybook", "Django"],
    href: "https://www.cresclab.com/en",
  },
];

export const PROJECTS: ProjectEntry[] = [
  {
    slug: "jobradar",
    title: "JobRadar AI",
    status: "Open source",
    repo: "https://github.com/Donkey0322/JobRadar-AI",
    tagline:
      "A personal job board that checks company career pages for you and emails you when a role fits.",
    description:
      "A job can turn up on three different lists, disappear, and come back a week later. I wanted one place to see what actually changed.",
    highlights: [
      "JobRadar matches listings across sources and flags reopened roles without repeating the alert.",
      "It checks titles and locations first, then uses AI to read the remaining descriptions for qualifications.",
      "The same filters power the board and your email digest.",
    ],
    stack: ["TypeScript", "Node.js", "GitHub Actions"],
  },
  {
    slug: "kangxi-laitu",
    title: "Kangxi LaiTu",
    status: "Coming soon",
    tagline:
      "A reaction meme maker for the Taiwanese talk show Kangxi Lai Le. Sometimes the best punchline is the face across the room.",
    description:
      "I’m designing a tool to find those split-second reactions in clips I have permission to use. The frog is standing in for a guest in this preview.",
    highlights: [
      "Read the original Chinese subtitles and follow a joke across camera cuts.",
      "Offer a few timestamped frames so a person can pick the funniest one and keep the original subtitles.",
    ],
    stack: ["Python", "FFmpeg", "Apple Vision", "React"],
  },
  {
    slug: "heureuse-heure",
    title: "Heureuse Heure",
    status: "Live",
    site: "https://heureuse.donkeylee.com",
    repo: "https://github.com/Donkey0322/heureuse-heure",
    tagline:
      "Party games for people in the same room. In Fishbowl, two teams guess the same names three times: described, in one word, then acted out. Guests join on their phones, with nothing to install and no account.",
    description:
      "The host opens a room on a computer or TV. Everyone else scans a QR code or types a six-digit room code. After a quiet period, the first visit can take about a minute while the free server wakes up.",
    highlights: [
      "The server keeps the clock and the score, and decides who may see a name.",
      "When time is up, the name disappears from the clue giver’s phone, even if it is offline.",
      "If a phone misses the server’s reply, it sends the same request again and the name still counts once.",
      "Fishbowl is the first game. Picture Quiz, where a photo is revealed in stages, is planned next.",
    ],
    stack: ["React", "TypeScript", "Node.js", "Socket.IO", "PostgreSQL"],
  },
];
