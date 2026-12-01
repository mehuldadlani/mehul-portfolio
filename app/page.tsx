import { Desktop } from "@/components/os/desktop";
import { getLive } from "@/lib/live";

export default async function Home() {
  return <Desktop live={await getLive()} />;
}
