import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Schibsted_Grotesk, JetBrains_Mono } from "next/font/google";
import { SITE, profile } from "@/lib/content";
import "./globals.css";

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Schibsted_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const title = `${profile.name} — ${profile.role}`;
const description = `${profile.role} in Bangalore, now at ${profile.current}. ${profile.lead} 100K+ installs and 50+ releases at Klydo; OpenArc, a native Mac browser with 2,600+ tests.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  authors: [{ name: profile.name }],
  openGraph: { title, description, type: "website", url: SITE },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ea",
  colorScheme: "light",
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
  knowsAbout: ["Flutter", "Swift", "Server-driven UI", "Mobile release engineering", "Web3"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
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
