import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { Work } from "@/components/work";
import { Projects } from "@/components/projects";
import { Achievements } from "@/components/achievements";
import { Contact } from "@/components/contact";
import { ConsoleSig } from "@/components/telemetry";

export default function Home() {
  return (
    <>
      <ConsoleSig />
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Projects />
        <Achievements />
      </main>
      <Contact />
    </>
  );
}
