/**
 * Generates responsive image variants and icons from the masters in `media/`.
 *
 * The portrait ships as a 1402x1122 PNG that is 1.5 MB on the wire and is the
 * home page's LCP element, so this emits AVIF + WebP at four widths with
 * content-hashed filenames, plus correctly sized icon PNGs.
 *
 * Also writes `src/data/media.ts`, the manifest the app and the Vite SEO plugin
 * both read, so markup and preload hints can never reference a stale file.
 *
 *   node scripts/optimize-assets.ts
 */

import { createHash } from "node:crypto";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const media = (file: string): string => resolve(root, "media", file);
const out = (file: string): string => resolve(root, "public", file);

/** Candidate widths, clamped to the master so nothing is upscaled. */
const WIDTHS = [480, 768, 1024, 1402];

const ENCODERS = [
  { ext: "avif", quality: 50, effort: 4 },
  { ext: "webp", quality: 72, effort: 5 },
] as const;

const shortHash = (buffer: Buffer): string =>
  createHash("sha256").update(buffer).digest("hex").slice(0, 8);

interface Variant {
  url: string;
  width: number;
}

interface PortraitMedia {
  /** Largest WebP variant; used as the `src` fallback. */
  src: string;
  /** Interleaved AVIF + WebP srcset for the hero. */
  srcset: string;
  /** Layout width of the hero image box. */
  sizes: string;
  /** Layout width of the About portrait box. */
  aboutSizes: string;
  /** AVIF + WebP srcset for the About portrait. */
  aboutSrcset: string;
  /** Intrinsic dimensions, declared to reserve space and avoid layout shift. */
  width: number;
  height: number;
}

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} kB`;

/**
 * Emits `srcset` with AVIF and WebP interleaved per width. Browsers pick the
 * first candidate they can decode, so AVIF is always preferred over WebP
 * without needing `<picture>` and separate media conditions.
 */
function interleave(avif: Variant[], webp: Variant[]): string {
  const parts: string[] = [];
  for (const variant of avif) {
    parts.push(`${variant.url} ${variant.width}w`);
    const match = webp.find((candidate) => candidate.width === variant.width);
    if (match) parts.push(`${match.url} ${match.width}w`);
  }
  return parts.join(", ");
}

async function buildPortrait(): Promise<void> {
  const source = media("portrait-source.png");
  const meta = await sharp(source).metadata();
  const sourceWidth = meta.width ?? 1402;
  const sourceHeight = meta.height ?? 1122;
  const widths = [...new Set(WIDTHS)].filter((w) => w <= sourceWidth);

  const dir = out("images/profile");
  mkdirSync(dir, { recursive: true });

  const byExt = new Map<string, Variant[]>();
  let total = 0;

  for (const encoder of ENCODERS) {
    const variants: Variant[] = [];

    for (const width of widths) {
      const buffer = await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .toFormat(encoder.ext, { quality: encoder.quality, effort: encoder.effort })
        .toBuffer();

      const name = `portrait-${width}-${shortHash(buffer)}.${encoder.ext}`;
      writeFileSync(resolve(dir, name), buffer);
      variants.push({ url: `/images/profile/${name}`, width });
      total += buffer.length;
    }

    byExt.set(encoder.ext, variants);
  }

  const avif = byExt.get("avif") ?? [];
  const webp = byExt.get("webp") ?? [];
  const largest = webp[webp.length - 1];

  const portrait: PortraitMedia = {
    src: largest.url,
    srcset: interleave(avif, webp),
    // Every variant shares the master aspect ratio, so `sizes` only has to
    // describe the rendered box, not the crop.
    sizes: "(min-width: 1280px) 58vw, (min-width: 640px) 75vw, 100vw",
    aboutSizes: "(min-width: 1024px) 38vw, (min-width: 640px) 60vw, 100vw",
    aboutSrcset: interleave(avif, webp),
    width: sourceWidth,
    height: sourceHeight,
  };

  const original = statSync(source).size;
  console.log(
    `  portrait: ${kb(original)} -> ${kb(total)} across ${avif.length + webp.length} variants`,
  );

  writeManifest(portrait);
}

async function buildIcons(): Promise<void> {
  const source = media("icon-source.png");
  const targets = [
    { file: "favicon-32.png", size: 32 },
    { file: "favicon-192.png", size: 192 },
    { file: "apple-touch-icon-180.png", size: 180 },
  ];

  const original = statSync(source).size;
  let total = 0;

  for (const target of targets) {
    const buffer = await sharp(source)
      .resize({ width: target.size, height: target.size, fit: "cover" })
      .toFormat("png", { compressionLevel: 9, palette: true, quality: 90 })
      .toBuffer();
    writeFileSync(out(target.file), buffer);
    total += buffer.length;
    console.log(`  ${target.file}: ${kb(buffer.length)}`);
  }

  console.log(`  icons: ${kb(original)} -> ${kb(total)}`);
}

function writeManifest(portrait: PortraitMedia): void {
  const body = `/**
 * GENERATED FILE — do not edit by hand.
 * Written by \`scripts/optimize-assets.ts\`, which runs on prebuild/predev.
 * Re-run \`npm run optimize:images\` after changing the masters in \`media/\`.
 */

export interface PortraitMedia {
  /** Largest WebP variant; used as the \`src\` fallback. */
  src: string;
  /** Interleaved AVIF + WebP srcset for the hero. */
  srcset: string;
  /** Layout width of the hero image box. */
  sizes: string;
  /** Layout width of the About portrait box. */
  aboutSizes: string;
  /** AVIF + WebP srcset for the About portrait. */
  aboutSrcset: string;
  /** Intrinsic dimensions, declared to reserve space and avoid layout shift. */
  width: number;
  height: number;
}

export const heroPortrait: PortraitMedia = ${JSON.stringify(portrait, null, 2)};
`;

  writeFileSync(resolve(root, "src/data/media.ts"), body, "utf8");
}

console.log("optimize-assets");
await buildPortrait();
await buildIcons();
