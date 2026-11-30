import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

/** Editorial portrait — real image when available, framed placeholder otherwise. */
function Portrait() {
  const reducedMotion = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Slow editorial parallax on the portrait
  useEffect(() => {
    if (reducedMotion || failed) return;
    const figure = figureRef.current;
    const img = imgRef.current;
    if (!figure || !img) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: figure,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, figure);

    return () => ctx.revert();
  }, [reducedMotion, failed]);

  return (
    <figure ref={figureRef} className="relative">
      <div className="relative aspect-[4/5] overflow-hidden border border-hairline bg-surface">
        {!failed ? (
          <img
            ref={imgRef}
            src={site.about.portrait.src}
            srcSet={site.about.portrait.srcset}
            sizes={site.about.portrait.sizes}
            width={site.about.portrait.width}
            height={site.about.portrait.height}
            alt={site.about.portrait.alt}
            loading="lazy"
            onError={() => setFailed(true)}
            className="size-full scale-[1.12] object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-4">
            {/* Thin inner frame — placeholder until the portrait is added */}
            <div className="pointer-events-none absolute inset-4 border border-hairline-soft" aria-hidden="true" />
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.35em] text-mist">
              Portrait
            </span>
            <span className="font-display text-sm font-medium uppercase tracking-[0.2em] text-mist">
              Coming soon
            </span>
          </div>
        )}
      </div>
       <figcaption className="mt-3 flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.28em] text-mist">
        <span>{site.about.portrait.caption}</span>
        <span aria-hidden="true">01</span>
      </figcaption>
    </figure>
  );
}

export function About() {
  const reducedMotion = usePrefersReducedMotion();
  const rolesRef = useRef<HTMLDivElement>(null);
  const rolesInView = useInView(rolesRef, { once: true, margin: "-15%" });

  return (
    <section id="about" aria-labelledby="about-heading" className="relative px-6 py-40 sm:px-10 sm:py-48 lg:px-16 lg:py-56">
      <SectionHeading index="02" title="About" label="The story" id="about-heading" />

      {/* Editorial headline */}
      <div className="mt-24 sm:mt-32">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-accent">
            {site.about.headline1}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-4 font-display text-[clamp(2.8rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.02em] text-ink">
            {site.about.headline2}
          </h2>
        </Reveal>
      </div>

      {/* Asymmetric grid — bio left, portrait offset right */}
      <div className="mt-28 grid grid-cols-1 gap-20 sm:mt-36 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 lg:col-start-1">
          <Reveal delay={0.15}>
            <p className="font-sans text-[clamp(1.05rem,2.2vw,1.35rem)] leading-[1.75] text-ink">
              {site.about.bio}
            </p>
          </Reveal>

          <Reveal delay={0.25} className="mt-16">
            <dl className="border-t border-hairline">
              {(
                [
                  ["Location", site.location.label],
                  ["Education", site.education],
                  ["Focus", "LLMs · Full-stack · Interactive web"],
                  ["Status", site.availability],
                ] as const
              ).map(([term, value]) => (
                <div
                  key={term}
                  className="flex items-baseline justify-between gap-6 border-b border-hairline py-4"
                >
                   <dt className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-mist">
                    {term}
                  </dt>
                  <dd className="text-right font-sans text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="lg:col-span-4 lg:col-start-8 lg:-mt-16">
          <Reveal delay={0.2}>
            <Portrait />
          </Reveal>
        </div>
      </div>

      {/* Role progression */}
      <div ref={rolesRef} className="mt-32 sm:mt-44">
        <Reveal>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-mist">
            The progression
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-px bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {site.about.roles.map((role, i) => (
            <motion.div
              key={role.label}
              className={cn(
                "group relative border border-hairline bg-paper px-6 py-12 transition-colors duration-500 hover:bg-surface sm:px-8 sm:py-16",
              )}
              initial={reducedMotion ? {} : { opacity: 0, y: 32 }}
              animate={
                rolesInView
                  ? { opacity: 1, y: 0 }
                  : reducedMotion
                    ? {}
                    : { opacity: 0, y: 32 }
              }
              transition={{ duration: 0.9, delay: i * 0.12, ease: EASE_EXPO }}
            >
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-accent">
                0{i + 1}
              </span>
              <h3 className="mt-5 font-display text-[clamp(1.4rem,3vw,2rem)] font-medium tracking-tight text-ink">
                {role.label}
              </h3>
              <p className="mt-4 max-w-[20rem] font-sans text-sm leading-relaxed text-mist">
                {role.description}
              </p>
              {/* Accent line on hover */}
              <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Decorative divider */}
      <div className="mt-36 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-hairline" />
        <span className="size-1 rounded-full bg-accent" />
        <span className="h-px flex-1 bg-hairline" />
      </div>
    </section>
  );
}
