"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play, Download } from "lucide-react";
import { download, Mark } from "../brand";
import { runStudio } from "./motion";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState<boolean>();
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(pref.matches);
    sync();
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (paused === undefined) return;
    document.documentElement.toggleAttribute("data-quiet", paused);
    const dispose = runStudio(root.current!, paused);
    return () => {
      dispose();
      document.documentElement.removeAttribute("data-quiet");
    };
  }, [paused]);
  return (
    <section
      className="reel"
      data-still={paused ?? false}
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
            See which model replied, organize your chats, and export your work.
            All in one open-source extension.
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
        <button
          className="motion-toggle"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Enable motion" : "Pause motion"}
          title={paused ? "Enable motion" : "Pause motion"}
        >
          {paused ? (
            <Play size={15} fill="currentColor" />
          ) : (
            <Pause size={15} fill="currentColor" />
          )}
        </button>
        <div className="portal" />
      </div>
    </section>
  );
}
