import { receipts } from "@/lib/content";
import { ArrowDown, ArrowUpRight } from "@/components/icons";

const proofFor = (href?: string) => {
  if (!href) return "";
  if (href.startsWith("http")) return "Klydo case study";
  if (href === "#openarc") return "OpenArc spec";
  if (href === "#awards") return "Awards list";
  return "Proof";
};

/* Hard numbers as a departure board: every row links to its proof. */
export function Receipts() {
  return (
    <section aria-labelledby="receipts-h" className="theme-paper">
      <div className="wrap py-10 md:py-14">
        <h2 id="receipts-h" className="sr-only">
          Receipts
        </h2>
        <ul className="grid border-t-2 border-fg lg:grid-cols-2 lg:gap-x-10">
          {receipts.map((r) => {
            const external = r.href?.startsWith("http");
            return (
              <li key={r.label} className="border-b border-line">
                <a
                  href={r.href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="row-link grid min-h-[5.5rem] grid-cols-[8.75rem_1fr_auto] items-center gap-x-6 px-1 py-3 sm:grid-cols-[13rem_1fr_auto] sm:px-3"
                >
                  <span className="dot text-[2.25rem] leading-none sm:text-[3.25rem]">{r.value}</span>
                  <span className="text-[1.0625rem] font-medium leading-snug sm:text-xl">
                    {r.label}
                  </span>
                  <span className="flex items-center gap-1.5 text-[0.9375rem] font-semibold">
                    <span className="hidden sm:inline lg:hidden xl:inline">{proofFor(r.href)}</span>
                    {external ? <ArrowUpRight className="arrow" /> : <ArrowDown />}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
