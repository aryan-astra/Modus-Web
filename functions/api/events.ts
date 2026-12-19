import { actions, milestones } from "../../src/lib/metrics";
import type { Context } from "../context";

const allowed = new Set(["visit", "tour", "install-intent", ...milestones,
  ...actions, ...actions.map(key => "first-" + key)]);

export async function onRequestPost({ request, env }: Context) {
  const origin = "https://meetmodus.pages.dev";
  const headers = request.headers;
  if (new URL(request.url).origin !== origin || headers.get("Origin") !== origin ||
      headers.get("Sec-Fetch-Site") !== "same-origin") return new Response(null, { status: 403 });
  const ignored = new Response(null, { status: 204 });
  if (headers.get("DNT") === "1" || headers.get("Sec-GPC") === "1" ||
      /bot\b|crawler|spider|headless/i.test(headers.get("User-Agent") || "")) return ignored;
  const size = Number(headers.get("Content-Length"));
  if (!size || size > 160 || !headers.get("Content-Type")?.startsWith("text/plain"))
    return new Response(null, { status: 400 });
  const events = [...new Set((await request.text()).split(","))];
  if (events.length > 6 || events.some(key => !allowed.has(key))) return new Response(null, { status: 400 });
  const db = env.INSIGHTS;
  if (!db) return new Response(null, { status: 503 });
  const day = new Date().toISOString().slice(0, 10);
  const add = db.prepare("INSERT INTO daily(day,event,n) VALUES(?,?,1) ON CONFLICT(day,event) DO UPDATE SET n=n+1");
  await db.batch(events.map(key => add.bind(day, key)));
  return ignored;
}
