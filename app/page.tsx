import { Masthead, Hero } from "@/components/hero";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards } from "@/components/awards";
import { Contact, Colophon } from "@/components/contact";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <div className="progress" aria-hidden="true" />
      <Masthead />
      <main id="main">
        <Hero />
        <Work />
        <Projects />
        <Awards />
        <Contact />
      </main>
      <Colophon />
    </>
  );
}
