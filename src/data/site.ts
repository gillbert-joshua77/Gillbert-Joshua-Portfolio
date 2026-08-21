export const site = {
  firstName: "Gillbert",
  lastName: "Joshua M J",
  monogram: "GJ",
  role: "Developer · IMCA Student · Aspiring AI Researcher",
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
  email: "hello@gillbertjoshua.dev",
  availability: "Open to opportunities",
  about: {
    headline1: "FROM DINDIGUL",
    headline2: "TO GLOBAL.",
    bio: "Gillbert Joshua M J is an IMCA student at Parul University, Gujarat, focused on AI/ML research and full-stack development. He builds practical tools — from offline peer-to-peer classroom IDEs to AI-powered student guidance platforms.",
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
      description: "Not just writing code — creating tools. ClassroomSync, UniGuide AI, and everything in between.",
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
      title: "CLASSROOMSYNC",
      description:
        "Offline peer-to-peer classroom IDE with real-time collaboration and keystroke-based copy detection.",
      tech: ["Electron", "P2P", "Monaco Editor", "Socket.IO"],
      year: "2026",
    },
    {
      id: "02",
      title: "UNIGUIDE AI",
      description:
        "AI-powered student guidance platform with RAG/LLM concepts.",
      tech: ["Python", "RAG", "LLM", "Django"],
      year: "2026",
    },
    {
      id: "03",
      title: "GILLBERT DEV PORTFOLIO",
      description:
        "Personal portfolio with smooth animations and responsive design.",
      tech: ["React", "Three.js", "Framer Motion", "Tailwind CSS"],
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
    { year: "2026", event: "CLASSROOMSYNC", detail: "P2P Classroom IDE", type: "project" as const },
    { year: "2026", event: "UNIGUIDE AI", detail: "AI Guidance Platform", type: "project" as const },
    { year: "2027", event: "AI RESEARCH INTERNSHIP", detail: "Pursuing AI/ML research", type: "milestone" as const },
    { year: "FUTURE", event: "AI RESEARCHER", detail: "The frontier awaits", type: "aspiration" as const },
  ] as const,
} as const;

export interface SocialLink {
  label: string;
  href: string;
}

export const socials: readonly SocialLink[] = [
  { label: "GitHub", href: "https://github.com/" },
  { label: "LinkedIn", href: "https://linkedin.com/" },
  { label: "LeetCode", href: "https://leetcode.com/" },
  { label: "Email", href: `mailto:${site.email}` },
] as const;
