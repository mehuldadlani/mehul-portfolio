import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { SITE, profile, work } from "@/lib/content";
import "./globals.css";

const display = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
  display: "swap",
});

const sans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin"],
  display: "swap",
});

const title = `${profile.name} — ${profile.role}`;
const description = `${profile.role} in Bangalore, now at ${profile.current}. Took the Klydo app to 100K+ installs and 50+ releases, builds native Mac software in Swift, and wrote the notch Flutter plugin.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  keywords: [profile.name, "Product Engineer", "Mobile Engineer", "Flutter", "Swift", "Bangalore"],
  authors: [{ name: profile.name, url: SITE }],
  openGraph: { title, description, type: "website", url: SITE, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f3f4f7",
  colorScheme: "light",
  viewportFit: "cover",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE,
  email: `mailto:${profile.email}`,
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: work[0].company },
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin, profile.cv],
  knowsAbout: ["Flutter", "Mobile engineering", "Server-driven UI", "Swift", "SwiftUI", "Release engineering"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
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
