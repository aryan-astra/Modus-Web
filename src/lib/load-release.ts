import { releaseDownloads } from "./release-downloads";
import { publicStores } from "./stores";

const repo = "https://api.github.com/repos/aryan-astra/Modus";
async function github(path: string, token?: string) {
  const response = await fetch(repo + path, {
    redirect: "error", headers: { ...(token && { Authorization: "Bearer " + token }), Accept: "application/vnd.github+json", "User-Agent": "Modus-Web" },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("GitHub status " + response.status);
  return response.json();
}

function unavailable(source: string, error: unknown) {
  console.warn("Release refresh", source, error instanceof Error ? error.message : "failed");
}

// Missing fields mean unavailable. A confirmed absence (such as a delisted
// extension) is explicitly null, so the last-known listing can be removed.
export async function loadRelease(token?: string) {
  const [release, repository, downloads, stores] = await Promise.all([
    github("/releases/latest", token).catch(e => unavailable("version", e)),
    github("", token).catch(e => unavailable("stars", e)),
    releaseDownloads(token).catch(e => unavailable("downloads", e)),
    publicStores(),
  ]);
  const version = release?.tag_name;
  const stars = repository?.stargazers_count;
  return {
    tag: !release?.draft && !release?.prerelease && typeof version === "string"
      && /^v?\d+(?:\.\d+){2,3}$/.test(version) ? version : undefined,
    stars: Number.isSafeInteger(stars) && stars >= 0 ? stars as number : undefined,
    downloads: typeof downloads === "number" ? downloads : undefined,
    ...stores,
  };
}
