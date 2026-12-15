const edgeId = "kolngiccaklfflimeafljbboclhkookf";
const slug = "modus-for-chatgpt";

export const storeLinks = {
  firefox: "https://addons.mozilla.org/firefox/addon/" + slug + "/",
  edge: "https://microsoftedge.microsoft.com/addons/detail/" + edgeId,
};

// A public listing can be installable before its first usage report.
export type Listing = { users: number | null } | null;
export type Listings = Record<keyof typeof storeLinks, Listing>;

function count(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value : null;
}

type Metadata = Record<string, unknown>;
export function firefoxListing(data: Metadata): Listing {
  if (data.guid !== "modus@aryan-astra.github.io" || data.slug !== slug ||
      data.status !== "public" || data.is_disabled || !data.current_version) return null;
  return { users: count(data.average_daily_users) };
}

export function edgeListing(data: Metadata): Listing {
  if (data.crxId !== edgeId || data.storeProductId !== "0RDCKG0CVX2Q" ||
      !data.version || !Array.isArray(data.availability) ||
      !data.availability.includes("Details")) return null;
  return { users: count(data.activeInstallCount) };
}

async function listing(url: string, parse: (data: Metadata) => Listing) {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "Modus-Web" },
      signal: AbortSignal.timeout(3500),
    });
    if (response.ok) return parse(await response.json());
    if ([401, 403, 404, 410].includes(response.status)) return null;
  } catch {
    // A transient failure must not clear the other store or GitHub stats.
  }
  return undefined;
}

export async function publicStores() {
  const [firefox, edge] = await Promise.all([
    listing("https://addons.mozilla.org/api/v5/addons/addon/" + slug + "/", firefoxListing),
    listing("https://microsoftedge.microsoft.com/addons/getproductdetailsbycrxid/" +
      edgeId + "?hl=en-US&gl=US", edgeListing),
  ]);
  return { firefox, edge };
}

export function reach(downloads: number | null, stores: Listings) {
  const values = [
    [downloads, "GitHub ZIP downloads (including repeats)"],
    [stores.firefox?.users, "Firefox average daily users"],
    [stores.edge?.users, "Edge active installs"],
  ] as const;
  const sources: string[] = [];
  let total = 0;
  for (const [value, description] of values) {
    if (value == null) continue;
    sources.push(value.toLocaleString("en-US") + " " + description);
    total += value;
  }
  if (!sources.length) return null;
  const downloadsOnly = downloads !== null && sources.length === 1;
  return {
    total,
    label: downloadsOnly ? (total === 1 ? "download" : "downloads") : "est. reach",
    explanation: sources.join(" · ") + ". Counts can overlap and do not measure unique users.",
  };
}
