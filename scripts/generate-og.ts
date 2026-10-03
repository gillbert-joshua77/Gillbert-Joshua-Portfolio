/**
 * Builds the 1200x630 Open Graph / Twitter card at build time from the brand
 * tokens, so the social preview can never drift from the site's design system
 * and no binary has to be committed by hand.
 *
 * sharp's own SVG rasteriser silently ignores embedded woff2 (it falls back to
 * Georgia), so this uses resvg and hands it decompressed TrueType buffers via
 * `font.fontBuffers` with `loadSystemFonts: false`. That keeps the render both
 * correct and deterministic — the same bytes on a laptop and on Vercel, with no
 * dependence on what fonts happen to be installed on the build machine.
 *
 *   node scripts/generate-og.ts
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { decompress } from "wawoff2";

import { site } from "../src/data/site.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fontDir = resolve(root, "media/fonts");

const WIDTH = 1200;
const HEIGHT = 630;
const PANEL_WIDTH = 560;

const PAPER = "#EDE8E0";
const INK = "#0D0D0D";
const MIST = "#5C5C5C";
const FADED = "#8E8E8E";
const ACCENT = "#7C3AED";

/* ── Fonts ────────────────────────────────────────────────────────────────── */

interface BrandFont {
  family: string;
  file: string;
  url: string;
}

const FONTS: readonly BrandFont[] = [
  {
    family: "Clash Display",
    file: "clash-display.ttf",
    url: "https://cdn.fontshare.com/wf/2GQIT54GKQY3JRFTSHS4ARTRNRQISSAA/3CIP5EBHRRHE5FVQU3VFROPUERNDSTDF/JTSL5QESUXATU47LCPUNHZQBDDIWDOSW.woff2",
  },
  {
    family: "Satoshi",
    file: "satoshi.ttf",
    url: "https://cdn.fontshare.com/wf/FPDAZ2S6SW4QMSRIIKNNGTPM6VIXYMKO/5HNPQ453FRLIQWV2FNOBUU3FKTDZQVSG/Z3MGHFHX6DCTLQ55LJYRJ5MDCZPMFZU6.woff2",
  },
] as const;

