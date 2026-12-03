import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Outfit } from "next/font/google";
import { CookieBanner } from "@/components/cookie-banner";
import { InstallAppBanner } from "@/components/install-app";
import { allowIndex } from "@/lib/utils";
import "./globals.css";

const sans = Outfit({ subsets: ["latin"], variable: "--font-outfit", weight: ["300", "400", "500", "600"] });
const serif = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", weight: ["500", "600", "700"] });
const script = Great_Vibes({ subsets: ["latin"], variable: "--font-script", weight: "400" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:43123";

export const viewport: Viewport = {
  themeColor: "#F3C9D2",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "HER BRANDS",
  title: { default: "HER BRANDS", template: "%s · HER BRANDS" },
  description: "HER BRANDS is a South African multi-brand house. This preview is a demonstration catalogue. Payments are not connected.",
  robots: allowIndex() ? { index: true, follow: true } : { index: false, follow: false },
  appleWebApp: {
    capable: true,
    title: "HER BRANDS",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
  openGraph: {
    title: "HER BRANDS",
    description: "Dream • Create • Grow.",
    images: ["/brand/her-brands-master-logo.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${sans.variable} ${serif.variable} ${script.variable}`}>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <InstallAppBanner />
        {children}
        <CookieBanner />
      </body>
    </html>
  );
}
