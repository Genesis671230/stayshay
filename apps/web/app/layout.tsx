import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { BRAND } from "@stayshay/core";
import "./globals.css";
import { AnnouncementBar } from "@/components/announcement-bar";
import { CityProvider } from "@/components/city";
import { siteCity } from "@/lib/city";
import { Late } from "@/components/late";
import { Analytics } from "@/components/analytics";
import { JsonLd } from "@/components/json-ld";
import { RefCapture } from "@/components/ref-capture";
import { MobileNav } from "@/components/mobile-nav";
import { Reveal } from "@/components/reveal";
import { LiveBeacon } from "@/components/live-beacon";
import { ClickMap } from "@/components/click-map";
import { WebMcp } from "@/components/webmcp";
import { TOOLS as MCP_TOOLS } from "@/lib/mcp";
import { activeAnnouncement } from "@/lib/store";
import { GA_ID, SITE, organizationLd, websiteLd } from "@/lib/seo";

// Brand pair: Fraunces (soft serif, headlines + wordmark) with Manrope (body, UI, numbers).
const display = Fraunces({ subsets: ["latin"], axes: ["SOFT", "opsz"], variable: "--font-display-face", display: "swap" });
const jakarta = Manrope({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

const title = `${BRAND.name}: Monthly Rooms & Studios, Rides and Home Care in UAE`;
const description =
  "Live well for less in the UAE: monthly rooms, bed spaces and studios, airport pick-ups and car lifts, supercars, and salon, care and repairs at your home.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: title, template: `%s | ${BRAND.name}` },
  description,
  applicationName: BRAND.name,
  keywords: [
    "bed space Dubai", "partition Dubai", "room for rent Dubai", "monthly room rent Dubai", "cheap apartment Dubai",
    "studio for rent monthly Dubai", "bed space Sharjah", "roommate Dubai", "airport pick up Dubai", "car lift Dubai", "supercar rental Dubai", "salon at home Dubai",
  ],
  alternates: {
    types: { "application/rss+xml": `${SITE}/blog/rss.xml` },
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // No title or description here: each page then shares its own, not the homepage's.
  openGraph: { siteName: BRAND.name, type: "website", locale: "en_AE", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: BRAND.name }] },
  twitter: { card: "summary_large_image" },
  // Google shows the favicon next to search results: give it PNGs (multiples of 48px) and a favicon.ico, all the new mark.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48 32x32" },
      { url: "/brand/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/stayshay-icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  category: "real estate",
};

export const viewport: Viewport = { themeColor: "#123D2E", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [a, city] = await Promise.all([activeAnnouncement(), siteCity()]);
  return (
    <html lang="en" className={`${jakarta.variable} ${display.variable}`}>
      <body>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <Analytics id={GA_ID} />
        <RefCapture />
        <CityProvider initial={city}>
        <AnnouncementBar a={a && { id: a.id, title: a.title, message: a.message, link: a.link ?? null }} />
        {children}
        <MobileNav />
        <Reveal />
        {/* Patricia (Ride, Rent, Buy, Care), Shay, the ride planner and the offers: after the page is ready. */}
        <Late />
        </CityProvider>
        <LiveBeacon />
        <ClickMap />
        <WebMcp tools={MCP_TOOLS.filter((t) => t.name !== "split_rent" && t.name !== "roommate_demand").map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, annotations }))} />
      </body>
    </html>
  );
}
