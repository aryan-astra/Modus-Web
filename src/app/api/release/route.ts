const endpoint =
  "https://api.github.com/repos/aryan-astra/Modus/releases/latest";

export async function GET() {
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 240 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("GitHub unavailable");
    const release = await response.json();
    const tag = release.tag_name;
    if (
      release.draft ||
      release.prerelease ||
      typeof tag !== "string" ||
      !/^v?\d+(?:\.\d+){2,3}$/.test(tag)
    ) {
      throw new Error("No stable version");
    }
    return Response.json(
      { tag },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=240" } },
    );
  } catch {
    return Response.json(
      { tag: null },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
