/**
 * Build-time SEO source of truth.
 *
 * Consumed by the `injectSeoHtml` Vite plugin (see `vite.config.ts`), which
 * renders these values into every HTML entry at build time. Nothing here ships
 * to the client, so per-route metadata costs zero bundle weight.
 *
 * To change the production domain, edit `SITE_URL` below. Every canonical, Open
 * Graph tag, JSON-LD `@id` and sitemap entry derives from it.
 */

import { site, socials } from "./site.ts";

/* ── Identity ─────────────────────────────────────────────────────────────── */

export const SITE_URL = "https://gillbert-joshua-portfolio.vercel.app";
export const SITE_NAME = `${site.firstName} ${site.lastName}`;
export const LOCALE = "en_IN";
export const HTML_LANG = "en";

/* ── Social preview ───────────────────────────────────────────────────────── */

export const OG_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — ${site.role}, portfolio cover`,
} as const;

export const TWITTER_HANDLE = "@GillbertJosh";

/**
 * Paste tokens from Google Search Console / Bing Webmaster Tools here. While
 * empty the verification tags are omitted entirely rather than rendered empty.
 */
export const VERIFICATION = {
  google: "",
  bing: "",
} as const;

/* ── Routes ───────────────────────────────────────────────────────────────── */

export interface SeoRoute {
  /** Public path. The root route is `/`. */
  path: string;
  /** Vite HTML entry that serves this route. */
  entry: string;
  title: string;
  description: string;
  changefreq: "weekly" | "monthly";
  priority: string;
}

const HOME_TITLE = `${SITE_NAME} — AI Developer & Software Developer`;

export const ROUTES: readonly SeoRoute[] = [
  {
    path: "/",
    entry: "index.html",
    title: HOME_TITLE,
    description:
      "Gillbert Joshua M J — AI developer and IMCA student at Parul University building practical products with LLMs, from UniGuide AI to interactive web experiences.",
    changefreq: "monthly",
    priority: "1.0",
  },
  {
    path: "/resume",
    entry: "resume.html",
    title: `Resume — ${SITE_NAME} | AI Developer`,
    description:
      "Resume of Gillbert Joshua M J, AI developer and IMCA student at Parul University. Full-stack skills in React, TypeScript, Python, Django and applied LLMs.",
    changefreq: "monthly",
    priority: "0.8",
  },
] as const;

export const ROUTE_BY_ENTRY: ReadonlyMap<string, SeoRoute> = new Map(
  ROUTES.map((route) => [route.entry, route]),
);

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path === "/" ? "/" : path.replace(/\/$/, "")}`;
}

/* ── Structured data ──────────────────────────────────────────────────────── */

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const UNIVERSITY_ID = `${SITE_URL}/#parul-university`;

const sameAs = socials
  .map((social) => social.href)
  .filter((href) => !href.startsWith("mailto:"));

/** Ordered list of shipped projects, using the live project URL when present. */
const projectList = site.projects.map((project, index) => ({
  "@type": "ListItem",
  position: index + 1,
  name: project.title,
  description: project.description,
  url: project.links[0]?.href ?? SITE_URL,
}));

/**
 * A single `@graph` keeps every entity cross-referenced by `@id`, so the
 * Person, WebSite, ProfilePage, ItemList and SoftwareApplication nodes all
 * resolve against each other instead of standing alone.
 */
function buildGraph(route: SeoRoute): Record<string, unknown> {
  const uniguide = site.projects[0];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: absoluteUrl("/"),
      name: `${SITE_NAME} — Portfolio`,
      description: route.path === "/" ? route.description : ROUTES[0].description,
      inLanguage: HTML_LANG,
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: SITE_NAME,
      givenName: site.firstName,
      familyName: "Joshua M J",
      url: absoluteUrl("/"),
      image: absoluteUrl(OG_IMAGE.path),
      jobTitle: "AI Developer",
      description: site.about.bio,
      email: `mailto:${site.email}`,
      knowsAbout: [
        "Artificial Intelligence",
        "Large Language Models",
        "Retrieval-Augmented Generation",
        "Full-Stack Development",
        "React",
        "TypeScript",
        "Python",
        "Django",
        "Software Engineering",
      ],
      knowsLanguage: ["English"],
      // Currently enrolled, so `memberOf` rather than `alumniOf` — the latter
      // would assert a completed degree that does not exist yet.
      memberOf: { "@id": UNIVERSITY_ID },
      mainEntityOfPage: { "@id": WEBSITE_ID },
      sameAs,
    },
    {
      "@type": "EducationalOrganization",
      "@id": UNIVERSITY_ID,
      name: "Parul University",
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: absoluteUrl("/"),
      name: `${SITE_NAME} — Portfolio`,
      mainEntity: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": PERSON_ID },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#projects`,
      name: `Selected work by ${SITE_NAME}`,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: projectList.length,
      itemListElement: projectList,
    },
  ];

  // Project-level detail lives in its own node, reachable from the ItemList.
  graph.push({
    "@type": "SoftwareApplication",
    "@id": `${uniguide.links[0].href}#app`,
    name: uniguide.title,
    alternateName: "UniGuide",
    url: uniguide.links[0].href,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    description: uniguide.description,
    image: absoluteUrl(OG_IMAGE.path),
    softwareVersion: "MVP",
    featureList: [
      "Retrieval-augmented AI guidance",
      "Academic, college and career decision support",
      "Large language model powered answers",
      "Student-facing web application",
    ],
    author: { "@id": PERSON_ID },
  });

  if (route.path === "/resume") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${absoluteUrl(route.path)}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: absoluteUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Resume",
          item: absoluteUrl(route.path),
        },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

