import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Identity } from "@/components/sections/Identity";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Research } from "@/components/sections/Research";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";

interface HomePageProps {
  heroActive: boolean;
}

export function HomePage({ heroActive }: HomePageProps) {
  return (
    <>
      <Hero active={heroActive} />
      <About />
      <Identity />
      <Skills />
      <Projects />
      <Research />
      <Journey />
      <Contact />
      <Footer />
    </>
  );
}
