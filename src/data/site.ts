export const site = {
  firstName: "Gillbert",
  lastName: "Joshua M J",
  monogram: "GJ",
  role: "Developer · IMCA Student · AI Research Aspirant",
  heroRoles: "Developer · Builder · AI Research Aspirant",
  tagline: "Building what others only imagine.",
  mission:
    "An interactive digital world tracing one developer's path from software engineer to AI researcher.",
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
  about: {
    headline1: "FROM DINDIGUL",
    headline2: "TO GLOBAL.",
    bio: "Gillbert Joshua M J is an IMCA student at Parul University, Gujarat, focused on AI, full-stack development, and building practical products. He builds software that solves real problems — from AI-powered student guidance platforms to interactive web experiences — and is gradually moving toward AI research.",
    roles: [
      { label: "Student", description: "Pursuing IMCA at Parul University, Gujarat" },
      { label: "Developer", description: "Full-stack development with modern frameworks" },
      { label: "Builder", description: "Creating practical tools that solve real problems" },
      { label: "AI Research Aspirant", description: "Moving toward artificial intelligence research" },
    ] as const,
  },
  identities: [
    {
      word: "DEVELOPER",
      description: "Crafting interfaces and systems with precision. React, Node, Python — turning ideas into shipped products.",
      accent: "#7c3aed",
    },
    {
      word: "BUILDER",
      description: "Not just writing code — creating tools. From AI guidance platforms to interactive experiences, turning ideas into real software.",
      accent: "#a78bfa",
    },
    {
      word: "RESEARCHER",
      description: "Curious about intelligence itself. Algorithms, machine learning, human-AI interaction — the frontier.",
      accent: "#c4b5fd",
    },
  ] as const,
  skills: [
    {
      group: "Frontend",
      items: ["React", "JavaScript", "TypeScript", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "Vite"],
    },
    {
      group: "Backend",
      items: ["Node.js", "Express.js", "Django", "Django REST Framework", "REST APIs", "JWT", "OAuth"],
    },
    {
      group: "Databases",
      items: ["MySQL", "SQLite"],
    },
    {
      group: "Languages",
      items: ["Java", "Python", "PHP", "C", "C++", "JavaScript", "TypeScript"],
    },
    {
      group: "Tools",
      items: ["Git", "GitHub", "VS Code", "Postman", "Figma", "npm", "Vercel", "Linux"],
    },
    {
      group: "CS Fundamentals",
      items: ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks", "Software Engineering"],
    },
  ] as const,
  projects: [
    {
      id: "01",
      title: "UNIGUIDE AI",
      badge: "LIVE · MVP DEPLOYED",
      description:
        "AI-powered student guidance platform designed to help students make better academic, college, and career decisions using AI-powered guidance and intelligent recommendations.",
      tech: ["Python", "Django", "RAG", "LLM", "AI"],
      year: "2026",
    },
    {
      id: "02",
      title: "GILLBERT DEV PORTFOLIO",
      badge: "LIVE",
      description:
        "Personal developer portfolio focused on interactive design, motion, and modern web development.",
      tech: ["React", "TypeScript", "Tailwind CSS", "Motion"],
      year: "2025",
    },
  ] as const,
  research: [
    "Artificial Intelligence",
    "Machine Learning",
    "Algorithms",
    "Systems",
    "Human-AI Interaction",
  ] as const,
  journey: [
    { year: "2025", event: "IMCA", detail: "PARUL UNIVERSITY", type: "education" as const },
    { year: "2026", event: "FULL-STACK DEVELOPMENT", detail: "Building real products", type: "milestone" as const },
    { year: "2026", event: "UNIGUIDE AI", detail: "MVP DEPLOYED", type: "project" as const },
    { year: "2027", event: "AI RESEARCH INTERNSHIP", detail: "Pursuing AI/ML research", type: "milestone" as const },
    { year: "FUTURE", event: "AI RESEARCHER", detail: "The frontier awaits", type: "aspiration" as const },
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
