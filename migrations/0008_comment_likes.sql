-- Likes on comments: one per device per comment; the count lives on the comment row so the feed needs no extra reads.
ALTER TABLE comments ADD COLUMN likes INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS comment_likes (
  comment_id INTEGER NOT NULL,
  device_id TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  PRIMARY KEY (comment_id, device_id)
);
CREATE INDEX IF NOT EXISTS idx_likes_ip_created ON comment_likes(ip_hash, created_at);
CREATE TRIGGER IF NOT EXISTS comment_likes_ins AFTER INSERT ON comment_likes
BEGIN
  UPDATE comments SET likes = likes + 1 WHERE id = NEW.comment_id;
END;
