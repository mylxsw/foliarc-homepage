-- Restricted internal use. Bind inclusive/exclusive UTC interval (Unix seconds).
SELECT c.recipient_hash, c.email_encrypted, MIN(e.clicked_at) AS first_click_utc,
       MAX(e.clicked_at) AS last_click_utc, COUNT(*) AS clicks
FROM download_events e
JOIN handbook_claims c ON c.id = e.consented_claim_id
WHERE e.object_type = 'ebook' AND e.object_id = 'anthropic-ai-agent-engineering-handbook-zh'
  AND e.clicked_at >= ?1 AND e.clicked_at < ?2 AND c.created_at > unixepoch() - 7 * 86400
  AND c.email_encrypted IS NOT NULL
GROUP BY c.id
ORDER BY first_click_utc;
