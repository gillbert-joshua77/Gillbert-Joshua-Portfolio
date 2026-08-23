import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useEffect } from "react";

import { site } from "@/data/site";
import { EASE_EXPO } from "@/lib/motion";

interface ResumePageProps {
  onNavigate: (to: string) => void;
}

const HOME_TITLE = `${site.firstName} ${site.lastName} — AI Developer & Software Developer`;

export function ResumePage({ onNavigate }: ResumePageProps) {
  useEffect(() => {
    document.title = `Resume — ${site.firstName} ${site.lastName}`;
    return () => {
      document.title = HOME_TITLE;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-[100rem] px-6 pb-32 pt-32 sm:px-10 sm:pt-40 lg:px-16">
      {/* Header */}
      <header>
        <motion.button
          type="button"
          data-hover
          onClick={() => onNavigate("/")}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: EASE_EXPO }}
          className="group flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-mist transition-colors hover:text-ink"
        >
          <ArrowLeft
            className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          Home
        </motion.button>

        <motion.h1
          className="mt-10 font-display text-[clamp(3rem,9vw,8rem)] font-semibold leading-[0.92] tracking-[-0.02em] text-ink"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: EASE_EXPO }}
        >
          RESUME
        </motion.h1>

        <motion.div
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.25 }}
        >
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-accent">
            {site.firstName} {site.lastName}
          </p>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mist">
            {site.role}
          </p>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-faded">
            {site.resume.updatedLabel}
          </p>
        </motion.div>

        {/* Actions */}
        <motion.div
          className="mt-12 flex flex-wrap items-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: EASE_EXPO }}
        >
          <a
            href={site.resume.path}
            download
            data-hover
            className="border border-ink px-7 py-4 font-mono text-xs uppercase tracking-[0.25em] text-ink transition-colors duration-500 hover:bg-ink hover:text-paper"
          >
            Download resume
          </a>
          <a
            href={site.resume.path}
            target="_blank"
            rel="noreferrer noopener"
            data-hover
            className="group flex items-center gap-2 px-2 py-4 font-mono text-xs uppercase tracking-[0.25em] text-mist transition-colors duration-300 hover:text-ink"
          >
            Open PDF
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </a>
        </motion.div>
      </header>

      {/* Preview area */}
      <motion.section
        aria-label="Resume preview"
        className="mt-16 border border-hairline bg-surface"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.45, ease: EASE_EXPO }}
      >
        <object
          data={site.resume.path}
          type="application/pdf"
          aria-label="Resume PDF preview"
          className="h-[72vh] min-h-[420px] w-full"
        >
          {/* Rendered when the PDF is not yet present */}
          <div className="flex h-[72vh] min-h-[420px] flex-col items-center justify-center gap-5 p-10 text-center">
            <span className="font-display text-xl font-medium uppercase tracking-[0.15em] text-ink sm:text-2xl">
              PDF not added yet
            </span>
            <p className="max-w-md font-sans text-sm leading-relaxed text-mist">
              Drop{" "}
              <code className="font-mono text-[0.8em] text-ink">Gillbert-Joshua-Resume.pdf</code>{" "}
              into{" "}
              <code className="font-mono text-[0.8em] text-ink">public/resume/</code>{" "}
              and the live preview will appear here automatically.
            </p>
            <span className="mt-4 block h-px w-24 bg-hairline" aria-hidden="true" />
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
              {site.location.label}
            </p>
          </div>
        </object>
      </motion.section>

      <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-faded">
        Tip — “Download” saves the file; “Open PDF” opens it in a new tab.
      </p>
    </div>
  );
}
