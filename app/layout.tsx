import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Doto, Geist_Mono } from "next/font/google";
import { SITE, profile, receipts } from "@/lib/content";
import { commands } from "@/lib/commands";
import { SiteHeader } from "@/components/site-header";
import { Console } from "@/components/console";
import { SmoothScroll } from "@/components/smooth-scroll";
import { FLIP_BOOT } from "@/lib/theme";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  weight: ["700", "900"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
  authors: [{ name: profile.name, url: SITE }],
  openGraph: { title, description, type: "website", url: SITE, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0e0e0f",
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
  sameAs: [profile.github, profile.linkedin, profile.cv],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${doto.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: FLIP_BOOT }} />
      </head>
      <body className="theme-dark">
        <a
          href="#main"
          className="sr-only-focusable fixed left-4 top-4 z-[80] rounded-lg bg-signal px-4 py-3 font-semibold text-ink"
        >
          Skip to content
        </a>
        <div className="progress" aria-hidden />
        <SiteHeader />
        {children}
        <Console
          commands={commands}
          email={profile.email}
          slip={{
            name: profile.name,
            role: profile.role,
            current: profile.current,
            city: profile.location.split(",")[0],
            cv: profile.cv,
            email: profile.email,
            // the receipt is narrow: drop the aside from "tests in OpenArc, my Mac browser"
            rows: receipts.map((r) => ({ ...r, label: r.label.split(",")[0] })),
          }}
        />
        <SmoothScroll />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
