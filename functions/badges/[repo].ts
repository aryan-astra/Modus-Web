import type { Context } from "../context";
import { snapshot } from "../snapshot";

const approved = new Set([
  "Arch",
  "BitFly-torrent-stream",
  "book-my-stay-app",
  "Chat-Application",
  "Codex-fix",
  "Crossline-multiplayer",
  "EcoWaste",
  "Financial-Risk-Prediction-Engine",
  "Indian-art-exploration",
  "MaxQ",
  "mitra",
  "Modus",
  "Modus-Web",
  "Monosect",
  "Moss",
  "one-shot-html",
  "palindrome-checker-app",
  "pat-the-pet",
  "Pivot",
  "Portfolio",
  "quantity-measurement-app",
  "Ratify",
  "RNA-Synthesis",
  "train-consist-management-app",
  "Voco-Autonomous-Agent",
  "week-03-04-algorithms",
  "ZeroTrust-Core"
]);

export async function onRequestGet(ctx: Context & { params: { repo: string } }) {
  const repo = ctx.params.repo.match(/^([a-zA-Z0-9_-]+)\.svg$/)?.[1];
  if (!repo || !ctx.env.INSIGHTS || !ctx.env.TRAFFIC_TOKEN || !approved.has(repo))
    return new Response(null, { status: 404 });
  async function read(path: string) {
    const response = await fetch("https://api.github.com/repos/aryan-astra/" + repo + path, {
      headers: { Authorization: "Bearer " + ctx.env.TRAFFIC_TOKEN, "User-Agent": "Modus-Web" },
      signal: AbortSignal.timeout(4500), redirect: "error",
    });
    if (!response.ok) throw new Error("Traffic unavailable: " + response.status);
    return response.json();
  }
  const result = await snapshot(ctx, "views:" + repo, 6 * 3600_000, async () => {
    const meta = await read("");
    if (meta.private !== false || meta.fork !== false || meta.full_name !== "aryan-astra/" + repo)
      return { count: null };
    const { count } = await read("/traffic/views");
    if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid view count");
    return { count: count as number };
  }, value => value.count !== undefined).catch(() => null);
  if (!result || result.data.count == null || Date.now() - result.refreshed > 48 * 3600_000)
    return new Response(null, {status: 503, headers:{"Cache-Control":"no-store","Retry-After":"60"}});
  const text = result.data.count.toLocaleString("en-US");
  const width = Math.max(32, text.length * 8 + 14);
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="${width+89}" height="20" role="img" aria-label="Repository views in 14 days: ${text}">
  <rect width="89" height="20" fill="#555"/><rect x="89" width="${width}" height="20" fill="#456398"/>
  <g font-family="Verdana,Arial,sans-serif" font-size="11" text-anchor="middle" fill="white">
  <text x="44.5" y="14">views · 14 days</text><text x="${89+width/2}" y="14">${text}</text></g></svg>`,
    { headers: { "Content-Type":"image/svg+xml", "Cache-Control":"public, max-age=3600", "X-Content-Type-Options":"nosniff" } });
}
