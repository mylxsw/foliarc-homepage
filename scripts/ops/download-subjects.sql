-- Same parameters as download-summary.sql. Restricted internal use only.
SELECT actor_id, MIN(clicked_at) AS first_click_utc, MAX(clicked_at) AS last_click_utc,
       COUNT(*) AS clicks, COUNT(issued_at) AS links_issued
FROM download_events
WHERE object_type = ?1 AND object_id = ?2 AND clicked_at >= ?3 AND clicked_at < ?4 AND actor_id IS NOT NULL
GROUP BY actor_id
ORDER BY first_click_utc, actor_id;
