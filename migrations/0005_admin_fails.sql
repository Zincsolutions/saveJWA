CREATE TABLE IF NOT EXISTS admin_fails (ip_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')));
CREATE INDEX IF NOT EXISTS idx_admin_fails ON admin_fails(ip_hash, created_at);
