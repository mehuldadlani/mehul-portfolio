import { Nav } from "@/components/nav";
import { Hero, Receipts } from "@/components/hero";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Awards } from "@/components/awards";
import { Now } from "@/components/now";
import { Contact, Footer } from "@/components/contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Receipts />
        <Work />
        <Projects />
        <Awards />
        <Now />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
