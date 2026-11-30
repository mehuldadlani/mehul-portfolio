import type { Metadata } from "next";
import { profile } from "@/lib/content";

export const metadata: Metadata = { title: "Sheet not found" };

export default function NotFound() {
  return (
    <main id="main" className="wrap flex min-h-svh flex-col justify-center py-16">
      <div className="inline-block max-w-full self-start">
        <h1 className="font-display text-[15vw] font-bold uppercase leading-[0.86] tracking-[-0.015em] md:text-[min(10.5vw,150px)]">
          Sheet not found
        </h1>
        <div className="dim mt-5" aria-hidden>
          <span className="dim-arrow" />
          <span className="dim-rule" />
          <span className="dim-label">404</span>
          <span className="dim-rule" />
          <span className="dim-arrow end" />
        </div>
      </div>
      <p className="mt-8 max-w-md text-lg text-muted">
        This drawing was never issued, or it was withdrawn. The set has one sheet, and it is the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {/* plain anchor on purpose: a full reload is fine from a dead end */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-redline">
          Back to the drawing
        </a>
        <a href={profile.cv} className="btn">
          Read the CV
        </a>
      </div>
    </main>
  );
}
