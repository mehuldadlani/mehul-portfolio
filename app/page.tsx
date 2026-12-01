import { Hero } from "@/components/hero";
import { Klydo, Receipts, Releases, WorkIndex } from "@/components/work";
import { ApplyOS, Notch, OpenArc } from "@/components/projects";
import { Awards, Hire } from "@/components/closing";
import { Tonight } from "@/components/tonight";
import { Kinetic } from "@/components/kinetic";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Receipts />
      <WorkIndex />
      <Klydo />
      <Releases />
      <OpenArc />
      <Notch />
      <ApplyOS />
      <Awards />
      <Tonight />
      <Hire />
      <Kinetic />
    </main>
  );
}
