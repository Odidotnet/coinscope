// ============================================================
// CoinScope — Root Layout
// ============================================================

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CoinScope — Crypto Market Intelligence",
    template: "%s | CoinScope",
  },
  description:
    "Real-time cryptocurrency market data, prices, charts, and portfolio tracking. Your all-in-one crypto intelligence platform.",
  keywords: [
    "cryptocurrency",
    "crypto",
    "bitcoin",
    "market data",
    "portfolio",
    "prices",
    "charts",
    "DeFi",
  ],
  authors: [{ name: "CoinScope" }],
  creator: "CoinScope",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: "CoinScope — Crypto Market Intelligence",
    description: "Real-time cryptocurrency market data, prices, charts, and portfolio tracking.",
    siteName: "CoinScope",
  },
  twitter: {
    card: "summary_large_image",
    title: "CoinScope — Crypto Market Intelligence",
    description: "Real-time cryptocurrency market data, prices, charts, and portfolio tracking.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)",  color: "#0d1117" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
