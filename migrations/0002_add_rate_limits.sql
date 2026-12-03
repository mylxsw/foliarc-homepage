CREATE TABLE IF NOT EXISTS waitlist_rate_limits (
  id INTEGER PRIMARY KEY,
  ip_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_waitlist_rate_ip_time
  ON waitlist_rate_limits (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_waitlist_rate_time
  ON waitlist_rate_limits (created_at);
