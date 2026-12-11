import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import { MenuSelectionProvider } from "@/components/providers/MenuSelectionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Luxury wedding planning, bespoke stage decoration, corporate events, and authentic Kerala & multi-cuisine catering in Ayoor, Kollam, Kerala. Led by Sidhiqe.",
  keywords: [
    "A.S Event Management",
    "Event Management Ayoor",
    "Kollam Wedding Planners",
    "Kerala Catering Services",
    "Stage Decoration Kollam",
    "Kerala Sadya Catering",
    "Malabar Biriyani Catering",
  ],
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Bespoke weddings, engagements, corporate galas, stage artistry, and customizable catering menus in Ayoor, Kollam, Kerala.",
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: BRAND.name,
    description: `${BRAND.tagline} Full-service event management, stage decoration, and custom catering in Ayoor, Kollam, Kerala.`,
    telephone: `+91-${BRAND.whatsappPrimary}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ayoor",
      addressRegion: "Kollam, Kerala",
      addressCountry: "IN",
    },
    founder: {
      "@type": "Person",
      name: BRAND.proprietor,
    },
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F2] text-[#23261A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MenuSelectionProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingActions />
        </MenuSelectionProvider>
      </body>
    </html>
  );
}
