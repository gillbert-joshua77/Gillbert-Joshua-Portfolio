import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Identity } from "@/components/sections/Identity";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";

interface HomePageProps {
  heroActive: boolean;
}

export function HomePage({ heroActive }: HomePageProps) {
  return (
    <>
      <div data-theme="light"><Hero active={heroActive} /></div>
      <div data-theme="light"><About /></div>
      <div data-theme="light"><Skills /></div>
      <div data-theme="light"><Projects /></div>
      <div data-theme="light"><Journey /></div>
      <Identity />
      <Contact />
      <Footer />
    </>
  );
}
