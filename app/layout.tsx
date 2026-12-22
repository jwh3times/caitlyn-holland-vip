import type { Metadata, Viewport } from "next";
import { Jost, Playball, Poppins } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";
import { Theme } from "@/components/theme-provider";
import { profile } from "@/lib/profile";
import { personJsonLd } from "@/lib/structured-data";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const playball = Playball({ subsets: ["latin"], weight: "400", variable: "--font-playball" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-poppins" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: {
    default: profile.name,
    template: `%s | ${profile.name}`,
  },
  description: profile.description,
  keywords: [
    profile.name,
    "Software Engineering Manager",
    "SAS",
    "Engineering Enablement",
    "Engineering Leadership",
    "Test Automation",
    "Quality Engineering",
    "CI/CD",
  ],
  authors: [{ name: profile.name, url: profile.siteUrl }],
  creator: profile.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: profile.siteUrl,
    siteName: profile.name,
    title: profile.name,
    description: profile.description,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: profile.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: profile.name,
    description: profile.description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  icons: {
    // The ICO holds 16px and 32px images. It is declared 32x32, not "any", so browsers that
    // support SVG favicons still choose /icon.svg.
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7fd" },
    { media: "(prefers-color-scheme: dark)", color: "#150e1f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      id="top"
      tabIndex={-1}
      lang="en"
      className={cn(jost.variable, playball.variable, poppins.variable)}
      suppressHydrationWarning
    >
      <body className="antialiased">
        {/* Skip to main content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-accent focus:text-on-accent focus:rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
        >
          Skip to main content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
        <Theme>{children}</Theme>
      </body>
    </html>
  );
}
