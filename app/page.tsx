import { Hero } from "@/components/hero";
import { Receipts } from "@/components/receipts";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards } from "@/components/awards";
import { Live } from "@/components/live";
import { Contact } from "@/components/contact";

/* ISR: the live channels in <Live /> are re-read about once an hour */
export const revalidate = 3600;

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Receipts />
        <Work />
        <Projects />
        <Awards />
        <Live />
      </main>
      <Contact />
    </>
  );
}
