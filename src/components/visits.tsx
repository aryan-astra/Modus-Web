"use client";
import { useEffect, useState, useRef } from "react";

export function Visits() {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState<{ visits: number; since: string }>();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch("/api/visits").then(response => response.json()).then(data => {
        if (Number.isSafeInteger(data?.visits) && data.visits >= 0) setCount(data);
      }).catch(() => {});
    }, { rootMargin: "400px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return <span ref={ref} title={count && "Tab visits since " + count.since + " UTC. Repeat visits count."}>
    {count && <> · {count.visits.toLocaleString("en-US")} site {count.visits === 1 ? "visit" : "visits"}</>}
  </span>;
}
