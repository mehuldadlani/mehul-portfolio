import { Nav } from "@/components/nav";
import { Hero, Receipts } from "@/components/hero";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards, Contact } from "@/components/closing";
import { OffClock } from "@/components/off-clock";
import { PrintCover } from "@/components/print-cover";
import { SmoothScroll } from "@/components/smooth-scroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <PrintCover />
      <main id="main">
        <Hero />
        <Receipts />
        <Work />
        <Projects />
        <Awards />
        <OffClock />
        <Contact />
      </main>
    </>
  );
}
