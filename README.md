# Gillbert Joshua M J — Portfolio

Premium interactive portfolio. React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Three.js (React Three Fiber + drei) · Framer Motion · GSAP · Lenis.

## Scripts

```bash
npm run dev       # start dev server
npm run build     # typecheck + production build
npm run preview   # preview production build
npm run lint      # oxlint
```

## Architecture

```
src/
  components/
    layout/        App shell providers, footer
    navigation/    Navbar, full-screen menu overlay
    ui/            Cursor, MagneticButton, SplitText, Reveal, SectionHeading
    three/         Lazy-loaded AI Core scene (shaders, particles)
    sections/      Page sections (Hero live; others pending)
    transitions/   Preloader
  pages/           HomePage
  hooks/           Lenis smooth scroll, media queries, reduced motion, mouse
  lib/             utils, motion constants, gsap singleton
  data/            Site content and navigation (separate from components)
  styles/          Tailwind v4 design tokens and base styles
```

Desktop receives the full WebGL experience; mobile and `prefers-reduced-motion` receive simplified or static variants.
