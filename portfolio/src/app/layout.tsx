import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import Script from "next/script";

import type { Metadata, Viewport } from "next";

import { CurtainNavigation } from "@/components/navigation/CurtainLink";
import { SEASON_BOOT_SCRIPT } from "@/lib/season/script";
import { SeasonProvider } from "@/providers/season";

import "@/app/globals.css";

const fraunces = localFont({
  src: "./fonts/fraunces.woff2",
  weight: "400 650",
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "serif"],
});

const sourceSans = localFont({
  src: [
    { path: "./fonts/source-sans-3.woff2", weight: "400 700", style: "normal" },
    {
      path: "./fonts/source-sans-3-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-copy",
  fallback: ["system-ui", "sans-serif"],
});

const SITE_URL = "https://www.donkeylee.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Yun-Chen Lee — Software Engineer",
    template: "%s · Yun-Chen Lee",
  },
  description:
    "Personal portfolio of Yun-Chen (Donkey) Lee — software engineer crafting calm, performant web experiences. A koi pond of projects, experiences, and ideas.",
  keywords: [
    "Yun-Chen Lee",
    "Donkey Lee",
    "Software Engineer",
    "Portfolio",
    "Next.js",
    "React",
    "TypeScript",
    "WebGL",
    "NTU CSIE",
  ],
  authors: [{ name: "Yun-Chen Lee", url: SITE_URL }],
  creator: "Yun-Chen Lee",
  icons: {
    icon: {
      url: "/pond/icon.png?v=portrait",
      sizes: "180x180",
      type: "image/png",
    },
    shortcut: "/pond/icon.png?v=portrait",
    apple: "/pond/icon.png?v=portrait",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "Yun-Chen Lee — Software Engineer",
    description:
      "A living koi pond portfolio. Projects, experience, and a quiet place to learn about my work.",
    siteName: "Donkey Lee Portfolio",
    images: [
      {
        url: "/pond/share.jpg",
        width: 1200,
        height: 630,
        alt: "Yun-Chen Lee",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/pond/share.jpg"],
    title: "Yun-Chen Lee — Software Engineer",
    description:
      "A living koi pond portfolio of projects, experience, and ideas.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3fbf6" },
    { media: "(prefers-color-scheme: dark)", color: "#143e35" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${sourceSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets the season palette before paint to avoid a palette flash on
            first load based on the visitor’s date or saved choice. */}
        <Script
          id="season-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: SEASON_BOOT_SCRIPT }}
        />
      </head>
      <body>
        <SeasonProvider>
          <CurtainNavigation>{children}</CurtainNavigation>
        </SeasonProvider>
        <Analytics />
      </body>
    </html>
  );
}
