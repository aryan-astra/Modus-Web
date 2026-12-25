"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import type { mountStage } from "./stage";
import "./stage.css";

const chapters = [
  ["Activity", "See which model answered, how much context you’ve used and when your limits reset, whenever ChatGPT reports them."],
  ["Sidebar", "Fold chats by date, rename one from its title and keep your shortcuts in a single row."],
  ["History", "Select several chats to archive, delete or export together. You can also save transcripts in your browser."],
];

export function FeatureStage() {
  const [chapter, setChapter] = useState(0);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = root.current!;
    let stage: ReturnType<typeof mountStage>;
    let disposed = false, shown = false, loading = false;
    // On phones the copy reaches the viewport well before the cat. Load
    // at the edge, then wait until the opening in the floor is in view.
    const observer = new IntersectionObserver(([entry]) => {
      const fraction = entry.intersectionRatio;
      const visible = fraction > .001 && (shown || fraction >= .72 ||
        entry.intersectionRect.height >= window.innerHeight * .78);
      if (visible !== shown) {
        shown = visible;
        stage?.sync();
      }
      if (entry.isIntersecting && !stage && !loading) {
        loading = true;
        import("./stage").then(({ mountStage }) => {
          if (disposed) return;
          stage = mountStage(section, () => shown);
          if (stage) section.dataset.ready = "";
        }).catch(() => { loading = false; });
      }
    }, { threshold: [0, .01, .25, .5, .6, .72, 1] });
    observer.observe(section.querySelector("canvas")!);
    return () => {
      disposed = true;
      observer.disconnect();
      stage?.dispose();
      delete section.dataset.ready;
    };
  }, []);

  return (
    <section className="playground" id="features" ref={root} aria-labelledby="features-title">
      <div className="playground-inner">
        <div className="cat-story">
          <h2 id="features-title">Your chats,<br /><em>untangled.</em></h2>
          <div role="group" aria-label="Modus features" className="cat-topics">
            {chapters.map(([title], i) => (
              <button type="button" key={title} aria-pressed={i === chapter}
                onClick={() => setChapter(i)}>{title}</button>
            ))}
          </div>
          <p aria-live="polite" aria-atomic="true"><span key={chapter}>{chapters[chapter][1]}</span></p>
        </div>
        <div className="cat-theatre">
          <div className="cat-scene">
            <div className="cat-sky" aria-hidden="true" />
            <canvas width="480" height="330" aria-label="A black kitten follows your pointer. Tap the kitten to pet it." role="img" />
            <button className="yarn" type="button" aria-label="Throw the ball of yarn" title="Drag or toss the yarn">
              <svg viewBox="0 0 100 30" aria-hidden="true">
                <path d="M99 9C74 31 32 20 39 9S65 9 54 18C39 30 18 6 2 19" />
              </svg>
            </button>
          </div>
          <div className="cat-controls">
            <button className="cat-toss" type="button">
              <svg viewBox="0 0 32 24" aria-hidden="true">
                <path d="M1 21C7 0 16 2 17 20Q22 4 26 20" strokeDasharray="2 4" />
                <circle cx="27" cy="18" r="4" />
              </svg>
              Toss the yarn
            </button>
            <button className="cat-sound" type="button" aria-pressed="false" aria-label="Cat sounds" title="Cat sounds">
              <VolumeX size={18} aria-hidden="true" /><Volume2 size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
