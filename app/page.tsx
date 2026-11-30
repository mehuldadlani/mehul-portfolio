import { Awards, Contact, Hero, Projects, TopBar, Work } from "@/components/sections";
import { Pocket } from "@/components/pocket";

export default function Home() {
  return (
    <>
      <TopBar />
      <div className="shell">
        <main id="main" className="col">
          <Hero />
          <Work />
          <Projects />
          <Awards />
          <Contact />
        </main>
        <Pocket />
      </div>
    </>
  );
}
