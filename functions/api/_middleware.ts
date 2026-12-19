import type { Context } from "../context";

export async function onRequestGet({ request, next, waitUntil }: Context & { next(): Promise<Response> }) {
  const url = new URL(request.url);
  if (!["/api/release", "/api/supporters", "/api/visits"].includes(url.pathname)) return next();
  const cache = (caches as CacheStorage & { default: Cache }).default;
  url.search = "";
  const key = new Request(url);
  const hit = await cache.match(key).catch(() => null);
  if (hit) return hit;
  const response = await next();
  if (response.ok && response.headers.get("Cache-Control")?.includes("public")) {
    waitUntil(cache.put(key, response.clone()).catch(() => console.warn("Edge cache unavailable")));
  }
  return response;
}
