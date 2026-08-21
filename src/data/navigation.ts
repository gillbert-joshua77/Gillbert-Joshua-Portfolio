export interface NavItem {
  id: string;
  label: string;
  index: string;
}

export const navItems: readonly NavItem[] = [
  { id: "hero", label: "Home", index: "01" },
  { id: "about", label: "About", index: "02" },
  { id: "skills", label: "Skills", index: "03" },
  { id: "projects", label: "Projects", index: "04" },
  { id: "research", label: "Research", index: "05" },
  { id: "journey", label: "Journey", index: "06" },
  { id: "contact", label: "Contact", index: "07" },
] as const;
