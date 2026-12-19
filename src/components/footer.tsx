import { Visits } from "./visits";
import { Brand, repo } from "./brand";

export function Footer() {
  return (
    <footer className="end">
      <Brand />
      <nav aria-label="Footer">
        <a href="/docs">Docs</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href={repo + "/issues"}>Report an issue</a>
      </nav>
      <small>
        Modus is independent of OpenAI. ChatGPT is a trademark of OpenAI. <Visits />
      </small>
    </footer>
  );
}
