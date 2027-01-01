export interface FeaturedProject {
  number: string;
  title: string;
  repo: string;
  description: string;
  bullets: [string, string, string];
  chips: string[];
  liveUrl?: string;
}

export interface HighlightProject {
  number: string;
  badge: string;
  title: string;
  description: string;
  bullets: [string, string, string];
  chips: string[];
  context: string;
}

export const HIGHLIGHTED_PROJECTS: HighlightProject[] = [
  {
    number: "H1",
    badge: "AI + IOT HIGHLIGHT",
    title: "AI-Based Smart Waste Detection & Segregation",
    description:
      "Real-time contactless waste sorting system combining computer vision with embedded bin control.",
    bullets: [
      "YOLOv8 classifies live webcam feeds as recyclable or non-recyclable",
      "Sends wireless decisions over Wi-Fi (HTTP/MQTT) to an ESP32 unit",
      "Servo motors actuate the matching bin lid automatically",
    ],
    chips: ["Python", "YOLOv8", "OpenCV", "ESP32"],
    context: "QIS College Team Project · CH. Naveen",
  },
  {
    number: "H2",
    badge: "IOT SAFETY HIGHLIGHT",
    title: "Smart LPG Leak Detector & SMS Alarm",
    description:
      "Arduino-based real-time LPG leakage detector with tiered local and remote safety alerts.",
    bullets: [
      "MQ-series gas sensor monitors propane/butane concentration continuously",
      "16×2 I2C LCD display, buzzer alarm, and LED indicators",
      "SIM900A GSM module dispatches real-time SMS warnings by risk tier",
    ],
    chips: ["Arduino UNO", "Embedded C++", "MQ-2 / MQ-6", "SIM900A GSM"],
    context: "QIS College Team Project · CH. Naveen",
  },
];

export interface CompactProject {
  title: string;
  repo: string;
  description?: string;
  liveUrl?: string;
  language?: string;
  isNew?: boolean;
}

export interface TrackRecordItem {
  title: string;
  subtitle: string;
  tag: string;
}