/** TrueType buffers for resvg, fetched once and cached in `media/fonts/`. */
async function loadFontBuffers(): Promise<{ family: string; buffer: Buffer }[]> {
  const loaded: { family: string; buffer: Buffer }[] = [];

  for (const font of FONTS) {
    const file = resolve(fontDir, font.file);

    if (existsSync(file)) {
      loaded.push({ family: font.family, buffer: readFileSync(file) });
      continue;
    }

    try {
      const response = await fetch(font.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const ttf = Buffer.from(await decompress(Buffer.from(await response.arrayBuffer())));
      mkdirSync(fontDir, { recursive: true });
      writeFileSync(file, ttf);
      loaded.push({ family: font.family, buffer: ttf });
    } catch (error) {
      throw new Error(
        `Could not load "${font.family}" from ${font.url}. ` +
          `Place a TrueType file at media/fonts/${font.file} to build offline.`,
        { cause: error },
      );
    }
  }

  return loaded;
}

/* ── Portrait ─────────────────────────────────────────────────────────────── */

/** Base64 PNG of the portrait, cropped to the card's right-hand panel. */
async function buildPortraitDataUri(): Promise<string | null> {
  const source = resolve(root, "media/portrait-source.png");
  if (!existsSync(source)) return null;

  const buffer = await sharp(source)
    .resize({ width: PANEL_WIDTH, height: HEIGHT, fit: "cover", position: "right" })
    .png({ compressionLevel: 9 })
    .toBuffer();

  return `data:image/png;base64,${buffer.toString("base64")}`;
}

/* ── Template ─────────────────────────────────────────────────────────────── */

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const DISPLAY = "Clash Display";
const SANS = "Satoshi";

function buildSvg(portrait: string | null): string {
  const first = escapeXml(site.firstName.toUpperCase());
  const last = escapeXml(site.lastName.toUpperCase());
  const year = site.year;
  const tagline = escapeXml(site.tagline);
  const location = escapeXml(site.location.label);
  const accent = ACCENT;
  const panelX = WIDTH - PANEL_WIDTH;

  const portraitLayer = portrait
    ? `<defs>
    <clipPath id="panel"><rect x="${panelX}" y="0" width="${PANEL_WIDTH}" height="${HEIGHT}"/></clipPath>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${PAPER}" stop-opacity="1"/>
      <stop offset="38%" stop-color="${PAPER}" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="${PAPER}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <image href="${portrait}" x="${panelX}" y="0" width="${PANEL_WIDTH}" height="${HEIGHT}" preserveAspectRatio="xMidYMid slice" clip-path="url(#panel)"/>
  <rect x="${panelX - 260}" y="0" width="${PANEL_WIDTH + 260}" height="${HEIGHT}" fill="url(#fade)"/>`
    : `<rect x="${panelX}" y="0" width="${PANEL_WIDTH}" height="${HEIGHT}" fill="${ACCENT}" opacity="0.1"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${PAPER}"/>
  ${portraitLayer}
  <rect x="0" y="0" width="${WIDTH}" height="6" fill="${accent}"/>

  <text x="72" y="98" font-family="${SANS}" font-size="17" font-weight="500" letter-spacing="4.5" fill="${FADED}">PORTFOLIO — ${year}</text>
  <text x="${WIDTH - 72}" y="102" text-anchor="end" font-family="${DISPLAY}" font-size="42" font-weight="600" fill="${INK}">GJ<tspan fill="${accent}">.</tspan></text>

  <text x="72" y="290" font-family="${DISPLAY}" font-size="86" font-weight="600" letter-spacing="12" fill="${INK}">${first}</text>
  <text x="72" y="382" font-family="${DISPLAY}" font-size="86" font-weight="600" letter-spacing="12" fill="${INK}">${last}</text>

  <rect x="72" y="416" width="56" height="4" fill="${accent}"/>
  <rect x="128" y="416" width="112" height="4" fill="${INK}" fill-opacity="0.16"/>

  <text x="72" y="480" font-family="${SANS}" font-size="21" font-weight="700" letter-spacing="7" fill="${INK}">AI DEVELOPER</text>
  <text x="72" y="522" font-family="${SANS}" font-size="24" font-weight="400" fill="${MIST}">${tagline}</text>

  <text x="72" y="${HEIGHT - 46}" font-family="${SANS}" font-size="15" font-weight="500" letter-spacing="3.5" fill="${FADED}">${location}</text>
  <text x="${WIDTH - 72}" y="${HEIGHT - 46}" text-anchor="end" font-family="${SANS}" font-size="15" font-weight="500" letter-spacing="3.5" fill="${FADED}">UNIGUIDE AI · FULL-STACK · LLM</text>
</svg>`;
}

/* ── Run ──────────────────────────────────────────────────────────────────── */

console.log("generate-og");

const [fonts, portrait] = await Promise.all([loadFontBuffers(), buildPortraitDataUri()]);

const rendered = new Resvg(buildSvg(portrait), {
  fitTo: { mode: "width", value: WIDTH },
  font: {
    fontBuffers: fonts.map((font) => font.buffer),
    loadSystemFonts: false,
    defaultFontFamily: SANS,
  },
}).render();

// Lossless PNG so `og:image:type` stays honest and the portrait never
// posterises. `palette: false` keeps sharp from quantising to 256 colours,
// which is what used to flatten the gradients at this size.
const { data: png, info } = await sharp(Buffer.from(rendered.asPng()))
  .flatten({ background: PAPER })
  .png({ compressionLevel: 9, palette: false, quality: 100, effort: 10 })
  .toBuffer({ resolveWithObject: true });

// Guard against a silently blank or font-less card, which is worse than none:
// a missing @font-face or a failed portrait embed would still "succeed".
const { data } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
let inkPixels = 0;
for (let i = 0; i < data.length; i++) if (data[i] < 120) inkPixels++;
const inkRatio = inkPixels / data.length;
if (inkRatio < 0.01) {
  throw new Error(
    `OG image looks empty (${(inkRatio * 100).toFixed(2)}% ink). ` +
      `Fonts or the portrait probably failed to render.`,
  );
}

const target = resolve(root, "public/og-image.png");
writeFileSync(target, png);

console.log(
  `  public/og-image.png — ${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} kB, ${(inkRatio * 100).toFixed(1)}% ink`,
);
console.log(`  fonts embedded: ${fonts.map((font) => font.family).join(", ")}`);
