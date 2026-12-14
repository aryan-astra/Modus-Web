"use client";
import { useEffect, useRef } from "react";

export function CodeWater() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    let removed = false,
      dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./water")
          .then(({ water }) => {
            if (!removed) dispose = water(canvas);
          })
          .catch(() => {
            /* The closing links and their background remain available. */
          });
      },
      { rootMargin: "450px" },
    );
    observer.observe(canvas);
    return () => {
      removed = true;
      observer.disconnect();
      dispose?.();
    };
  }, []);
  return <canvas ref={surface} className="code-water" aria-hidden="true" />;
}
