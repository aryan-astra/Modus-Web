import { loadRelease } from "../../../lib/load-release";

export async function GET() {
  const data = await loadRelease();
  const ok = data.tag || data.stars !== undefined || data.downloads !== undefined ||
    data.edge || data.firefox;
  return Response.json(data, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
