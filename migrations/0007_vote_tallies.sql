-- Running tallies so results never scan the whole votes table (keeps D1 reads tiny under heavy traffic).
CREATE TABLE IF NOT EXISTS vote_daily (
  day TEXT NOT NULL,            -- Pacific date (UTC-8)
  choice TEXT NOT NULL,
  is_oc INTEGER NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, choice, is_oc)
);
DELETE FROM vote_daily;
INSERT INTO vote_daily (day, choice, is_oc, n)
  SELECT date(created_at, '-8 hours'), choice, is_oc, COUNT(*) FROM votes WHERE status = 'counted'
  GROUP BY date(created_at, '-8 hours'), choice, is_oc;

CREATE TRIGGER IF NOT EXISTS votes_tally_ins AFTER INSERT ON votes WHEN NEW.status = 'counted'
BEGIN
  INSERT INTO vote_daily (day, choice, is_oc, n) VALUES (date(NEW.created_at, '-8 hours'), NEW.choice, NEW.is_oc, 1)
  ON CONFLICT(day, choice, is_oc) DO UPDATE SET n = n + 1;
END;
CREATE TRIGGER IF NOT EXISTS votes_tally_upd AFTER UPDATE OF status ON votes WHEN OLD.status IS NOT NEW.status
BEGIN
  UPDATE vote_daily SET n = n - 1
   WHERE OLD.status = 'counted' AND day = date(OLD.created_at, '-8 hours') AND choice = OLD.choice AND is_oc = OLD.is_oc;
  INSERT INTO vote_daily (day, choice, is_oc, n)
    SELECT date(NEW.created_at, '-8 hours'), NEW.choice, NEW.is_oc, 1 WHERE NEW.status = 'counted'
  ON CONFLICT(day, choice, is_oc) DO UPDATE SET n = n + 1;
END;
CREATE TRIGGER IF NOT EXISTS votes_tally_del AFTER DELETE ON votes WHEN OLD.status = 'counted'
BEGIN
  UPDATE vote_daily SET n = n - 1 WHERE day = date(OLD.created_at, '-8 hours') AND choice = OLD.choice AND is_oc = OLD.is_oc;
END;

-- The surge check counts all votes in the last 10 minutes; index it so that's a range read, not a table scan.
CREATE INDEX IF NOT EXISTS idx_votes_created ON votes(created_at);
