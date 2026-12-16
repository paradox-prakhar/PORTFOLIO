export const METADATA = {
  author: "Prakhar Raj",
  title: "Portfolio | Prakhar Raj",
  description:
    "Prakhar Raj is a full-stack and mobile developer building production-grade web, mobile, AI and Web3 products with TypeScript, React, Next.js, Flutter and Python.",
  siteUrl: "https://github.com/paradox-prakhar",
  twitterHandle: "@CHOTURAj007",
  keywords: [
    "Prakhar Raj",
    "paradox-prakhar",
    "Full-Stack Developer",
    "Mobile Developer",
    "TypeScript",
    "React",
    "Next.js",
    "Flutter",
    "React Native",
    "Python",
    "Web3",
    "Software Engineer",
    "Portfolio",
  ].join(", "),
  image: "/preview.png",
  language: "English",
  themeColor: "#000000",
};

export const MENULINKS = [
  {
    name: "Home",
    ref: "home",
  },
  {
    name: "Skills",
    ref: "skills",
  },
  {
    name: "Projects",
    ref: "projects",
  },
  {
    name: "Work",
    ref: "work",
  },
  {
    name: "Contact",
    ref: "contact",
  },
];

export const TYPED_STRINGS = [
  "A Full-Stack & Mobile Developer",
  "I build production-grade web apps",
  "I ship Flutter & React Native apps",
  "I explore AI, security & Web3",
];

export const EMAIL = "007prakharraj@gmail.com";

export const SOCIAL_LINKS = [
  {
    name: "mail",
    url: `mailto:${EMAIL}`,
  },
  {
    name: "linkedin",
    url: "https://www.linkedin.com/in/prakhar-raj007/",
  },
  {
    name: "github",
    url: "https://github.com/paradox-prakhar",
  },
  {
    name: "instagram",
    url: "https://www.instagram.com/_paradox_prakhar/",
  },
  {
    name: "twitter",
    url: "https://x.com/CHOTURAj007",
  },
];

export const SKILLS = {
  languagesAndTools: [
    "html",
    "css",
    "javascript",
    "typescript",
    "sass",
    "nodejs",
    "webpack",
    "vite",
    "firebase",
    "figma",
    "tanstack",
  ],
  librariesAndFrameworks: [
    "react",
    "nextjs",
    "tailwindcss",
    "styledcomponents",
    "expo",
    "redux",
    "react-query",
  ],
  databases: ["mysql", "mongodb", "firebase"],
  other: ["git", "cursor", "sanity"],
};

export const PROJECTS = [
  {
    name: "ORIVELLE",
    imageKey: "orivelle",
    description:
      "Production e-commerce with secure Razorpay checkout, auth & order lifecycle 🛍️",
    gradient: ["#7C3AED", "#DB2777"],
    url: "https://github.com/paradox-prakhar/ORIVELLE",
    tech: ["typescript", "react", "tailwindcss", "nodejs"],
  },
  {
    name: "SRM Campus Navigator",
    imageKey: "srm-campus",
    description:
      "Flutter smart-campus app: GPS, Dijkstra routing & indoor navigation 🧭",
    gradient: ["#0284C7", "#2563EB"],
    url: "https://github.com/paradox-prakhar/SRM-CAMPUS",
    tech: ["firebase", "javascript", "react"],
  },
  {
    name: "Aegis Protocol",
    imageKey: "aegis",
    description:
      "Wallet-security & onchain evidence registry on Arc Testnet 🛡️",
    gradient: ["#0F766E", "#059669"],
    url: "https://github.com/paradox-prakhar/AEGIS-PROTOCOL",
    tech: ["javascript", "react", "metamask", "tailwindcss"],
  },
  {
    name: "VitalEdge",
    imageKey: "vitaledge",
    description:
      "React Native AI health monitor with live vitals & ECG visualisation ❤️",
    gradient: ["#DC2626", "#EA580C"],
    url: "https://github.com/paradox-prakhar/vitalEdge",
    tech: ["typescript", "react", "expo", "tailwindcss"],
  },
  {
    name: "CampusChoice",
    imageKey: "campuschoice",
    description: "Helping students make the right campus decisions 🎓",
    gradient: ["#6366F1", "#8B5CF6"],
    url: "https://github.com/paradox-prakhar/CampusChoice",
    tech: ["typescript", "react", "nextjs", "tailwindcss"],
  },
  {
    name: "TrustCode",
    imageKey: "trustcode",
    description:
      "Proof-backed multi-agent AI security auditor with a Web3 trust ledger 🔐",
    gradient: ["#334155", "#7C3AED"],
    url: "https://github.com/paradox-prakhar/TrustCode",
    tech: ["react", "javascript", "metamask", "nodejs"],
  },
];

export const WORK_CONTENTS = {
  PROJECTS: [
    {
      title: "Full-Stack, Mobile, AI & Web3",
      description:
        "I build end-to-end products across the stack: production e-commerce and fintech platforms, Flutter and React Native mobile apps, AI-assisted security tooling, and onchain wallet-security systems — with TypeScript, React, Next.js, Node.js, Flutter and Python.",
      content: "Building cool stuff on the internet 🚀",
    },
    {
      title: "ORIVELLE",
      description:
        "A production-grade clothing storefront with a React 19 + TypeScript frontend and a hardened Node.js/Express backend: Argon2id auth, server-authoritative pricing in integer paise, idempotent checkout sessions and cryptographic Razorpay payment verification.",
      content: "Full-Stack Developer",
    },
    {
      title: "SRM AP Smart Campus Navigator",
      description:
        "An Android-first Flutter app for SRM University AP with real-time GPS tracking, Dijkstra walking routes, indoor multi-floor navigation with QR checkpoints, geofencing and private friend location sharing.",
      content: "Mobile Developer",
    },
    {
      title: "Aegis Protocol & TrustCode",
      description:
        "Security-focused builds: a wallet-screening and onchain evidence registry on Arc Testnet, and a multi-agent AI code auditor that rejects any finding it cannot prove from the source on disk.",
      content: "AI & Web3 Developer",
    },
  ],
};

export const GTAG = "";
