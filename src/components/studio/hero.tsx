"use client";
import { useEffect, useRef, useState } from "react";
import { Directory } from "./directory";
import { Mark } from "../brand";
import { onTour } from "./on-tour";

export function Hero({ downloads }: { downloads: number | null }) {
  const root = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState<boolean>();
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(pref.matches);
    sync();
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (reduced === undefined) return;
    document.documentElement.toggleAttribute("data-quiet", reduced);
    const dispose = onTour(({ runStudio }) => runStudio(root.current!, reduced));
    return () => {
      dispose();
      document.documentElement.removeAttribute("data-quiet");
    };
  }, [reduced]);
  return (
    <section
      className="reel"
      data-still={reduced ?? false}
      ref={root}
      aria-labelledby="title"
    >
      <div className="view">
        <div className="substitute" aria-hidden="true">
          <Mark size={290} />
        </div>
        <canvas className="tile" aria-hidden="true" />
        <Directory downloads={downloads} />
        <div className="portal" />
      </div>
    </section>
  );
}
