import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/latin-italic.css";
import "./globals.css";
import "./modus.css";

export const metadata: Metadata = {
  title: { default: "Modus for ChatGPT", template: "%s · Modus" },
  description:
    "Inspect replies, organize conversations and export your work with Modus, an open-source browser extension for ChatGPT.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
