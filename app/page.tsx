import { Header, Hero } from "@/components/top";
import { WorkSection, Inventory, Awards, Contact, Credits, Facts } from "@/components/sections";
import { SaveFile } from "@/components/save-file";
import { Runtime } from "@/components/arcade";
import { latestActivity, notchVersion, lastPlayed } from "@/lib/live";

export default async function Home() {
  // each resolves to null on any failure, so the page never depends on them
  const [activity, notch, track] = await Promise.all([latestActivity(), notchVersion(), lastPlayed()]);
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        <div className="game-view" id="top">
          <Hero />
          <WorkSection />
          <Inventory notchVersion={notch} />
          <Awards />
          <SaveFile activity={activity} notch={notch} track={track} />
          <Contact />
        </div>
        <Facts />
      </main>
      <Credits />
      <Runtime />
    </>
  );
}
