import { Measurement } from "@/components/measurement";
import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-italic.css";
import "./globals.css";
import "./modus.css";

const siteUrl =
  process.env.SITE_URL ||
  (process.env.CF_PAGES && "https://meetmodus.pages.dev") ||
  (process.env.NETLIFY && process.env.URL) ||
  "http://localhost:3000";

const cover = {
  url: "/modus-social.png",
  width: 1280,
  height: 640,
  alt: "A retro computer displaying the Modus logo beside a pixelated Modus wordmark and blue cursor.",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Modus for ChatGPT", template: "%s · Modus" },
  description:
    "Inspect replies, organize conversations and export your work with Modus, an open-source browser extension for ChatGPT.",
  openGraph: { type: "website", siteName: "Modus", images: [cover] },
  twitter: { card: "summary_large_image", images: [cover] },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}<Measurement /></body>
    </html>
  );
}
