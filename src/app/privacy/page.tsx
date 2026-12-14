import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { repo } from "@/components/brand";
export const metadata = {
  title: "Privacy",
  description:
    "Learn what Modus reads, what stays on your device, and how update checks work.",
};

const policy = [
  [
    "chat",
    "Reading a chat",
    "On chatgpt.com and chat.openai.com, Modus reads the page and metadata from responses ChatGPT already loads. It uses these to show information such as the reported model, token counts and usage limits. Modus has no analytics service or server that receives your conversations.",
  ],
  [
    "storage",
    "On your device",
    "Settings and update status are stored locally in your browser. Modus can read earlier synced preferences when migrating settings. Save transcripts is off by default. If enabled, it keeps local copies of opened conversations. Turning it off stops new saves. Removing the extension clears its local storage. Files you exported remain wherever you saved them.",
  ],
  [
    "actions",
    "Chat actions and export",
    "Rename, archive and delete use ChatGPT’s own controls and affect your account. To export selected conversations, Modus may load them from ChatGPT in the background using your existing session. It prepares the files in your browser. If a live conversation is unavailable, you can choose a saved local copy when one exists.",
  ],
  [
    "updates",
    "Update checks",
    "Modus periodically requests the latest public release from the GitHub API. It sends no chat content or account credentials with that request. GitHub receives ordinary connection information such as your IP address. You decide whether to install an update.",
  ],
  [
    "site",
    "This website",
    "The interactive examples use fictional conversations. They do not connect to your account. The site serves its own fonts and graphics and includes no analytics scripts. The hosting provider processes requests to serve the site. External links take you to services with their own policies.",
  ],
];

export default function Privacy() {
  return (
    <div className="modus inner">
      <Header />
      <main>
        <h1>
          Your <em>privacy.</em>
        </h1>
        <div className="reading">
          <nav aria-label="Privacy topics">
            {policy.map(([id, title]) => (
              <a key={id} href={"#" + id}>
                {title}
              </a>
            ))}
          </nav>
          <article>
            {policy.map(([id, title, text]) => (
              <section key={id} id={id}>
                <h2>{title}</h2>
                <p>{text}</p>
              </section>
            ))}
            <p>
              Review the <a href={repo}>extension source</a> or{" "}
              <a href={repo + "/issues"}>ask a question on GitHub</a>. Avoid
              posting personal information in a public issue.
            </p>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
