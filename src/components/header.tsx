"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import "./install-links.css";
import { Menu, X, Github, Star, ArrowUpRight } from "lucide-react";
import { reach, storeLinks, type Listings } from "../lib/stores";
import { watchTab } from "./bloom-mark";
import { Brand, repo, download } from "./brand";
import { CoffeeLink } from "./coffee-link";

const links = [
  ["Features", "/#features"],
  ["Architecture", "/#architecture"],
  ["Privacy", "/#privacy"],
  ["Docs", "/docs"],
];

// Both the directory and masthead show the same tag.
type Stats = Listings & { tag: string | null; stars: number | null; downloads: number | null };
const empty: Stats = {
  tag: null, stars: null, downloads: null, firefox: null, edge: null,
};
let stats = empty;
let nextCheck = 0;
let pending = false;
const subscribers = new Set<() => void>();
let timer: number;

// One refresh per page, including when the HTML view mounts another counter.
async function refresh() {
  if (pending || document.hidden || Date.now() < nextCheck) return;
  pending = true;
  try {
    const response = await fetch("/api/release", { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return;
    const latest: Partial<Stats> = await response.json();
    nextCheck = Date.now() + 60_000;
    stats = {
      tag: latest.tag ?? stats.tag,
      stars: latest.stars ?? stats.stars,
      downloads: latest.downloads ?? stats.downloads,
      firefox: latest.firefox === undefined ? stats.firefox : latest.firefox,
      edge: latest.edge === undefined ? stats.edge : latest.edge,
    };
    subscribers.forEach(notify => notify());
  } catch {
    // Keep the last confirmed values and leave release links usable offline.
  } finally {
    pending = false;
  }
}

function subscribe(notify: () => void) {
  subscribers.add(notify);
  if (subscribers.size === 1) {
    refresh();
    timer = window.setInterval(refresh, 300_000);
    document.addEventListener("visibilitychange", refresh);
  }
  return () => {
    subscribers.delete(notify);
    if (!subscribers.size) {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    }
  };
}

function useStats() {
  return useSyncExternalStore(subscribe, () => stats, () => empty);
}

export function Release() {
  return <ReleaseLink tag={useStats().tag} />;
}

function ReleaseLink({ tag }: Pick<Stats, "tag">) {
  return (
    <a
      className="release-tag"
      href={download}
      aria-label={("Latest Modus release " + (tag ?? "")).trim()}
    >
      {tag || "Releases"}
    </a>
  );
}

export function UserCount({ downloads: initial }: { downloads: number | null }) {
  const stats = useStats();
  const metric = reach(stats.downloads ?? initial, stats);
  if (!metric) return null;
  return (
    <span className="user-count" title={metric.explanation}>
      {metric.total.toLocaleString("en-US")} {metric.label}
      <span className="sr-only">. {metric.explanation}</span>
    </span>
  );
}

export function StoreBanner() {
  const { firefox, edge } = useStats();
  if (!firefox && !edge) return null;
  return (
    <aside className="store-banner" aria-label="Install Modus from your browser’s store">
      <strong>Get Modus</strong>
      {firefox && (
        <a href={storeLinks.firefox} aria-label="Get Modus on Firefox Add-ons">
          Firefox <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      {edge && (
        <a href={storeLinks.edge} aria-label="Get Modus on Microsoft Edge Add-ons">
          Microsoft Edge <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </aside>
  );
}

// Published listings stay reachable even if the usage report is offline.
function InstallLinks() {
  return (
    <div className="install-links" role="group" aria-label="Install Modus">
      {(["firefox", "edge"] as const).map((browser) => {
        const name = browser === "firefox" ? "Firefox" : "Microsoft Edge";
        const label = `Get Modus on ${name} Add-ons`;
        return (
          <a key={browser} href={storeLinks[browser]} title={label} aria-label={label}>
            <Image src={`/brands/${browser}.png`} width={23} height={23} alt="" unoptimized />
            <span>{name}</span>
          </a>
        );
      })}
    </div>
  );
}

export function Header({ downloads = null }: { downloads?: number | null }) {
  const [open, setOpen] = useState(false);
  const { tag, stars } = useStats();
  useEffect(watchTab, []);
  useEffect(() => {
    const scroll = () =>
      document.documentElement.toggleAttribute("data-down", scrollY > 40);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    scroll();
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("keydown", close);
    return () => {
      removeEventListener("scroll", scroll);
      removeEventListener("keydown", close);
    };
  }, []);
  return (
    <header className="mast" data-open={open}>
      <div className="identity">
        <Brand animate />
        <div className="release-info">
          <ReleaseLink tag={tag} />
          <UserCount downloads={downloads} />
        </div>
      </div>
      <nav id="pages" aria-label="Main">
        {links.map(([name, path]) => (
          <a href={path} key={name} onClick={() => setOpen(false)}>
            {name}
          </a>
        ))}
      </nav>
      <InstallLinks />
      <a
        href={repo}
        target="_blank"
        rel="noopener noreferrer"
        className="github"
        aria-label={stars === null ? "Modus on GitHub" : `Star Modus on GitHub, ${stars} stars`}
      >
        <Github size={18} fill="currentColor" />
        <span className="github-name">GitHub</span>
        {stars !== null && (
          <span className="repo-stars">
            <Star size={16} fill="currentColor" aria-hidden="true" />
            {stars.toLocaleString("en-US")}
            <span className="star-invite" aria-hidden="true">Star on GitHub</span>
          </span>
        )}
      </a>
      <CoffeeLink />
      <button
        className="menu"
        aria-controls="pages"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
