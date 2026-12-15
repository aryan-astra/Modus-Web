// Studio's "Button + supporter count" returns an SVG with a one-year cache.
// Request one version per hour and only pass the numeric label to the client.
const badge = "https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20blossom&emoji=%F0%9F%8C%B8&slug=ryanlovescaffeine&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff";

export async function GET() {
  try {
    const hour = Math.floor(Date.now() / 3_600_000);
    const response = await fetch(`${badge}&v=${hour}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok && response.headers.get("content-type")?.startsWith("image/svg+xml")) {
      const svg = await response.text();
      const label = svg.match(/<text\b[^>]*>\s*(\d+(?:,\d{3})*)\s*<\/text>/);
      const supporters = Number(label?.[1].replaceAll(",", ""));
      if (Number.isSafeInteger(supporters)) {
        return Response.json({ supporters }, {
          headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
        });
      }
    }
  } catch {
    // The support link works independently of the count.
  }
  return Response.json({ supporters: null }, {
    headers: { "Cache-Control": "public, max-age=60" },
  });
}
