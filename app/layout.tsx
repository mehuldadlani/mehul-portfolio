import type { Metadata, Viewport } from "next";
import { Jersey_10, Atkinson_Hyperlegible_Next, Atkinson_Hyperlegible_Mono } from "next/font/google";
import { SITE, profile } from "@/lib/content";
import "./globals.css";

const pixel = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--font-pixel", display: "swap" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = Atkinson_Hyperlegible_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const title = "Mehul Dadlani, Product Engineer";
const description =
  "Product engineer in Bangalore, now at Confido Health. Took a Flutter commerce app to 100K+ installs and 50+ releases; builds native Mac software in Swift.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  authors: [{ name: profile.name }],
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: SITE, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#15123A",
  colorScheme: "dark",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE,
  jobTitle: profile.role,
  email: `mailto:${profile.email}`,
  worksFor: { "@type": "Organization", name: "Confido Health" },
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  sameAs: [profile.github, profile.linkedin, profile.cv],
  knowsAbout: ["Flutter", "Swift", "Mobile engineering", "Server-driven UI", "Application security"],
};

// runs before paint: restores the facts view / CRT choice and marks JS as available
const boot = `try{var d=document.documentElement;d.classList.add('js');var v=localStorage.getItem('md26.view');if(v)d.dataset.view=v;var c=localStorage.getItem('md26.crt');if(c)d.dataset.crt=c;if(location.hash==='#facts')d.dataset.view='facts'}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${pixel.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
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
