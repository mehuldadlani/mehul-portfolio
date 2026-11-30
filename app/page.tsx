import { Hero } from "@/components/hero";
import { Receipts } from "@/components/receipts";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards } from "@/components/awards";
import { Contact } from "@/components/contact";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Receipts />
        <Work />
        <Projects />
        <Awards />
      </main>
      <Contact />
    </>
  );
}
