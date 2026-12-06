-- Sign-ons asking the Board to formally commit to keeping the John Wayne statue at the airport.
CREATE TABLE IF NOT EXISTS statue_signers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  zip TEXT NOT NULL,
  is_oc INTEGER NOT NULL DEFAULT 0,
  email TEXT,
  signer_id TEXT NOT NULL UNIQUE,
  ip_hash TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'counted',
  hold_reason TEXT,
  as_org TEXT,
  country TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_statue_status ON statue_signers(status, is_oc);
CREATE INDEX IF NOT EXISTS idx_statue_ip_created ON statue_signers(ip_hash, created_at);
