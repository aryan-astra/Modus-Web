import { repo } from "@/components/brand";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export const metadata = {
  title: "Terms of use",
  description: "Using the Modus website and extension, managing chats and reusing the open-source code.",
};

const topics = [
  ["scope", "About Modus"],
  ["account", "Your account"],
  ["exports", "Files and copies"],
  ["releases", "Updates"],
  ["license", "Open source"],
  ["support", "Support"],
] as const;

export default function Terms() {
  return (
    <div className="modus inner">
      <Header />
      <main>
        <h1>Terms of <em>use.</em></h1>
        <div className="reading">
          <nav aria-label="Terms topics">
            {topics.map(([id, label]) => (
              <a href={"#" + id} key={id}>{label}</a>
            ))}
          </nav>
          <article>
            <small>Updated December 15, 2026 · Modus 4.0.0</small>
            <section id="scope">
              <h2>About Modus</h2>
              <p>
                Modus is an independent browser extension. This website
                demonstrates its features using example chats and account
                details. Trying the tour does not change your real chats,
                plan or settings. OpenAI does not operate Modus.
              </p>
            </section>
            <section id="account">
              <h2>Your account</h2>
              <p>
                Use Modus only with accounts and conversations you have
                permission to manage. Your use of ChatGPT remains subject to
                the terms that apply to your account, including any workspace
                rules. See <a href="https://openai.com/policies/terms-of-use/">OpenAI’s terms</a>.
              </p>
              <p>
                In the installed extension, renames, archives and deletions
                affect your ChatGPT account. Check the selected chats before
                confirming. Modus cannot restore a deleted chat.
              </p>
            </section>
            <section id="exports">
              <h2>Files and copies</h2>
              <p>
                Check your export before relying on it or deleting the source.
                Unavailable messages, attachments or branches may be missing.
                A saved copy can predate your latest edits. Share only content
                you have the right to share. The{" "}
                <a href="/privacy">privacy policy</a> explains where copies
                are stored and how to remove them.
              </p>
            </section>
            <section id="releases">
              <h2>Updates</h2>
              <p>
                Modus depends on ChatGPT’s interface and the information
                it returns. Changes can interrupt features or leave metrics
                unavailable. Check the release notes for your installed
                version. You control installation and removal through your
                browser. Follow the <a href="/docs#updates">update guide</a>.
              </p>
            </section>
            <section id="license">
              <h2>Open source</h2>
              <p>
                The extension is available under the{" "}
                <a href={repo + "/blob/main/LICENSE"}>MIT License</a>.
                Keep the copyright and permission notices with copies or
                substantial portions of the software. The license covers
                the software and its documentation. It grants no rights to
                another person’s conversations or to third-party trademarks.
              </p>
              <p>
                The software is provided as is. See the license for the full
                warranty disclaimer and limits of liability. Nothing here
                limits rights that cannot be waived under applicable law.
              </p>
            </section>
            <section id="support">
              <h2>Support</h2>
              <p>
                Report reproducible problems on{" "}
                <a href={repo + "/issues"}>GitHub Issues</a>. Use an example
                chat and remove private content, account details and tokens
                before posting publicly.
              </p>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
