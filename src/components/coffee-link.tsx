"use client";

import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";

function Blossom() {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const anchor = root.current!.closest("a")!;
    const desktop = matchMedia(
      "(min-width: 860px) and (orientation: landscape)",
    );
    const hero = document.querySelector(".showcase");
    let stop: (() => void) | undefined;
    let active = false;
    function sync() {
      const visible = !hero || hero.hasAttribute("data-tour");
      if (!desktop.matches || !visible) {
        active = false;
        stop?.();
        stop = undefined;
        return;
      }
      if (active) return;
      active = true;
      import("./moon-garden")
        .then(({ moonGarden }) => {
          if (active && !stop) stop = moonGarden(anchor);
        })
        .catch(() => {
          active = false;
        });
    }
    const observer = new MutationObserver(sync);
    if (hero)
      observer.observe(hero, {
        attributes: true,
        attributeFilter: ["data-tour"],
      });
    desktop.addEventListener("change", sync);
    sync();
    return () => {
      active = false;
      observer.disconnect();
      desktop.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/supporters", {
          signal: controller.signal,
        });
        const { supporters } = await response.json();
        setCount(
          Number.isSafeInteger(supporters) && supporters >= 0
            ? supporters
            : null,
        );
      } catch {
        if (!controller.signal.aborted) setCount(null);
      }
    }
    const link = root.current!.closest("a")!;
    let expires = 0;
    function inspect() {
      if (document.hidden || Date.now() < expires) return;
      expires = Date.now() + 3_600_000;
      refresh();
    }
    link.addEventListener("pointerenter", inspect);
    link.addEventListener("focus", inspect);
    return () => {
      controller.abort();
      link.removeEventListener("pointerenter", inspect);
      link.removeEventListener("focus", inspect);
    };
  }, []);

  return (
    <>
      <span ref={root} className="garden" aria-hidden="true">
        <canvas width="400" height="88" />
        <canvas width="320" height="154" />
      </span>
      <svg
        className="blossom"
        width="22"
        height="22"
        aria-hidden="true"
        viewBox="0 0 13 13"
        shapeRendering="crispEdges"
      >
        <path
          fill="#cc386c"
          d="M4 0h2v1H4zM7 0h2v1H7zM3 1h1v1H3zM6 1h1v1H6zM9 1h1v1H9zM3 2h1v1H3zM9 2h1v1H9zM1 3h3v1H1zM9 3h3v1H9zM0 4h1v1H0zM12 4h1v1H12zM0 5h1v1H0zM12 5h1v1H12zM1 6h1v1H1zM11 6h1v1H11zM2 7h1v1H2zM10 7h1v1H10zM2 8h1v1H2zM10 8h1v1H10zM1 9h1v1H1zM6 9h1v1H6zM11 9h1v1H11zM1 10h1v1H1zM5 10h1v1H5zM7 10h1v1H7zM11 10h1v1H11zM2 11h1v1H2zM4 11h1v1H4zM8 11h1v1H8zM10 11h1v1H10zM3 12h1v1H3zM9 12h1v1H9z"
        />
        <path
          fill="#ff8aae"
          d="M4 1h2v1H4zM7 1h2v1H7zM4 2h1v1H4zM4 3h1v1H4zM8 3h1v1H8zM1 4h2v1H1zM5 4h1v1H5zM7 4h1v1H7zM10 4h2v1H10zM1 5h1v1H1zM11 5h1v1H11zM2 6h2v1H2zM9 6h2v1H9zM3 7h1v1H3zM9 7h1v1H9zM3 8h1v1H3zM9 8h1v1H9zM2 9h1v1H2zM5 9h1v1H5zM7 9h1v1H7zM10 9h1v1H10zM2 10h1v1H2zM4 10h1v1H4zM8 10h1v1H8zM10 10h1v1H10zM3 11h1v1H3zM9 11h1v1H9z"
        />
        <path
          fill="#ffc1d8"
          d="M5 2h4v1H5zM5 3h3v1H5zM3 4h2v1H3zM6 4h1v1H6zM8 4h2v1H8zM2 5h3v1H2zM8 5h3v1H8zM4 7h1v1H4zM8 7h1v1H8zM4 8h1v1H4zM8 8h1v1H8zM3 9h2v1H3zM8 9h2v1H8zM3 10h1v1H3zM9 10h1v1H9z"
        />
        <path
          fill="#ea4a79"
          d="M5 5h3v1H5zM4 6h1v1H4zM6 6h1v1H6zM8 6h1v1H8zM5 7h1v1H5zM7 7h1v1H7zM5 8h1v1H5zM7 8h1v1H7z"
        />
        <path fill="#fff0cd" d="M5 6h1v1H5zM7 6h1v1H7zM6 8h1v1H6z" />
        <path fill="#ffbd45" d="M6 7h1v1H6z" />
      </svg>
      <span className="blossom-label">
        <span>Please </span>
        <span>Donate</span>
      </span>
      {count !== null && (
        <span className="blossom-count">
          <Heart size={12} fill="currentColor" aria-hidden="true" />
          {count.toLocaleString("en-US", { notation: "compact" })}
          <span className="sr-only">
            {" "}
            {count === 1 ? "supporter" : "supporters"}
          </span>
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
      title={retro ? "Buy me a coffee" : "Donate on Buy Me a Coffee"}
    >
      {retro && (
        <svg
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="currentColor"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path d="M4 0h2v2H4v2h2v2H4V4H2V2h2zm6 0h2v2h-2v2h2v2h-2V4H8V2h2z" />
          <path
            fillRule="evenodd"
            d="M1 8h15v1h2v5h-2v1h-4v2H3v-2H1zm12 2v3h3v-3zM0 18h15v2H0z"
          />
          <path fill="white" d="M3 10h2v4H3z" />
        </svg>
      )}
      {retro ? <span>Buy me a coffee</span> : <Blossom />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
