import { heroPortrait } from "./media.ts";

export const site = {
  firstName: "Gillbert",
  lastName: "Joshua M J",
  monogram: "GJ",
  role: "AI Developer · Software Developer",
  heroLines: ["AI DEVELOPER", "BUILDING TOWARD", "INTELLIGENT SYSTEMS"] as const,
  origin: { from: "FROM DINDIGUL", to: "GLOBAL" },
  tagline: "Building toward intelligent systems.",
  mission:
    "A digital portfolio tracing one developer's path — from crafting full-stack products to building with large language models.",
  location: {
    city: "Dindigul",
    state: "Tamil Nadu",
    country: "India",
    label: "Dindigul · Tamil Nadu · IN",
  },
  education: "IMCA — Parul University",
  year: new Date().getFullYear(),
  email: "gilbertjoshua77@gmail.com",
  availability: "Open to opportunities",
  resume: {
    label: "RESUME",
    path: "/resume/Gillbert-Joshua-Resume.pdf",
    route: "/resume",
    updatedLabel: "PDF · UPDATED 2026",
  },
  about: {
    headline1: "FROM DINDIGUL",
    headline2: "TO GLOBAL.",
    bio: "Gillbert Joshua M J is an IMCA student at Parul University and a software developer focused on AI-powered products. He builds practical software that solves real problems — from an LLM-driven student guidance platform to interactive web experiences — one deliberate step at a time.",
    portrait: {
      src: heroPortrait.src,
      srcset: heroPortrait.aboutSrcset,
      sizes: heroPortrait.aboutSizes,
      width: heroPortrait.width,
      height: heroPortrait.height,
      alt: "Editorial portrait of Gillbert Joshua M J",
      caption: "GILLBERT JOSHUA M J — DINDIGUL, IN",
    },
    roles: [
      { label: "Student", description: "Pursuing IMCA at Parul University, Gujarat" },
      { label: "Developer", description: "Full-stack development with modern frameworks" },
      { label: "Builder", description: "Creating practical tools that solve real problems" },
      { label: "AI Developer", description: "Building products on top of large language models" },
    ] as const,
  },
  identities: [
    {
      word: "DEVELOPER",
      description: "Full-stack interfaces and systems — React, TypeScript, Django — turned into shipped products.",
    },
    {
      word: "BUILDER",
      description: "Practical tools over pretty demos. UniGuide AI — imagined, built, deployed, live.",
    },
    {
      word: "CREATOR",
      description: "Interactive experiences where typography, motion and code carry the story together.",
    },
    {
      word: "EXPLORER",
      description: "Curious by default — algorithms, LLMs, and how intelligent systems actually behave.",
    },
  ] as const,
  skills: [
    {
      group: "Programming",
      items: ["Java", "Python", "C", "C++", "PHP"],
    },
    {
      group: "Frontend",
      items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Tailwind CSS", "Bootstrap", "Vite"],
    },
    {
      group: "Backend",
      items: ["Node.js", "Express.js", "Django", "Django REST Framework", "REST APIs", "JWT Authentication", "OAuth 2.0"],
    },
    {
      group: "Database",
      items: ["MySQL", "SQLite"],
    },
    {
      group: "AI / ML",
      items: ["Machine Learning", "LLMs", "Gemini API", "AI APIs"],
    },
    {
      group: "Tools & Platforms",
      items: ["Git", "GitHub", "VS Code", "Postman", "Figma", "npm", "Vercel", "Linux", "Docker"],
    },
    {
      group: "Computer Science",
      items: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Software Engineering"],
    },
  ] as const,
  projects: [
  {
    id: "01",
    title: "UNIGUIDE AI",
    badge: "LIVE · MVP DEPLOYED",
    description:
      "AI-powered student guidance platform built with Python, Django, and RAG. Helps students navigate academic, college, and career decisions with LLM-driven responses based on curated guidance.",
    tech: ["Python", "Django", "RAG", "LLM", "AI APIs"],
    year: "2026",
    links: [
      { label: "View UniGuide AI", href: "https://uni-guide-ai.vercel.app/" },
      { label: "GitHub", href: "https://github.com/gillbert-joshua77/UniGuide-AI" },
    ],
    featured: true,
  },
  {
    id: "02",
    title: "THIS PORTFOLIO",
    badge: "LIVE",
    description:
      "React + TypeScript portfolio with Three.js and GSAP — what it is: a digital showcase; problem solved: presenting work clearly with lightweight interaction; built: component-driven architecture with custom motion.",
    tech: ["React", "TypeScript", "Three.js", "GSAP", "Tailwind CSS"],
    year: "2025",
    links: [
      { label: "View Portfolio", href: "https://gillbert-joshua-portfolio.vercel.app/" },
      { label: "GitHub", href: "https://github.com/gillbert-joshua77/Gillbert-Joshua-Portfolio" },
    ],
    featured: false,
  },
  ] as const,
  journey: [
    { year: "2025", event: "START", detail: "IMCA — Parul University. First lines of Java.", type: "education" as const },
    { year: "2026", event: "BUILD", detail: "Full-stack products. Web, backend, shipping.", type: "milestone" as const },
    { year: "2026", event: "CREATE", detail: "UniGuide AI — MVP designed, built, deployed.", type: "project" as const },
    { year: "2027", event: "EXPLORE", detail: "Deeper into LLMs and applied AI.", type: "aspiration" as const },
  ] as const,
} as const;

export interface SocialLink {
  label: string;
  href: string;
}

export const socials: readonly SocialLink[] = [
  { label: "GitHub", href: "https://github.com/gillbert-joshua77" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/gillbert-joshua-mj-35489a419/" },
  { label: "LeetCode", href: "https://leetcode.com/u/Gillbert-Joshua/" },
  { label: "X", href: "https://x.com/GillbertJosh" },
  { label: "Instagram", href: "https://www.instagram.com/gillberjoshua77/" },
  { label: "Email", href: `mailto:${site.email}` },
] as const;
