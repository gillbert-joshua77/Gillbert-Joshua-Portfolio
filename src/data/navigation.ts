export type NavKind = "section" | "route";

export interface NavItem {
  id: string;
  label: string;
  index: string;
  kind: NavKind;
}

/**
 * Primary site navigation.
 * `section` items smooth-scroll on the home page; `route` items navigate.
 */
export const navItems: readonly NavItem[] = [
  { id: "home", label: "HOME", index: "01", kind: "section" },
  { id: "about", label: "ABOUT", index: "02", kind: "section" },
  { id: "projects", label: "WORK", index: "03", kind: "section" },
  { id: "journey", label: "JOURNEY", index: "04", kind: "section" },
  { id: "/resume", label: "RESUME", index: "05", kind: "route" },
  { id: "contact", label: "CONTACT", index: "06", kind: "section" },
] as const;

/** Compact inline links for the desktop navbar. */
export const navbarLinks: readonly NavItem[] = [
  { id: "about", label: "ABOUT", index: "02", kind: "section" },
  { id: "projects", label: "WORK", index: "03", kind: "section" },
  { id: "journey", label: "JOURNEY", index: "04", kind: "section" },
] as const;

/** Section ids in homepage order — kept here so sections can be re-ordered
 *  (or a Research section re-added later) without touching page code. */
export const homeSections = {
  hero: "01",
  about: "02",
  identity: "03",
  skills: "04",
  projects: "05",
  journey: "06",
  contact: "07",
} as const;
