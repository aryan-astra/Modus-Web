import { Brand, repo } from "./brand";

export function Footer() {
  return (
    <footer className="end">
      <Brand />
      <nav aria-label="Footer">
        <a href="/docs">Docs</a>
        <a href="/privacy">Privacy</a>
        <a href={repo + "/issues"}>Report an issue</a>
        <a href="/OG">Original site</a>
      </nav>
      <small>
        Modus is independent of OpenAI. ChatGPT is a trademark of OpenAI.
      </small>
    </footer>
  );
}
