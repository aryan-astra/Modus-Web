import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { download, repo } from "@/components/brand";
import { Settings } from "@/components/settings";
import { ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Guide",
  description:
    "Install Modus, read Chat Activity and export ChatGPT conversations.",
};

export default function Guide() {
  return (
    <div className="modus inner">
      <Header />
      <main>
        <h1>
          Using <em>Modus.</em>
        </h1>
        <div className="reading">
          <nav aria-label="Guide sections">
            <a href="#install">Installation</a>
            <a href="#settings">Settings</a>
            <a href="#activity">Chat activity</a>
            <a href="#chats">Manage chats</a>
            <a href="#export">Export</a>
            <a href="#updates">Updates</a>
            <a href="#help">Troubleshooting</a>
          </nav>
          <article>
            <section id="install">
              <h2>Installation</h2>
              <p>
                This guide previews Modus 4. The latest public release may have
                a different menu or fewer export options.
              </p>
              <ol>
                <li>
                  Open the <a href={download}>latest GitHub release</a>. Under
                  Assets, download the Modus ZIP. Extract it to a folder you can
                  keep.
                </li>
                <li>
                  In Chrome, open <code>chrome://extensions</code>. In Edge, use{" "}
                  <code>edge://extensions</code>. Turn on{" "}
                  <strong>Developer mode</strong>.
                </li>
                <li>
                  Choose <strong>Load unpacked</strong> and select the extracted
                  folder containing <code>manifest.json</code>.
                </li>
                <li>
                  Refresh <a href="https://chatgpt.com/">ChatGPT</a>. Pin Modus
                  in your browser toolbar for quick access.
                </li>
              </ol>
            </section>
            <section id="settings">
              <h2>Settings</h2>
              <p>
                Try the switches below. They reset when you leave this page. To
                change your own settings, open Modus from the toolbar.
              </p>
              <Settings />
            </section>
            <section id="activity">
              <h2>Chat activity</h2>
              <p>
                Open Activity near the top of the chat. Check which model
                replied, the current context usage and any reported limits or
                reset times. Data varies between accounts and conversations.
              </p>
              <p>
                The context warning needs both a token count and a window size.
                If either is missing, Modus leaves the percentage unreported.
              </p>
            </section>
            <section id="chats">
              <h2>Manage chats</h2>
              <p>
                Use the pencil by the title to rename a chat. Press Enter or
                click away to save. Press Escape to cancel.
              </p>
              <p>
                With Chat selection on, hover over a conversation or focus its
                checkbox with the keyboard. Select chats from Pinned, Projects
                or Recents and choose an action. Review the selection carefully
                before confirming a deletion.
              </p>
            </section>
            <section id="export">
              <h2>Export</h2>
              <p>
                Choose <strong>Activity → Export chat</strong> for the
                conversation you’re reading. For a collection, select chats in
                the sidebar and choose <strong>Export</strong>. Modus can load
                the selected chats in the background. Keep ChatGPT open until it
                finishes.
              </p>
              <p>
                For PDF, choose Digest for a compact transcript, Folio for
                reading or Blueprint for numbered turns. Use the first page to
                check the layout. Select one combined file or separate files for
                multiple chats, then save as PDF in the print dialog.
              </p>
              <p>
                Markdown preserves headings and code. Plain text works in a
                basic editor. JSON keeps message roles. A context package
                prepares one conversation to copy into another tool. Review it
                before sharing.
              </p>
              <Link href="/#exports" className="guide">
                Compare PDF layouts <ArrowUpRight size={17} />
              </Link>
            </section>
            <section id="updates">
              <h2>Updates</h2>
              <p>
                The toolbar badge shows <strong>NEW</strong> when Modus finds a
                newer stable GitHub release. Select View release, download and
                extract the ZIP into your extension folder, then reload Modus on
                the extensions page and refresh ChatGPT. Installation is manual.
              </p>
            </section>
            <section id="help">
              <h2>Troubleshooting</h2>
              <details>
                <summary>Why is a value missing?</summary>
                <p>
                  Check that Activity is enabled and open a new reply. If
                  ChatGPT omits a field, Modus cannot display it.
                </p>
              </details>
              <details>
                <summary>Why did an export stop?</summary>
                <p>
                  Refresh ChatGPT, reselect the chats and try again. If a saved
                  transcript is available, check its date before using it as a
                  backup.
                </p>
              </details>
              <details>
                <summary>Where can I report a problem?</summary>
                <p>
                  Use <a href={repo + "/issues"}>GitHub Issues</a>. Include your
                  browser and Modus versions. Remove personal messages and
                  account details first.
                </p>
              </details>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
