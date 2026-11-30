import type { Metadata, Viewport } from "next";
import { Fraunces, Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { SITE, profile } from "@/lib/content";
import "lenis/dist/lenis.css";
import "./globals.css";

/* Fraunces at its display optical size with the wonky forms off. */
const serif = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  display: "swap",
});

const sans = Schibsted_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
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
  colorScheme: "light dark",
};

/* Apply a saved (or ?edition=ink linked) "ink edition" before first paint. */
const editionScript = `try{var e=new URLSearchParams(location.search).get("edition")||localStorage.getItem("edition");if(e==="ink")document.documentElement.dataset.theme="dark"}catch(e){}`;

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
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: editionScript }} />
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
