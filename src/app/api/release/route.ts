import { releaseDownloads } from "../../../lib/release-downloads";
import { publicStores } from "../../../lib/stores";

const repo = "https://api.github.com/repos/aryan-astra/Modus";

async function github(path: string) {
  const response = await fetch(repo + path, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "Modus-Web" },
    next: { revalidate: 240 },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("GitHub unavailable");
  return response.json();
}

export async function GET() {
  const [release, repository, downloads, stores] = await Promise.all([
    github("/releases/latest").catch(() => null),
    github("").catch(() => null),
    releaseDownloads().catch(() => null),
    publicStores(),
  ]);
  const version = release?.tag_name;
  const tag =
    !release?.draft &&
    !release?.prerelease &&
    typeof version === "string" &&
    /^v?\d+(?:\.\d+){2,3}$/.test(version)
      ? version
      : null;
  const count = repository?.stargazers_count;
  const stars = Number.isSafeInteger(count) && count >= 0 ? count : null;
  return Response.json(
    { tag, stars, downloads, ...stores },
    {
      status: tag || stars !== null || downloads !== null || stores.edge || stores.firefox ? 200 : 503,
      headers: {
        "Cache-Control": tag && stars !== null
          ? "public, max-age=60, s-maxage=240"
          : "no-store",
      },
    },
  );
}
