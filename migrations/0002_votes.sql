CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  choice TEXT NOT NULL CHECK (choice IN ('keep','change')),
  zip TEXT NOT NULL,
  is_oc INTEGER NOT NULL DEFAULT 0,
  voter_id TEXT NOT NULL UNIQUE,
  ip_hash TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_votes_ip_created ON votes(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_votes_choice ON votes(choice, is_oc);
