import type { Context } from "./context";

type Row = { data: string; retry_at: number; refreshed: number };

// A conditional write gives one edge location a short refresh lease. Visitors
// with a usable snapshot never wait for GitHub or a browser store.
export async function snapshot<T extends object>(
  ctx: Context, key: string, ttl: number, load: () => Promise<T>,
  usable: (data: Partial<T>) => boolean,
) {
  const db = ctx.env.INSIGHTS;
  const live = async () => ({ data: await load(), refreshed: Date.now(), stale: false });
  if (!db) return live();
  let row: Row | null;
  try {
    row = await db.prepare("SELECT * FROM snapshot WHERE id=?").bind(key).first<Row>();
  } catch {
    console.warn("Snapshot read unavailable", key);
    return live();
  }
  const prior = JSON.parse(row?.data ?? "{}") as Partial<T>;
  const now = Date.now();
  const saved = { data: prior, refreshed: row?.refreshed ?? 0,
    stale: !row || now >= row.refreshed + ttl };
  if (row && now < row.retry_at) return saved;

  async function refresh() {
    const lease = now + 30_000;
    const acquired = await db!.prepare(
      "INSERT INTO snapshot(id,retry_at) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET retry_at=excluded.retry_at WHERE snapshot.retry_at<=? RETURNING id"
    ).bind(key, lease, now).first();
    if (!acquired) return saved;
    const update: T = await load();
    const data = { ...prior };
    for (const field in update) {
      if (update[field] !== undefined) data[field] = update[field];
    }
    const complete = usable(update) && Object.values(update).every(v => v !== undefined);
    const refreshed = complete ? Date.now() : saved.refreshed;
    await db!.prepare("UPDATE snapshot SET data=?, refreshed=?, retry_at=? WHERE id=? AND retry_at=?")
      .bind(JSON.stringify(data), refreshed, Date.now() + (complete ? ttl : 120_000), key, lease).run();
    return { data, refreshed, stale: !complete };
  }
  if (!usable(prior)) return refresh();
  ctx.waitUntil(refresh().catch(() => console.warn("Snapshot refresh failed", key)));
  return saved;
}
