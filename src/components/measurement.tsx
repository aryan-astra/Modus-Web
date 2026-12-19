"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { destination, type Metric } from "../lib/metrics";

// Keep only the visit clock and milestone flags in this tab. No ID leaves it.
export function Measurement() {
  const page = usePathname();
  useEffect(() => {
    if (location.hostname !== "meetmodus.pages.dev" || page.startsWith("/og") ||
        navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
    const key = "modus:visit";
    let visit: { time: number; flags: Metric[] } = { time: 0, flags: [] };
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (Array.isArray(saved?.flags) && Number.isFinite(saved.time)) visit = saved;
    } catch { /* Session storage may be blocked. */ }

    function record(...events: Metric[]) {
      if (document.hidden) return;
      const now = Date.now();
      if (now - visit.time >= 1_800_000) visit.flags = [];
      visit.time = now;
      const batch: Metric[] = [];
      function once(event: Metric) {
        if (visit.flags.includes(event)) return;
        visit.flags.push(event);
        batch.push(event);
      }
      once("visit");
      if (page === "/") once("tour");
      for (const event of events) {
        if (["github", "donate", "download", "edge", "firefox"].includes(event)) {
          batch.push(event);
          once(`first-${event}` as Metric);
          if (["download", "edge", "firefox"].includes(event)) once("install-intent");
        } else once(event);
      }
      try { sessionStorage.setItem(key, JSON.stringify(visit)); } catch { /* memory only */ }
      if (!batch.length) return;
      void fetch("/api/events", {
        method: "POST", body: batch.join(","), keepalive: true,
        credentials: "omit", referrerPolicy: "no-referrer",
      }).catch(() => {});
    }

    function click(event: MouseEvent) {
      if (!event.isTrusted || event.button > 1 || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      const action = link && destination(new URL(link.href));
      if (action) record(action);
    }
    const start = () => record();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && !document.hidden) record((target.id || "finish") as Metric);
      }
    }, { rootMargin: "-35% 0px -35%" });
    start();
    if (page === "/") {
      for (const section of document.querySelectorAll("#features,#exports,#architecture,#privacy,.signoff .last"))
        observer.observe(section);
    }
    document.addEventListener("visibilitychange", start);
    document.addEventListener("click", click, true);
    document.addEventListener("auxclick", click, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", start);
      document.removeEventListener("click", click, true);
      document.removeEventListener("auxclick", click, true);
    };
  }, [page]);
  return null;
}
