import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function SectionScaffold() {
  return (
    <section
      id="about"
      className="relative flex min-h-[80svh] flex-col justify-center px-6 py-32 sm:px-10 lg:px-16"
    >
      <SectionHeading index="02" title="About" label="In development" />
      <Reveal className="mt-20 sm:mt-28">
        <p className="max-w-4xl font-display text-[clamp(1.8rem,5vw,3.8rem)] font-medium leading-[1.08] tracking-tight text-ink">
          The story unfolds here — <span className="text-stroke-faint">about, skills,
          projects, research</span> and the journey ahead.
        </p>
        <p className="mt-8 max-w-md font-sans text-sm leading-relaxed text-mist">
          Sections are being crafted with the same care as the hero. The
          foundation — motion system, 3D core, navigation — is now in place.
        </p>
      </Reveal>
    </section>
  );
}
