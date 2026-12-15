"use client";
import { useEffect, useState } from "react";
import { Menu, X, Github, Star } from "lucide-react";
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
type Stats = { tag: string | null; stars: number | null; downloads: number | null };
let pending: Promise<Stats | null> | undefined;
function readStats() {
  return (pending ??= fetch("/api/release")
    .then(async (response) => {
      if (!response.ok) return null;
      return (await response.json()) as Stats;
    })
    .finally(() => {
      pending = undefined;
    }));
}

function useStats() {
  const [stats, setStats] = useState<Stats>({ tag: null, stars: null, downloads: null });
  useEffect(() => {
    let active = true;
    async function check() {
      if (document.hidden) return;
      try {
        const latest = await readStats();
        if (active && latest) setStats(previous => ({
          tag: latest.tag ?? previous.tag,
          stars: latest.stars ?? previous.stars,
          downloads: latest.downloads ?? previous.downloads,
        }));
      } catch {
        // Leave the release link available when offline.
      }
    }
    check();
    const timer = window.setInterval(check, 300000);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return stats;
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
  const downloads = useStats().downloads ?? initial;
  if (downloads === null) return null;
  const explanation = "GitHub ZIP downloads across releases, including repeat downloads. Unique users are unknown.";
  return (
    <span className="user-count" title={explanation}>
      {downloads.toLocaleString("en-US")} {downloads === 1 ? "user" : "users"}
      <span className="sr-only">. {explanation}</span>
    </span>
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
