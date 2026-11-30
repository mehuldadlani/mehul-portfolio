import type { Metadata, Viewport } from "next";
import { Caveat, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { SITE, profile } from "@/lib/content";
import { printBootScript } from "@/lib/print";
import { markupBootScript } from "@/lib/markup";
import "./globals.css";

const nippo = localFont({
  src: [
    { path: "./fonts/Nippo-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Nippo-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-nippo",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

/* the reviewer's handwriting. Not preloaded: only .note uses it, so the file
   is fetched the first time markup is switched on */
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  preload: false,
});

const title = `${profile.name}, ${profile.role}`;
const description =
  "Product engineer in Bangalore, now at Confido Health. Took a Flutter commerce app to 100K+ installs and 50+ production releases, and builds native Mac software in Swift.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  keywords: ["Mehul Dadlani", "Product Engineer", "Flutter", "Swift", "Server-driven UI", "Bangalore"],
  authors: [{ name: profile.name, url: SITE }],
  openGraph: { title, description, type: "website", url: SITE, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#14438f",
  colorScheme: "dark light",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE,
  email: `mailto:${profile.email}`,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: profile.current },
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: ["Flutter", "Mobile engineering", "Server-driven UI", "Swift", "Application security"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nippo.variable} ${plex.variable} ${jetbrainsMono.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: printBootScript + ";" + markupBootScript }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-redline focus:px-4 focus:py-3 focus:font-semibold focus:text-night"
        >
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </body>
    </html>
  );
}
