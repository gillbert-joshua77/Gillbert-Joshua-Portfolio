import { statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

import { heroPortrait } from "./src/data/media.ts";
import {
  buildHeadHtml,
  buildHeroPreloadHtml,
  buildSitemapXml,
  ROBOTS_TXT,
  ROUTE_BY_ENTRY,
  type SeoRoute,
} from "./src/data/seo.ts";

const root = fileURLToPath(new URL(".", import.meta.url));

/** ISO date (YYYY-MM-DD) of the most recently modified content source. */
function contentLastmod(): string {
  const sources = ["src/data/site.ts", "src/data/seo.ts"];
  const newest = sources.reduce((max, file) => {
    const { mtimeMs } = statSync(resolve(root, file));
    return Math.max(max, mtimeMs);
  }, 0);
  return new Date(newest).toISOString().slice(0, 10);
}

/**
 * Renders per-route head tags into every HTML entry at build time, so `/` and
 * `/resume` each ship a document with their own title, description, canonical
 * and JSON-LD. Metadata lives only in `src/data/seo.ts`.
 */
function injectSeoHtml(): Plugin {
  let outDir = "dist";

  return {
    name: "inject-seo-html",
    apply: "build",

    configResolved(config) {
      outDir = config.build.outDir;
    },

    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const entry = ctx.path.replace(/^\/+/, "");
        const route: SeoRoute | undefined = ROUTE_BY_ENTRY.get(entry);
        if (!route) return html;

        const head = [
          buildHeadHtml(route),
          // The hero portrait is the LCP element on the home route.
          ...(route.path === "/" ? [buildHeroPreloadHtml(heroPortrait.srcset, heroPortrait.sizes)] : []),
        ].join("\n    ");

        return html.replace("<!--%SEO_HEAD%-->", head);
      },
    },

    // robots.txt and sitemap.xml are generated so they cannot drift from the
    // route table or the domain constant.
    closeBundle() {
      const target = resolve(root, outDir);
      const lastmod = contentLastmod();
      writeFileSync(resolve(target, "sitemap.xml"), buildSitemapXml(lastmod), "utf8");
      writeFileSync(resolve(target, "robots.txt"), ROBOTS_TXT, "utf8");
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectSeoHtml()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      // Two entries give each route its own real HTML document. Both mount the
      // same App; useRoute reads window.location on first render.
      input: {
        main: resolve(root, "index.html"),
        resume: resolve(root, "resume.html"),
      },
    },
  },
});
