CREATE TABLE handbook_claims (
  id TEXT PRIMARY KEY,
  recipient_hash TEXT NOT NULL,
  email_encrypted TEXT,
  locale TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  mail_accepted_at INTEGER
);

CREATE INDEX handbook_claims_recipient_created ON handbook_claims (recipient_hash, created_at);
