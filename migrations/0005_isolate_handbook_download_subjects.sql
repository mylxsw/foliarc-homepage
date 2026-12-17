-- The old ebook identifier embedded the recipient digest. Preserve event counts
-- and explicitly consented links while dropping the legacy cross-claim key.
UPDATE download_events
SET actor_id = NULL
WHERE object_type = 'ebook' AND actor_id LIKE 'handbook:%';

UPDATE download_events
SET consented_claim_id = NULL
WHERE object_type = 'ebook' AND consented_claim_id IN (
  SELECT id FROM handbook_claims WHERE email_encrypted IS NULL
);
