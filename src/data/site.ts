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
} as const;

export interface SocialLink {
  label: string;
  href: string;
}

export const socials: readonly SocialLink[] = [
  { label: "GitHub", href: "https://github.com/" },
  { label: "LinkedIn", href: "https://linkedin.com/" },
  { label: "Email", href: `mailto:${site.email}` },
] as const;
