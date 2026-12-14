"use client";
import { useEffect, useEffectEvent, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Each full-screen stage stays in the normal document. Only update React
// at a chapter boundary so a click can override the current scene.
// Leaving through the top clears the pointer (-1) so the first click replays.
export function useSequence(count: number, onChange: (step: number) => void) {
  const rail = useRef<HTMLDivElement>(null);
  const enter = useEffectEvent(onChange);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const area = rail.current!;
    const media = gsap.matchMedia();
    media.add("screen and (prefers-reduced-motion: no-preference)", () => {
      const state = { p: 0 };
      let previous = -1;
      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: area,
          // Enter before the sticky position, including direct hash jumps.
          start: "top 28%",
          end: "bottom bottom",
          scrub: 0.84,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const step = Math.min(count - 1, Math.floor(state.p * count));
          area.style.setProperty("--journey", String(state.p));
          if (state.p === 0) {
            if (previous >= 0) enter(-1);
            previous = -1;
            return;
          }
          if (step !== previous) {
            previous = step;
            enter(step);
          }
        },
      });
    });
    return () => media.revert();
  }, [count]);
  return rail;
}
