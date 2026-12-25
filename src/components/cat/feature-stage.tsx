"use client";

import { useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Workspace } from "../workspace";
import "./stage.css";

export function FeatureStage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current!;
    let disposed = false;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.at(-1)?.isIntersecting) return;
      observer.disconnect();
      void import("./stage").then(({ mountStage }) => {
        if (disposed) return;
        stop = mountStage(section);
        section.dataset.ready = "";
      }).catch(() => {
        // The workspace still works without the optional canvas bundle.
        delete section.dataset.ready;
      });
    }, { rootMargin: "300px" });
    observer.observe(section);
    return () => {
      disposed = true;
      observer.disconnect();
      stop?.();
      delete section.dataset.ready;
    };
  }, []);

  return (
    <section className="playground" id="features" ref={root} aria-labelledby="workspace-heading">
      <Workspace tools={
        <div className="companion-tools" role="group" aria-label="Cursor companions">
          {(["cat", "duck"] as const).map(pet => (
            <button
              type="button"
              key={pet}
              data-pet={pet}
              aria-label={pet === "cat" ? "Black cat" : "Duck"}
              title={pet === "cat" ? "Black cat" : "Duck"}
              aria-pressed={pet === "cat"}
            >
              <canvas aria-hidden="true" width="88" height="80" />
            </button>
          ))}
          <button type="button" className="pet-sound" aria-label="Companion sounds" aria-pressed="false" title="Companion sounds">
            <VolumeX size={17} aria-hidden="true" />
            <Volume2 size={17} aria-hidden="true" />
          </button>
          <span className="companion-dock" aria-hidden="true" />
        </div>
      } />
      <button className="yarn" type="button" aria-label="Toss the yarn" title="Drag or toss the yarn">
        <svg viewBox="0 0 100 30" aria-hidden="true">
          <path d="M99 9C74 31 32 20 39 9S65 9 54 18C39 30 18 6 2 19" />
        </svg>
      </button>
      <canvas className="companion" width="88" height="80" aria-hidden="true" />
    </section>
  );
}
