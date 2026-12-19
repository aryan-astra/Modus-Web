import type { Context } from "../context";
import { snapshot } from "../snapshot";
import { loadRelease } from "../../src/lib/load-release";

export async function onRequestGet(ctx: Context) {
  const { data, refreshed, stale } = await snapshot(ctx, "release", 600_000,
    () => loadRelease(), value => !!value.tag);
  const available = data.tag || data.stars !== undefined || data.downloads !== undefined ||
    data.firefox || data.edge;
  return Response.json({ ...data, refreshed: refreshed || null, stale }, {
    status: available ? 200 : 503,
    headers: available ? { "Cache-Control": "public, max-age=45, s-maxage=60" }
      : { "Cache-Control": "no-store", "Retry-After": "30" },
  });
}
