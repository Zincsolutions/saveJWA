-- Votes can be held out of the public tally until reviewed.
ALTER TABLE votes ADD COLUMN status TEXT NOT NULL DEFAULT 'counted';
ALTER TABLE votes ADD COLUMN hold_reason TEXT;
ALTER TABLE votes ADD COLUMN asn INTEGER;
ALTER TABLE votes ADD COLUMN as_org TEXT;
ALTER TABLE votes ADD COLUMN country TEXT;
CREATE INDEX IF NOT EXISTS idx_votes_status ON votes(status, choice, is_oc);
CREATE INDEX IF NOT EXISTS idx_votes_asn_created ON votes(asn, created_at);
CREATE INDEX IF NOT EXISTS idx_votes_zip_created ON votes(zip, created_at);
