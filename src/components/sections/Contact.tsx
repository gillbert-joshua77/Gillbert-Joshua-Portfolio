import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { site, socials } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const CONTACT_SOCIALS = ["Email", "LinkedIn", "GitHub"];

export function Contact() {
  const links = socials.filter((s) => CONTACT_SOCIALS.includes(s.label));

  return (
    <section id="contact" data-theme="dark" className="relative bg-forest px-6 pb-40 pt-44 text-[#F9EBD7] sm:px-10 sm:pb-48 sm:pt-56 lg:px-16 lg:pb-56 lg:pt-64">
      <SectionHeading index="07" title="Contact" label="Get in touch" className="text-[#F9EBD7]" />

      {/* Giant closing statement */}
      <div className="mt-28 sm:mt-36">
        <Reveal>
          <h2 className="font-display text-[clamp(3.2rem,12vw,11rem)] font-semibold leading-[0.92] tracking-[-0.01em] text-[#F9EBD7]">
            LET&apos;S
            <br />
            <span className="text-transparent [--tw-text-stroke-width:1px] [-webkit-text-stroke-width:1px] [--tw-text-stroke-color:rgba(249,235,215,0.4)] [-webkit-text-stroke-color:rgba(249,235,215,0.4)]">BUILD</span>
            <br />
            SOMETHING<span className="text-spark">.</span>
          </h2>
        </Reveal>
      </div>

      <div className="mt-28 grid grid-cols-1 gap-20 sm:mt-36 lg:grid-cols-12 lg:gap-16">
        {/* Direct email */}
        <div className="lg:col-span-7">
          <Reveal delay={0.15}>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-[rgba(249,235,215,0.7)]">
              Start a conversation
            </p>
            <motion.a
              href={`mailto:${site.email}`}
              data-hover
              whileTap={{ scale: 0.98 }}
              transition={{ ease: EASE_EXPO }}
              className="group mt-8 inline-flex flex-wrap items-center gap-4"
            >
              <span className="relative font-display text-[clamp(1.35rem,3.4vw,2.6rem)] font-medium tracking-tight text-[#F9EBD7]">
                {site.email}
                <span className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-100 bg-[#F9EBD7] transition-transform duration-500 group-hover:scale-x-0" />
                <span className="absolute -bottom-2 left-0 h-px w-full origin-right scale-x-0 bg-[#F9EBD7] transition-transform duration-500 delay-100 group-hover:scale-x-100" />
              </span>
              <ArrowUpRight
                className="size-7 text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </motion.a>

            <div className="mt-16 flex items-center gap-3">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-accent-soft" aria-hidden="true" />
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-[rgba(249,235,215,0.7)]">
                {site.availability} — {site.location.label}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Social links */}
        <div className="lg:col-span-4 lg:col-start-9">
          <Reveal delay={0.25}>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-[rgba(249,235,215,0.7)]">
              Elsewhere
            </p>
            <ul className="mt-6 border-t border-[rgba(249,235,215,0.15)]">
              {links.map((social) => (
                <li key={social.label} className="border-b border-[rgba(249,235,215,0.15)]">
                  <a
                    href={social.href}
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer noopener"
                    data-hover
                    className="group flex items-center justify-between py-5 font-sans text-lg text-[#F9EBD7] transition-colors duration-300 hover:text-accent"
                  >
                    {social.label}
                    <ArrowUpRight
                      className="size-4 text-[rgba(249,235,215,0.7)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
