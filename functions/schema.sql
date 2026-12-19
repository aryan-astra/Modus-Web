-- Only totals are persisted. No visitor records, request bodies or identifiers.
CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY(day, event)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS snapshot (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL DEFAULT '{}',
  retry_at INTEGER NOT NULL DEFAULT 0,
  refreshed INTEGER NOT NULL DEFAULT 0
);
