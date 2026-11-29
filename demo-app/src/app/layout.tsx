import type { Metadata } from "next";
import localFont from "next/font/local";
import { absoluteBaseUrl } from "@/lib/site";
import "./globals.css";

// Self-hosted Geist (SIL OFL; vendored from the `geist` npm package, license alongside).
// next/font/google is deliberately NOT used: it phones home to fonts.googleapis.com at
// build time and would leak builder/visitor IPs to a third party.
const geistSans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

// The public demo build gets real SEO metadata.
const demoMetadata: Metadata = {
  metadataBase: new URL(absoluteBaseUrl()),
  title: "Quarviq Studio - websites, apps & AI automation for local businesses",
  description: "Quarviq Studio builds fast, modern websites, booking flows and WhatsApp automation for local businesses across India. If we picked your business, a free sample site is already waiting for you.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Quarviq Studio - websites, apps & AI automation",
    description: "Fast, modern websites and WhatsApp automation for local businesses across India.",
    url: absoluteBaseUrl(),
    siteName: "Quarviq Studio",
    locale: "en_IN",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const metadata: Metadata = demoMetadata;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}