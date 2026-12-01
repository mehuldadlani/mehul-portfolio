import Link from "next/link";
import { profile } from "@/lib/content";
import { HeaderControls } from "@/components/header-controls";
import { Ago, Clock } from "@/components/clock";
import { getLastPush } from "@/lib/live";
import { ArrowUpRight } from "@/components/icons";

const nav = [
  { label: "Work", href: "/#work" },
  { label: "Projects", href: "/#projects" },
  { label: "Awards", href: "/#awards" },
  { label: "Contact", href: "/#contact" },
];

const short = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" });

export async function SiteHeader() {
  const push = await getLastPush(); // same cached read as the "Right now" panel
  return (
    <header className="theme-device pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="wrap pt-3">
        <div className="pointer-events-auto flex h-14 min-w-0 items-center gap-1 rounded-[14px] border border-white/12 bg-[#151516] pl-2 pr-1.5 shadow-[0_12px_32px_-16px_rgb(0_0_0/0.7)]">
          <Link
            href="/#top"
            aria-label={`${profile.name}, back to top`}
            data-qa="logo"
            className="press flex h-11 select-none items-center gap-2.5 rounded-[10px] px-2.5 font-extrabold [-webkit-touch-callout:none] tracking-[-0.03em] hover:bg-white/8"
          >
            <span className="led" />
            <span className="text-[1.0625rem]">MD</span>
          </Link>

          <nav aria-label="Sections" className="ml-2 hidden lg:flex">
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="flex h-11 items-center rounded-[10px] px-3 text-[0.9375rem] font-medium text-muted transition-colors hover:bg-white/8 hover:text-fg"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <p className="lcd ml-auto hidden h-9 items-center gap-3 whitespace-nowrap px-3 text-[0.9375rem] leading-none xl:flex">
            <span>Now at {profile.current}</span>
            <span className="text-[#a3b46a]">BLR</span>
            <Clock fallback="IST" />
            {push && (
              <Link href="/#now" className="hidden h-9 items-center gap-3 hover:underline min-[1500px]:flex">
                <span className="text-[#a3b46a]">Push</span>
                <Ago at={push.at} fallback={short.format(new Date(push.at))} />
              </Link>
            )}
          </p>

          <div className="ml-auto flex items-center gap-1 xl:ml-3">
            <a
              href={profile.cv}
              target="_blank"
              rel="noreferrer"
              className="hidden h-11 items-center gap-1 rounded-[10px] px-3 min-[380px]:flex text-[0.9375rem] font-semibold hover:bg-white/8"
            >
              Résumé <ArrowUpRight width={16} height={16} />
            </a>
            <HeaderControls />
          </div>
        </div>
      </div>
    </header>
  );
}
