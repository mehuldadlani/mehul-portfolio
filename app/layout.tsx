import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE, profile } from "@/lib/content";
import "./globals.css";

/* One family, every width. Archivo's variable file carries both the
   width (62–125) and weight (100–900) axes. */
const text = localFont({
  src: "./fonts/Archivo-var.woff2",
  variable: "--font-text",
  weight: "100 900",
  display: "swap",
  // off on both faces so they emit one identical file, fetched once
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

/* Same file again with trimmed vertical metrics, so poster lines can
   stack cap-to-cap without their boxes overlapping. */
const display = localFont({
  src: "./fonts/Archivo-var.woff2",
  variable: "--font-display",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "62% 125%" },
    { prop: "ascent-override", value: "72%" },
    { prop: "descent-override", value: "6%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

const title = `${profile.name}, ${profile.role}`;
const description =
  "Product engineer in Bangalore, now at Confido Health. Took a Flutter commerce app to 100K+ installs and 50+ production releases, and builds native Mac software in Swift.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  authors: [{ name: profile.name, url: SITE }],
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: SITE, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

const INK_BOOT =
  '(function(d){d.classList.add("js");try{var i=localStorage.getItem("ink");if(i==="pink"||i==="teal")d.dataset.ink=i}catch(e){}})(document.documentElement)';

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
  knowsAbout: ["Flutter", "Swift", "Server-driven UI", "Mobile engineering", "Release engineering"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${text.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* before first paint: mark JS as running and restore the chosen ink */}
        <script dangerouslySetInnerHTML={{ __html: INK_BOOT }} />
      </head>
      <body>
        <a href="#main" className="skip">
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
