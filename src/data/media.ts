/**
 * GENERATED FILE — do not edit by hand.
 * Written by `scripts/optimize-assets.ts`, which runs on prebuild/predev.
 * Re-run `npm run optimize:images` after changing the masters in `media/`.
 */

export interface PortraitMedia {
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

export const heroPortrait: PortraitMedia = {
  "src": "/images/profile/portrait-1402-7cc8fa5c.webp",
  "srcset": "/images/profile/portrait-480-e18f4dab.avif 480w, /images/profile/portrait-480-09adc6c4.webp 480w, /images/profile/portrait-768-12e255b6.avif 768w, /images/profile/portrait-768-ca08f366.webp 768w, /images/profile/portrait-1024-f9fd7b8c.avif 1024w, /images/profile/portrait-1024-32959430.webp 1024w, /images/profile/portrait-1402-4ff8c59f.avif 1402w, /images/profile/portrait-1402-7cc8fa5c.webp 1402w",
  "sizes": "(min-width: 1280px) 58vw, (min-width: 640px) 75vw, 100vw",
  "aboutSizes": "(min-width: 1024px) 38vw, (min-width: 640px) 60vw, 100vw",
  "aboutSrcset": "/images/profile/portrait-480-e18f4dab.avif 480w, /images/profile/portrait-480-09adc6c4.webp 480w, /images/profile/portrait-768-12e255b6.avif 768w, /images/profile/portrait-768-ca08f366.webp 768w, /images/profile/portrait-1024-f9fd7b8c.avif 1024w, /images/profile/portrait-1024-32959430.webp 1024w, /images/profile/portrait-1402-4ff8c59f.avif 1402w, /images/profile/portrait-1402-7cc8fa5c.webp 1402w",
  "width": 1402,
  "height": 1122
};