/* ── HTML rendering ───────────────────────────────────────────────────────── */

const escapeAttribute = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** `</script>` inside JSON would close the tag early; `<` is escaped instead. */
const escapeJsonForHtml = (value: string): string => value.replace(/</g, "\\u003c");

function meta(name: string, content: string): string {
  return `<meta name="${name}" content="${escapeAttribute(content)}" />`;
}

function property(name: string, content: string): string {
  return `<meta property="${name}" content="${escapeAttribute(content)}" />`;
}

function link(rel: string, href: string): string {
  return `<link rel="${rel}" href="${escapeAttribute(href)}" />`;
}

/**
 * Full head block for a route: title, description, canonical, robots, Open
 * Graph, Twitter card, verification tags and the JSON-LD graph.
 */
export function buildHeadHtml(route: SeoRoute): string {
  const url = absoluteUrl(route.path);
  const image = absoluteUrl(OG_IMAGE.path);
  const shortTitle = route.path === "/" ? SITE_NAME : `Resume — ${SITE_NAME}`;

  const tags: string[] = [
    `<title>${escapeAttribute(route.title)}</title>`,
    meta("description", route.description),
    link("canonical", url),
    // max-image-preview:large is what lets the hero portrait surface in image
    // results; max-snippet:-1 permits full-length descriptive snippets.
    meta(
      "robots",
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    ),
    property("og:type", "website"),
    property("og:site_name", `${SITE_NAME} — Portfolio`),
    property("og:title", shortTitle),
    property("og:description", route.description),
    property("og:url", url),
    property("og:locale", LOCALE),
    property("og:image", image),
    property("og:image:type", "image/png"),
    property("og:image:width", String(OG_IMAGE.width)),
    property("og:image:height", String(OG_IMAGE.height)),
    property("og:image:alt", OG_IMAGE.alt),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:site", TWITTER_HANDLE),
    meta("twitter:creator", TWITTER_HANDLE),
    meta("twitter:title", shortTitle),
    meta("twitter:description", route.description),
    meta("twitter:image", image),
    meta("twitter:image:alt", OG_IMAGE.alt),
  ];

  if (VERIFICATION.google) {
    tags.push(meta("google-site-verification", VERIFICATION.google));
  }
  if (VERIFICATION.bing) {
    tags.push(meta("msvalidate.01", VERIFICATION.bing));
  }

  tags.push(
    `<script type="application/ld+json">${escapeJsonForHtml(
      JSON.stringify(buildGraph(route)),
    )}</script>`,
  );

  return tags.join("\n    ");
}

/** Generated at build time so URLs and lastmod can never drift from the routes. */
export function buildSitemapXml(lastmod: string): string {
  const urls = ROUTES.map(
    (route) => `  <url>
    <loc>${absoluteUrl(route.path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export const ROBOTS_TXT = `User-agent: *
Allow: /

Sitemap: ${absoluteUrl("/sitemap.xml")}
`;

/**
 * Preload hint for the hero portrait, the LCP element. `imagesrcset` mirrors the
 * `<img>` srcset so the preload resolves to the same candidate the browser would
 * have picked anyway — the element is unconditional, so this cannot double-fetch.
 */
export function buildHeroPreloadHtml(
  srcset: string,
  sizes: string,
): string {
  return [
    `<link rel="preload" as="image" fetchpriority="high"`,
    ` imagesrcset="${escapeAttribute(srcset)}"`,
    ` imagesizes="${escapeAttribute(sizes)}" />`,
  ].join("");
}
