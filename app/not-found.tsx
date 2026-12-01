import type { Metadata } from "next";
import Link from "next/link";
import { Tuner, type Station } from "@/components/tuner";

export const metadata: Metadata = { title: "404, no signal" };

const stations: Station[] = [
  { freq: 90, label: "Home", href: "/" },
  { freq: 96.5, label: "Work", href: "/#work" },
  { freq: 101, label: "Projects", href: "/#projects" },
  { freq: 105.5, label: "Contact", href: "/#contact" },
];

export default function NotFound() {
  return (
    <main id="main" className="theme-dark min-h-[100svh] pt-28">
      <div className="wrap grid items-center gap-x-12 gap-y-10 pb-16 lg:grid-cols-2">
        <div>
          <h1 className="text-[clamp(6rem,24vw,17rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">
            4<span className="dot sig-num tracking-normal">0</span>4
          </h1>
          <p className="mt-6 max-w-[30ch] text-[1.5rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2rem]">
            Nothing is broadcasting on this address.
          </p>
          <p className="mt-3 max-w-[44ch] text-[1.0625rem] text-muted">
            The page moved or never existed. Tune to a station that does, or take the direct line.
          </p>
          <ul className="mt-6 grid max-w-sm border-t border-line">
            {stations.map((s) => (
              <li key={s.href} className="border-b border-line">
                <Link href={s.href} className="row-link flex min-h-12 items-center gap-5 px-2">
                  <span className="dot sig-num w-16 text-xl">{s.freq.toFixed(1)}</span>
                  <span className="text-[1.0625rem] font-semibold">{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex lg:justify-end">
          <Tuner stations={stations} />
        </div>
      </div>
    </main>
  );
}
