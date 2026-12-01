import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Spline_Sans_Mono } from "next/font/google";
import { SITE, profile } from "@/lib/content";
import "./globals.css";

const ui = Funnel_Sans({ variable: "--font-ui", subsets: ["latin"], display: "swap" });
const display = Funnel_Display({ variable: "--font-display", subsets: ["latin"], weight: ["700"], display: "swap" });
const code = Spline_Sans_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "500"], display: "swap", preload: false });

const title = "Mehul Dadlani, Product Engineer";
const description =
  "Product engineer in Bangalore, now at Confido Health. Took a Flutter commerce app to 100K+ installs and 50+ production releases, and builds OpenArc, a native Mac browser, on the side.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  keywords: ["Mehul Dadlani", "Product Engineer", "Flutter", "Swift", "OpenArc", "Bangalore"],
  authors: [{ name: profile.name, url: SITE }],
  openGraph: { title, description, type: "website", url: SITE, siteName: "MehulOS 26" },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f1" },
    { media: "(prefers-color-scheme: dark)", color: "#26241f" },
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: profile.current },
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin, profile.cv],
  knowsAbout: ["Flutter", "Swift", "Server-driven UI", "Mobile release engineering", "macOS development"],
};

/* Runs before first paint: switches the stacked document into the window
   manager and restores saved settings. Without it the page stays a readable
   stacked document. */
const boot = `(function(){var d=document.documentElement;d.dataset.js="1";try{var g=function(k,ok){var v=localStorage.getItem("mos-"+k);if(v&&ok.indexOf(v)>-1)d.dataset[k]=v};g("theme",["light","dark"]);g("wall",["sunrise","bands","plain"]);g("sound",["on"]);g("saver",["off"])}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${ui.variable} ${display.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </body>
    </html>
  );
}
