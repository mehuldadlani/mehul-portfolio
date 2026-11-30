import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SITE, profile } from "@/lib/content";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const nippo = localFont({
  variable: "--font-nippo",
  src: [
    { path: "./fonts/Nippo-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Nippo-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  adjustFontFallback: "Arial",
});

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
  themeColor: "#0c1019",
  colorScheme: "dark",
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
    <html lang="en" className={`${jetbrainsMono.variable} ${nippo.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:border focus:border-accent focus:bg-[var(--bg-deep)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-accent"
        >
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
