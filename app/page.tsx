import { Header, Hero } from "@/components/top";
import { WorkSection, Inventory, Awards, Contact, Credits, Facts } from "@/components/sections";
import { Runtime } from "@/components/arcade";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="game-view" id="top">
          <Hero />
          <WorkSection />
          <Inventory />
          <Awards />
          <Contact />
        </div>
        <Facts />
      </main>
      <Credits />
      <Runtime />
    </>
  );
}
