import type { Context } from "../context";
export async function onRequestGet({ env }: Context) {
  const result = await env.INSIGHTS?.prepare(
    "SELECT sum(n) AS visits, min(day) AS since FROM daily WHERE event='visit'"
  ).first();
  return Response.json(result ?? null, {
    headers: { "Cache-Control": "public, max-age=60, s-maxage=300" },
  });
}
