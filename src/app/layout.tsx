import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tillu — Hybrid, In-Person & Virtual Event Platform",
    template: "%s | Tillu",
  },
  description:
    "Tillu is an all-in-one hybrid, in-person and virtual event platform helping organizations host immersive conferences, trade shows, virtual museums, job fairs and webinars.",
  keywords: [
    "Tillu",
    "virtual event platform",
    "hybrid event platform",
    "in-person event technology",
    "virtual trade show",
    "event management software",
    "webinar platform",
    "matchmaking",
    "UK event platform",
  ],
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: "Tillu",
    title: "Tillu — Hybrid, In-Person & Virtual Event Platform",
    description:
      "Deliver immersive virtual, hybrid and in-person event experiences with 3D-style venues, live engagement, matchmaking and enterprise reporting.",
    images: [
      {
        url: "/images/hero-cube-fallback.jpg",
        width: 1200,
        height: 675,
        alt: "Tillu Hybrid, In-Person and Virtual Event Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tillu — Hybrid, In-Person & Virtual Event Platform",
    description:
      "All-in-one hybrid, in-person and virtual event technology built for global audiences.",
    images: ["/images/hero-cube-fallback.jpg"],
  },
  alternates: {
    canonical: SITE_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Tillu",
    url: SITE_URL,
    email: "hello@tillu.co.uk",
    telephone: "+44-23-8097-0305",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Cumberland House, Grosvenor Square",
      addressLocality: "Southampton",
      postalCode: "SO15 2BG",
      addressCountry: "GB",
    },
    description:
      "All-in-one hybrid, in-person and virtual event management platform.",
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#020617] text-slate-50 antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-cyan-400 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-slate-950"
        >
          Skip to main content
        </a>
        <SiteChrome>{children}</SiteChrome>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
      </body>
    </html>
  );
}
