"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import "@fontsource/cookie/latin-400.css";

function Blossom() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/supporters", { signal: controller.signal });
        const { supporters } = await response.json();
        setCount(Number.isSafeInteger(supporters) && supporters >= 0 ? supporters : null);
      } catch {
        if (!controller.signal.aborted) setCount(null);
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 3_600_000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return (
    <>
      <span className="blossom" aria-hidden="true">🌸</span>
      <span className="blossom-label">Buy me a blossom</span>
      {count !== null && (
        <span className="blossom-count">
          <Heart size={12} fill="currentColor" aria-hidden="true" />
          {count.toLocaleString("en-US", { notation: "compact" })}
          <span className="sr-only"> {count === 1 ? "supporter" : "supporters"}</span>
        </span>
      )}
    </>
  );
}

export function CoffeeLink({ retro = false }: { retro?: boolean }) {
  return (
    <a
      href="https://buymeacoffee.com/ryanlovescaffeine"
      className="coffee-link"
      target="_blank"
      rel="noopener noreferrer"
      title={retro ? "Buy me a coffee" : "Buy me a blossom"}
    >
      {retro && (
        <svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor"
          shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h2v2H4v2h2v2H4V4H2V2h2zm6 0h2v2h-2v2h2v2h-2V4H8V2h2z" />
          <path fillRule="evenodd" d="M1 8h15v1h2v5h-2v1h-4v2H3v-2H1zm12 2v3h3v-3zM0 18h15v2H0z" />
          <path fill="white" d="M3 10h2v4H3z" />
        </svg>
      )}
      {retro ? <span>Buy me a coffee</span> : <Blossom />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
