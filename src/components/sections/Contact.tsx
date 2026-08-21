import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { useState } from "react";

import { site, socials } from "@/data/site";
import { cn } from "@/lib/utils";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section
      id="contact"
      className="relative px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="07" title="Contact" label="Get in touch" />

      <div className="mt-20 sm:mt-28">
        <Reveal>
          <h2 className="font-display text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-ink">
            WHAT ARE
            <br />
            <span className="text-stroke-faint">WE BUILDING</span>
            <br />
            NEXT?
          </h2>
        </Reveal>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24">
        {/* Form */}
        <Reveal delay={0.15}>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist"
                >
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  className="w-full border-b border-hairline bg-transparent py-3 font-sans text-sm text-ink outline-none transition-colors focus:border-accent placeholder:text-mist/40"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full border-b border-hairline bg-transparent py-3 font-sans text-sm text-ink outline-none transition-colors focus:border-accent placeholder:text-mist/40"
                  placeholder="you@email.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist"
              >
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                required
                className="w-full border-b border-hairline bg-transparent py-3 font-sans text-sm text-ink outline-none transition-colors focus:border-accent placeholder:text-mist/40"
                placeholder="What's this about?"
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                className="w-full resize-none border-b border-hairline bg-transparent py-3 font-sans text-sm text-ink outline-none transition-colors focus:border-accent placeholder:text-mist/40"
                placeholder="Tell me about your project or idea..."
              />
            </div>

            <motion.button
              type="submit"
              data-hover
              className={cn(
                "group mt-4 flex items-center gap-3 border border-hairline px-8 py-4 font-mono text-xs uppercase tracking-[0.25em] text-ink",
                "transition-all duration-500 hover:border-accent hover:bg-accent/10",
              )}
              whileTap={{ scale: 0.97 }}
            >
              {submitted ? (
                <span>Message sent</span>
              ) : (
                <>
                  <span>Send message</span>
                  <Send className="size-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" strokeWidth={1.5} />
                </>
              )}
            </motion.button>
          </form>
        </Reveal>

        {/* Info + Social */}
        <Reveal delay={0.25}>
          <div className="flex flex-col justify-between">
            <div>
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
                Direct
              </p>
              <a
                href={`mailto:${site.email}`}
                data-hover
                className="mt-3 inline-block font-sans text-lg text-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
              >
                {site.email}
              </a>

              <div className="mt-10">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
                  Based in
                </p>
                <p className="mt-2 font-sans text-lg text-ink">
                  {site.location.city}, {site.location.state}, {site.location.country}
                </p>
              </div>
            </div>

            {/* Social links */}
            <div className="mt-12">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist">
                Connect
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer noopener"
                    data-hover
                    className="group flex items-center gap-3 font-mono text-sm uppercase tracking-[0.2em] text-mist transition-colors hover:text-ink"
                  >
                    <span className="h-px w-6 bg-hairline transition-all duration-300 group-hover:w-10 group-hover:bg-accent" />
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
