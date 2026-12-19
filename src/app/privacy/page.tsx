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
    "What Modus reads",
    "On chatgpt.com and chat.openai.com, Modus reads the page and observes responses the site loads. These can include chat titles, messages, timestamps, model and usage fields, plan details, attachment limits and the status of memory and custom instructions. Activity shows what ChatGPT reports. Processing happens in your browser. Modus has no analytics service or server for your conversations.",
  ],
  [
    "storage",
    "Local copies and retention",
    "Modus stores settings in your browser profile. It can read older synced preferences to fill in missing settings. Save transcripts is off by default. When enabled, Modus can save a copy of an opened chat, including its ID, title, messages and capture time. Anyone with access to this browser profile may be able to access those copies.",
    "Turning the switch off stops new saves. It does not erase old ones. Modus only offers copies less than 90 days old as export backups. This is a limit on reuse, not an automatic deletion schedule.",
  ],
  [
    "actions",
    "Chat actions and exports",
    "Renaming, archiving and deleting use ChatGPT’s controls and change your account. An export reads the current page or loads selected conversations from ChatGPT with your existing session. You may see a temporary background tab. You can allow a saved transcript as a fallback when a live chat is unavailable.",
    "Modus prepares exports locally. Your clipboard, download location and print destination may sync or send data elsewhere according to your device settings. Check the destination before saving sensitive conversations.",
  ],
  [
    "removal",
    "Removing data",
    "Deleting a chat on ChatGPT does not erase exported files or local snapshots. Removing Modus clears its extension storage. Earlier versions could store chat logs in the site’s local storage. Clearing ChatGPT site data removes those legacy logs and may sign you out. Delete downloaded files and copies in other locations separately.",
  ],
  [
    "updates",
    "Release checks",
    "Firefox Add-ons and Microsoft Edge Add-ons installations use the browser’s update service. Those builds do not contact GitHub to check for updates.",
    "The unpacked GitHub edition stores release status locally and uses browser alarms to check GitHub for stable releases, normally every six hours. It requests public release metadata without credentials, chat content or an account identifier. GitHub receives connection information such as your IP address. You choose whether to download and install an update.",
  ],
  [
    "site",
    "This website",
    "The tour uses fictional conversations and example metrics. It does not read your ChatGPT account. Cloudflare Web Analytics measures page views, referring sites, devices and loading performance. The website also counts visits, tour sections reached and clicks to GitHub, releases, stores and Buy Me a Coffee. Cloudflare Pages serves the website. Netlify handles redirects from the old address.",
    "Our counters keep a timestamp and milestone flags in session storage for this tab. A visit restarts after 30 minutes without a recorded interaction. Only fixed event names are sent to our counter, which stores daily totals without visitor IDs, IP addresses or chat data. We display total visits publicly. These counters respect Do Not Track and Global Privacy Control. Clicks do not confirm an installation or payment.",
    "The site’s servers check public listings and aggregate counts from GitHub, Firefox Add-ons, Microsoft Edge Add-ons and Buy Me a Coffee. Estimated reach adds GitHub ZIP downloads, Firefox average daily users and Edge active installs when available. Repeat downloads and people using multiple browsers can count more than once. We do not track individual installations. External sites have their own privacy policies.",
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
            <small>Updated December 17, 2026 · Modus 4.0.0</small>
            {policy.map(([id, title, ...paragraphs]) => (
              <section key={id} id={id}>
                <h2>{title}</h2>
                {paragraphs.map((text) => <p key={text}>{text}</p>)}
              </section>
            ))}
            <p>
              See the privacy notices for{" "}
              <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a>,{" "}
              <a href="https://www.netlify.com/privacy/">Netlify</a>,{" "}
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> and{" "}
              <a href="https://openai.com/policies/privacy-policy/">OpenAI</a>.
            </p>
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
