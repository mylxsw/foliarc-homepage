-- Foliarc early-bird waitlist.
-- Apply: npx wrangler d1 migrations apply foliarc-waitlist --local | --remote
CREATE TABLE IF NOT EXISTS waitlist_signups (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  email        TEXT    NOT NULL UNIQUE,      -- normalized: trimmed + lower-cased
  locale       TEXT,
  referer      TEXT,
  utm_source   TEXT,
  utm_medium   TEXT,
  utm_campaign TEXT,
  country      TEXT,                         -- from request.cf.country
  user_agent   TEXT,
  created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_waitlist_signups_created_at ON waitlist_signups (created_at);
