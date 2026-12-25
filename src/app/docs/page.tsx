import Link from "next/link";
import { Header } from "@/components/header";
import { storeLinks } from "@/lib/stores";
import { Footer } from "@/components/footer";
import { download, repo } from "@/components/brand";
import { Settings } from "@/components/settings";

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
                Install Modus from <a href={storeLinks.firefox}>Firefox Add-ons</a> or{" "}
                <a href={storeLinks.edge}>Microsoft Edge Add-ons</a>.
              </p>
              <p>
                This guide covers <strong>Modus 4.0.0</strong>. Check the version
                beside the Modus name in your toolbar popup. Earlier releases
                have different menus and export options.
              </p>
              <p>For a manual installation on Chrome or Edge, follow these steps.</p>
              <ol>
                <li>
                  Open the <a href={download}>latest GitHub release</a>. Under
                  Assets, download the Modus ZIP. Extract it to a folder you can
                  keep.
                </li>
                <li>
                  On desktop Chrome, open <code>chrome://extensions</code>. In Edge, use{" "}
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
              <p>
                Long-chat rendering defers work on replies outside the visible
                area. Sidebar shortcuts tighten spacing. Group by date uses
                dates ChatGPT provides, so some chats may remain ungrouped.
              </p>
              <p>
                Context warning and Save transcripts start off. You can export
                without saving transcripts. Read about{" "}
                <Link prefetch={false} href="/privacy#storage">local copies and retention</Link>{" "}
                before enabling them on a shared device.
              </p>
            </section>
            <section id="activity">
              <h2>Chat activity</h2>
              <p>
                Open Activity near the top of the chat. Check which model
                replied, the current context usage and any reported limits or
                reset times. Data varies between accounts and conversations.
              </p>
              <p>
                The context ring compares reported input tokens with the context
                window. Turn on Context warning to get an alert at 90%. Without
                both values, Modus won’t estimate the percentage. Open Details
                to see any reported plan, model defaults and attachment limits.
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
              <p>
                All shown selects the chats currently listed. Archive removes
                them from the sidebar. Delete asks ChatGPT to delete them from
                your account. Neither removes files you exported.
              </p>
            </section>
            <section id="export">
              <h2>Export</h2>
              <p>
                Choose <strong>Activity → Export chat</strong> for the
                conversation you’re reading. For a collection, select chats in
                the sidebar and choose <strong>Export</strong>. Modus can load
                the selected chats in the background, sometimes in a temporary
                tab. Leave it alone and keep the original tab open. Modus uses
                the sidebar order, even if you tick the boxes in reverse.
              </p>
              <p>
                For PDF, choose Digest for a compact transcript, Folio for
                reading or Blueprint for numbered turns. The preview shows the
                first page while the rest loads. Select Black and white to
                remove color. For multiple chats, choose One PDF or Separate
                PDFs. In the print dialog, choose Save as PDF. With separate
                files, repeat for each chat.
              </p>
              <p>
                Markdown preserves headings and code. Plain text works in a
                basic editor. JSON keeps message roles. A context package
                prepares one conversation to copy into another tool. Review it
                before sharing.
              </p>
              <Link prefetch={false} href="/#exports" className="guide">
                Compare PDF layouts
              </Link>
            </section>
            <section id="updates">
              <h2>Updates</h2>
              <p>
                For store installations, Firefox or Edge handles automatic updates
                after the store approves each release. Check your browser’s
                extension settings if automatic updates are disabled.
              </p>
              <p>
                The unpacked edition checks GitHub automatically, normally every six hours.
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
                  Check Response model and Context usage, then open a new reply. If
                  ChatGPT omits a field, Modus cannot display it.
                </p>
              </details>
              <details>
                <summary>Why did an export stop?</summary>
                <p>
                  Wait for the reply to finish. Check your session, refresh
                  ChatGPT and reselect the chats. If a chat is unavailable,
                  you may see Allow saved copies for unavailable chats. A
                  saved transcript can be incomplete or out of date. Check the
                  first and last messages before relying on it.
                </p>
              </details>
              <details>
                <summary>How do I remove Modus?</summary>
                <p>
                  On the extensions page, choose Remove on the Modus card and
                  refresh ChatGPT. Remove any downloaded files separately.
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
