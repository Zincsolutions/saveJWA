-- Dec 2, 2026: comments switch to auto-publish. Release the pending queue (except anything that
-- looks abusive or contains contact info), and clear admin login lockouts.
UPDATE comments SET status = 'approved'
 WHERE status = 'pending'
   AND lower(body || ' ' || name) NOT GLOB '*fuck*' AND lower(body || ' ' || name) NOT GLOB '*shit*'
   AND lower(body || ' ' || name) NOT GLOB '*bitch*' AND lower(body || ' ' || name) NOT GLOB '*cunt*'
   AND lower(body || ' ' || name) NOT GLOB '*nigg*' AND lower(body || ' ' || name) NOT GLOB '*fag*'
   AND lower(body || ' ' || name) NOT GLOB '*retard*' AND lower(body || ' ' || name) NOT GLOB '*kill*'
   AND lower(body || ' ' || name) NOT GLOB '*shoot*' AND lower(body || ' ' || name) NOT GLOB '*die*'
   AND body NOT GLOB '*@*' AND body NOT GLOB '*[0-9][0-9][0-9]*[0-9][0-9][0-9][0-9]*';
DELETE FROM admin_fails;
