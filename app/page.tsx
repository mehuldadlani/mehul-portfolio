import { Nav } from "@/components/nav";
import { Hero, Receipts } from "@/components/hero";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards, Contact } from "@/components/closing";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main id="main">
        <Hero />
        <Receipts />
        <Work />
        <Projects />
        <Awards />
        <Contact />
      </main>
    </>
  );
}
