import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Pages Functions serve the two route.ts handlers outside the static export.
  ...(process.env.npm_lifecycle_event === "build:pages" ? {
    output: "export" as const,
    pageExtensions: ["tsx"],
    images: { unoptimized: true },
  } : {}),
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
