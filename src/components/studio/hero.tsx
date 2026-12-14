"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { download, Mark } from "../brand";
import { runStudio } from "./motion";

export function Hero() {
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
    const dispose = runStudio(root.current!, reduced);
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
        <div className="air" aria-hidden="true">
          <canvas className="current" />
        </div>
        <div className="substitute" aria-hidden="true">
          <Mark size={290} />
        </div>
        <canvas className="tile" aria-hidden="true" />
        <div className="turn" aria-hidden="true" />
        <div className="opening">
          <h1 id="title">
            ChatGPT,
            <br />
            <em>
              refined<span>.</span>
            </em>
          </h1>
          <p>
            Check which model answered, put your chats in order, and save the
            conversations worth keeping.
          </p>
          <div className="cta">
            <a className="pill" href={download}>
              <Download size={19} />
              Get Modus
            </a>
            <a className="guide" href="/docs">
              Install guide <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
        <a className="scrollcue" href="#features">
          <span>
            <ArrowDown size={17} />
          </span>{" "}
          Scroll to explore
        </a>
        <div className="portal" />
      </div>
    </section>
  );
}
