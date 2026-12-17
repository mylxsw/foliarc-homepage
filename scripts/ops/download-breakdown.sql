-- Same type, stable ID, and half-open UTC time range as download-summary.sql.
SELECT platform, source, COUNT(*) AS clicks, COUNT(DISTINCT actor_id) AS identified_subjects,
       COUNT(*) FILTER (WHERE actor_id IS NULL) AS anonymous_clicks, COUNT(issued_at) AS links_issued
FROM download_events
WHERE object_type = ?1 AND object_id = ?2 AND clicked_at >= ?3 AND clicked_at < ?4
GROUP BY platform, source
ORDER BY platform, source;
