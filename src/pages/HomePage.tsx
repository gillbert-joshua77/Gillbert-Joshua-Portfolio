import { Hero } from "@/components/sections/Hero";
import { SectionScaffold } from "@/components/sections/SectionScaffold";
import { Footer } from "@/components/layout/Footer";

interface HomePageProps {
  heroActive: boolean;
}

export function HomePage({ heroActive }: HomePageProps) {
  return (
    <>
      <Hero active={heroActive} />
      <SectionScaffold />
      <Footer />
    </>
  );
}
