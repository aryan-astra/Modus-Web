"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X, Github } from "lucide-react";
import { Brand, repo, download } from "./brand";

const links = [
  ["Features", "/#features"],
  ["Architecture", "/#architecture"],
  ["Privacy", "/#privacy"],
  ["Docs", "/docs"],
];

export function Release() {
  const [tag, setTag] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/release", {
          signal: controller.signal,
        });
        if (response.ok) setTag((await response.json()).tag);
      } catch {
        // Leave the release link available when offline.
      }
    }
    check();
    const timer = window.setInterval(check, 300000);
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.abort();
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

export function Header() {
  const [open, setOpen] = useState(false);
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
        <Brand />
        <Release />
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
        <ArrowUpRight size={16} />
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
