"use client";
import { useEffect, useState } from "react";
import { Menu, X, Github } from "lucide-react";
import { watchTab } from "./bloom-mark";
import { Brand, repo, download } from "./brand";

const links = [
  ["Features", "/#features"],
  ["Architecture", "/#architecture"],
  ["Privacy", "/#privacy"],
  ["Docs", "/docs"],
];

// Both the directory and masthead show the same tag.
let pending: Promise<string | null> | undefined;
function readTag() {
  return (pending ??= fetch("/api/release")
    .then(async (response) => {
      if (!response.ok) return null;
      return (await response.json()).tag as string | null;
    })
    .finally(() => {
      pending = undefined;
    }));
}

export function Release() {
  const [tag, setTag] = useState("");
  useEffect(() => {
    let active = true;
    async function check() {
      if (document.hidden) return;
      try {
        const latest = await readTag();
        if (active && latest) setTag(latest);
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
  return (
    <a
      className="release-tag"
      href={download}
      aria-label={"Latest Modus release " + tag}
    >
      {tag || "Releases"}
    </a>
  );
}

export function UserCount({ downloads }: { downloads: number | null }) {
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
          <Release />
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
      >
        <Github size={18} fill="currentColor" />
        GitHub
      </a>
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
