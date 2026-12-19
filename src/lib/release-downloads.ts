type Release = {
  draft: boolean;
  assets: { id: number; name: string; download_count: number }[];
};

export async function releaseDownloads(token?: string) {
  const seen = new Set<number>();
  const signal = AbortSignal.timeout(8000);
  let total = 0;
  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.github.com/repos/aryan-astra/Modus/releases?per_page=100&page=${page}`,
      { redirect: "error", headers: { ...(token && { Authorization: "Bearer " + token }), "User-Agent": "Modus-Web" }, next: { revalidate: 86400 }, signal },
    );
    if (!response.ok) throw new Error(`GitHub releases: ${response.status}`);
    const releases: Release[] = await response.json();
    if (!Array.isArray(releases)) throw new Error("Invalid release list");
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        if (!/\.zip$/i.test(asset.name) || seen.has(asset.id)) continue;
        if (!Number.isSafeInteger(asset.download_count) || asset.download_count < 0)
          throw new Error("Invalid GitHub download count");
        seen.add(asset.id);
        total += asset.download_count;
      }
    }
    if (!response.headers.get("link")?.includes('rel="next"')) {
      if (!seen.size) throw new Error("No release archives");
      return total;
    }
  }
}
