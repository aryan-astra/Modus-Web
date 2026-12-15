import { Coffee } from "lucide-react";

export function CoffeeLink({ retro = false }: { retro?: boolean }) {
  return (
    <a
      href="https://buymeacoffee.com/ryanlovescaffeine"
      className="coffee-link"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buy me a coffee (opens in a new tab)"
      title="Buy me a coffee"
    >
      {retro ? (
        <svg width="18" height="20" viewBox="0 0 18 20" fill="currentColor"
          shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 0h2v2H4v2h2v2H4V4H2V2h2zm6 0h2v2h-2v2h2v2h-2V4H8V2h2z" />
          <path fillRule="evenodd" d="M1 8h15v1h2v5h-2v1h-4v2H3v-2H1zm12 2v3h3v-3zM0 18h15v2H0z" />
          <path fill="white" d="M3 10h2v4H3z" />
        </svg>
      ) : (
        <Coffee size={18} aria-hidden="true" />
      )}
      <span>Buy me a coffee</span>
    </a>
  );
}