export interface ContactLinkItem {
  id: "email" | "phone" | "whatsapp" | "linkedin" | "github" | "instagram";
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const GITHUB_BASE_URL = "https://github.com/naveenchinnam982-spec/";
export const SITE_URL = "https://naveenchinnam.netlify.app";

export const SITE_METADATA = {
  title: "Naveen Chinnam — AI & Data Science Student & Software Developer",
  description:
    "Official portfolio of Naveen Chinnam — B.Tech AI & Data Science student at QIS College of Engineering and Technology, Ongole. Builds web apps, Android apps, computer vision, and AI tools.",
  siteName: "Naveen Chinnam",
  footerText: "BUILT BY AN AGENT SWARM · ONGOLE · 2026",
};

export const HERO_CONTENT = {
  greeting: "Hello, I'm",
  firstName: "NAVEEN",
  lastName: "CHINNAM",
  bigBackdropWord: "PORTFOLIO",
  role: "AI & DATA SCIENCE STUDENT · SOFTWARE DEVELOPER",
  bio: "I’m an Artificial Intelligence and Data Science student passionate about learning new technologies, exploring innovative ideas, and building creative projects. I enjoy turning what I learn into practical applications while continuously improving my technical and problem-solving skills.",
  ctaLabel: "VIEW WORK",
  locationLine: "BASED IN ANDHRA PRADESH, INDIA · OPEN TO INTERNSHIPS",
  stats: [
    { value: 24, prefix: "", display: "24", label: "PUBLIC REPOS" },
    { value: 6, prefix: "0", display: "06", label: "LIVE DEMOS" },
    { value: 28, prefix: "'", display: "'28", label: "GRADUATING" },
  ],
};

export const FEATURED_WORK: FeaturedProject[] = [
  {
    number: "01",
    title: "CodeGuardian AI",
    repo: "CodeGuardian-AI",
    description: "AI code review and security auditing.",
    bullets: [
      "Static analysis (Python AST, Ruff, Bandit)",
      "Gemini analysis",
      "Suggested fixes",
    ],
    chips: ["React", "TypeScript", "FastAPI", "Gemini"],
    liveUrl: "https://codefix982.netlify.app",
  },
  {
    number: "02",
    title: "WildlifeVision AI",
    repo: "WildlifeVision-AI",
    description: "Drone-image wildlife monitoring.",
    bullets: [
      "Species detection and counting",
      "Map view",
      "PDF and CSV reports",
    ],
    chips: ["TypeScript", "Gemini", "Computer Vision"],
    liveUrl: "https://animal001.netlify.app",
  },
  {
    number: "03",
    title: "SmartClass",
    repo: "SmartClass-AI-Timetable-Reminder",
    description: "Android timetable reminder.",
    bullets: [
      "Reads timetables from images and PDFs",
      "Weekly schedule",
      "Class alerts",
    ],
    chips: ["Kotlin", "Jetpack Compose", "Room", "Gemini"],
  },
  {
    number: "04",
    title: "Snake Legends",
    repo: "snake-legends",
    description: "Browser game.",
    bullets: [
      "Classic arcade snake gameplay",
      "Smooth responsive controls",
      "Instant play in the browser",
    ],
    chips: ["JavaScript", "HTML5", "CSS3"],
    liveUrl: "https://snakegame982.netlify.app",
  },
  {
    number: "05",
    title: "Secure Vault",
    repo: "personal-document-vault",
    description: "Encrypted Android document vault.",
    bullets: [
      "Encrypted personal document storage",
      "Protected local vault access",
      "Built for Android devices",
    ],
    chips: ["Kotlin", "Android", "Security"],
  },
  {
    number: "06",
    title: "LinguaFlow",
    repo: "Multi-Language-Translator",
    description: "Translation web app.",
    bullets: [
      "70+ languages",
      "English ↔ Telugu and Hindi",
      "Serverless backend",
    ],
    chips: ["React", "TypeScript", "Netlify Functions"],
    liveUrl: "https://translatingweb.netlify.app",
  },
];

export const MORE_PROJECTS: CompactProject[] = [
  {
    title: "CHARGE X",
    repo: "CHARGE-X",
    description:
      "Futuristic Android smart charging app built with Kotlin and Jetpack Compose, featuring 3D energy reactors, liquid battery effects, and live monitoring",
    language: "Kotlin",
  },
  {
    title: "SequentialChains",
    repo: "SequentialChains",
    description:
      "Android app demonstrating a 5-step asynchronous text transformation chain with live UI updates and structured JSON output",
    language: "Kotlin",
  },
  {
    title: "HealthContinuum AI",
    repo: "HealthContinuum-AI",
    description: "Healthcare records continuity prototype",
  },
  {
    title: "FAQ Genius",
    repo: "faq-genius-chatbot",
    description: "NLP FAQ chatbot",
    liveUrl: "https://funny-tarsier-c4d554.netlify.app",
  },
  {
    title: "LoveVerse",
    repo: "loveverse",
    description: "Interactive web experience",
    liveUrl: "https://missyouyour.netlify.app",
  },
  {
    title: "Smart App Lock",
    repo: "Smart-App-Lock",
    description: "PIN, pattern and biometric app lock in Kotlin",
  },
  {
    title: "Memory Integration Lab",
    repo: "Memory-Integration-Lab",
    description: "Assistant with semantic long-term memory",
  },
  {
    title: "Retrieval System Lab",
    repo: "Retrieval-System-Lab",
    description: "Document retrieval with embeddings",
  },
  {
    title: "Vector Search Mobile Assistant",
    repo: "Integration-Lab",
    description: "Vector search in a mobile app",
  },
  {
    title: "Giraffe Detection",
    repo: "Giraffe-Model-Training",
    description: "Custom object-detection training in Colab",
  },
  {
    title: "Prompt Strategy Comparison",
    repo: "Prompt-Strategy-Comparison",
    description: "Zero-shot vs few-shot vs structured",
  },
  {
    title: "Customer Support Chatbot",
    repo: "Customer-Support-Chatbot",
  },
  {
    title: "AI Chatbot",
    repo: "AI-Chatbot",
  },
  {
    title: "SDC Modules",
    repo: "SDC-MODULES",
    description: "Android practice apps",
  },
];

export const STACK_SKILLS: string[] = [
  "Python",
  "C",
  "Java",
  "Kotlin",
  "JavaScript (ES6+)",
  "TypeScript",
  "SQL",
  "PyTorch",
  "OpenCV",
  "YOLOv8",
  "Computer Vision",
  "RAG Systems",
  "Vector Search",
  "Machine Learning",
  "Next.js",
  "React",
  "Node.js",
  "HTML5",
  "CSS3",
  "Tailwind CSS",
  "Firebase",
  "RESTful APIs",
  "Netlify",
  "Vercel",
  "Android Studio",
  "Git",
  "GitHub",
  "Linux",
  "Docker",
  "VS Code",
];

export const TRACK_RECORD = {
  eyebrow: "TRACK RECORD",
  headlineTop: "ALWAYS BUILDING.",
  headlineBottom: "ALWAYS LEARNING.",
  count: 24,
  caption: "public repositories on GitHub",
  rows: [
    {
      title: "B.Tech, AI & Data Science",
      subtitle: "QIS College of Engineering and Technology",
      tag: "2024–28",
    },
    {
      title: "AI projects",
      subtitle: "Computer vision, music generation, code analysis",
      tag: "AI",
    },
    {
      title: "Android apps",
      subtitle: "SmartClass, Smart App Lock, Secure Vault",
      tag: "APK",
    },
    {
      title: "Web apps in production",
      subtitle: "Netlify and Vercel",
      tag: "LIVE",
    },
  ] as TrackRecordItem[],
};

export const ABOUT_CONTENT = {
  eyebrow: "ABOUT ME",
  headlineTop: "LEARNING FAST.",
  headlineBottom: "BUILDING REAL.",
  paragraph1:
    "I’m an Artificial Intelligence and Data Science student at QIS College of Engineering and Technology, Ongole (2024–2028), passionate about learning new technologies, exploring innovative ideas, and building creative projects.",
  paragraph2:
    "I enjoy turning what I learn into practical applications — from web platforms in React and Next.js and Android apps in Kotlin to AI and computer vision tools in Python — while continuously sharpening my problem-solving skills.",
  education: {
    degree: "B.Tech — AI & Data Science",
    college: "QIS College of Engineering & Technology, Ongole",
    period: "2024–2028",
    coursework: [
      "Deep Learning",
      "Computer Vision",
      "DSA",
      "OOP (Java/C)",
      "DBMS",
      "Operating Systems",
    ],
  },
  skills: [
    {
      label: "LANGUAGES",
      items: ["Python", "C", "Java", "Kotlin", "JavaScript", "TypeScript", "SQL"],
    },
    {
      label: "AI & DATA",
      items: ["PyTorch", "OpenCV", "YOLOv8", "RAG", "Vector Search", "ML"],
    },
    {
      label: "WEB & CLOUD",
      items: [
        "Next.js",
        "React",
        "Node.js",
        "HTML5",
        "CSS3",
        "Tailwind",
        "Firebase",
        "REST APIs",
        "Netlify",
        "Vercel",
      ],
    },
    {
      label: "MOBILE & TOOLS",
      items: ["Android Studio", "Git", "GitHub", "Linux", "Docker", "VS Code"],
    },
  ],
  principles: [
    { number: "01", text: "Learn by building real apps." },
    { number: "02", text: "Use AI where it actually helps." },
    { number: "03", text: "Ship fast, test, and refine." },
    { number: "04", text: "Stay curious and keep improving." },
  ],
  quoteCard: {
    quote: "TURN IDEAS INTO WORKING CODE. LEARN SOMETHING NEW EVERY BUILD.",
    signature: "— Naveen Chinnam",
  },
};

export const CONTACT_CONTENT = {
  eyebrow: "CONTACT",
  headlineTop: "LET'S BUILD",
  headlineBottom: "SOMETHING.",
  subtitle: "Open to internships in AI, web and Android development.",
  ctaLabel: "EMAIL ME",
  rightTop: "OPEN TO",
  rightBottom: "WORK.",
  emailHref: "mailto:naveenchinnam982@gmail.com",
  links: [
    {
      id: "email",
      label: "Email",
      value: "naveenchinnam982@gmail.com",
      href: "mailto:naveenchinnam982@gmail.com",
      external: false,
    },
    {
      id: "phone",
      label: "Phone",
      value: "+91 77805 06327",
      href: "tel:+917780506327",
      external: false,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      value: "wa.me/917780506327",
      href: "https://wa.me/917780506327",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      value: "chinnam-naveen-6b6813425",
      href: "https://www.linkedin.com/in/chinnam-naveen-6b6813425",
      external: true,
    },
    {
      id: "github",
      label: "GitHub",
      value: "naveenchinnam982-spec",
      href: "https://github.com/naveenchinnam982-spec",
      external: true,
    },
    {
      id: "instagram",
      label: "Instagram",
      value: "@Missyouyour6",
      href: "https://www.instagram.com/Missyouyour6/",
      external: true,
    },
  ] as ContactLinkItem[],
};

export const SWARM_AGENTS = [
  { id: "wireframe", name: "Wireframe", color: "#F5D547", text: "#0B0A0E" },
  { id: "typeset", name: "Typeset", color: "#4ADE80", text: "#0B0A0E" },
  { id: "palette", name: "Palette", color: "#F472B6", text: "#0B0A0E" },
  { id: "layout", name: "Layout", color: "#A78BFA", text: "#0B0A0E" },
  { id: "motion", name: "Motion", color: "#FB923C", text: "#0B0A0E" },
  { id: "copy", name: "Copy", color: "#2DD4BF", text: "#0B0A0E" },
  { id: "scout", name: "Scout", color: "#60A5FA", text: "#0B0A0E" },
  { id: "index", name: "Index", color: "#F2EFE9", text: "#0B0A0E" },
  { id: "lint", name: "Lint", color: "#FF6B6B", text: "#0B0A0E" },
  { id: "review", name: "Review", color: "#A3E635", text: "#0B0A0E" },
  { id: "qa", name: "QA", color: "#C4B5FD", text: "#0B0A0E" },
  { id: "deploy", name: "Deploy", color: "#FBBF24", text: "#0B0A0E" },
] as const;
