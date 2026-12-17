CREATE TABLE download_events (
  object_type TEXT NOT NULL CHECK (object_type IN ('app', 'ebook')),
  object_id TEXT NOT NULL,
  version TEXT NOT NULL,
  platform TEXT NOT NULL,
  attempt_id TEXT NOT NULL,
  actor_id TEXT,
  consented_claim_id TEXT REFERENCES handbook_claims(id) ON DELETE SET NULL,
  entry TEXT NOT NULL,
  source TEXT NOT NULL,
  clicked_at INTEGER NOT NULL,
  issued_at INTEGER,
  PRIMARY KEY (object_type, object_id, version, platform, attempt_id)
);

CREATE INDEX download_events_object_time ON download_events (object_type, object_id, clicked_at);
CREATE INDEX download_events_time ON download_events (clicked_at);
CREATE INDEX handbook_claims_time ON handbook_claims (created_at);
CREATE INDEX download_events_consented_claim ON download_events (consented_claim_id) WHERE consented_claim_id IS NOT NULL;
