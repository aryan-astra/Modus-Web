type Context = {
  request: Request;
  next: () => Promise<Response>;
  waitUntil: (promise: Promise<unknown>) => void;
};

// Reuse responses across visitors at each edge location.
export async function onRequestGet({ request, next, waitUntil }: Context) {
  const cache = (caches as CacheStorage & { default: Cache }).default;
  const url = new URL(request.url);
  url.search = "";
  const key = new Request(url);
  const hit = await cache.match(key);
  if (hit) return hit;
  const response = await next();
  if (response.ok && response.headers.get("Cache-Control")?.includes("public")) {
    waitUntil(cache.put(key, response.clone()));
  }
  return response;
}
