import type { Metadata, Viewport } from "next";
import { Anybody, Azeret_Mono, Schibsted_Grotesk } from "next/font/google";
import { SITE, profile } from "@/lib/content";
import { CommandHost } from "@/components/command-host";
import "./globals.css";

const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"], display: "swap" });
const azeret = Azeret_Mono({ variable: "--font-azeret", subsets: ["latin"], display: "swap", preload: false });

const TITLE = "Mehul Dadlani — Product Engineer (Flutter, mobile, native)";
const DESCRIPTION =
  "Product engineer in Bangalore. Took a Flutter commerce app to 100K+ installs and 50+ releases, built a server-driven UI, and builds native Mac software in Swift. Now at Confido Health.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Mehul Dadlani",
    "Product Engineer",
    "Flutter Developer",
    "Swift",
    "Mobile Engineer",
    "Bangalore",
  ],
  authors: [{ name: profile.name, url: SITE }],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: SITE,
    siteName: profile.name,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f3f6fa",
  colorScheme: "light",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE,
  email: `mailto:${profile.email}`,
  image: `${SITE}/opengraph-image`,
  jobTitle: profile.role,
  description: DESCRIPTION,
  worksFor: { "@type": "Organization", name: profile.current },
  alumniOf: { "@type": "CollegeOrUniversity", name: "SRM University" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bangalore",
    addressCountry: "IN",
  },
  sameAs: [profile.github, profile.linkedin, profile.cv, "https://klydo.mehuldadlani.dev"],
  knowsAbout: ["Flutter", "Swift", "Mobile Engineering", "Server-Driven UI", "Web3", "Application Security"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${anybody.variable} ${schibsted.variable} ${azeret.variable}`}>
      <body>
        <noscript>
          <style>{".js-only{display:none!important}.plate-cover{animation:none;display:none}"}</style>
        </noscript>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:border-2 focus:border-fg focus:bg-bg focus:px-4 focus:py-2 focus:font-semibold focus:text-fg"
        >
          Skip to content
        </a>
        {children}
        <CommandHost />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
