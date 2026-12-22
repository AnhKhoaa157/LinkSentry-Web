-- Licenses created before tiers existed had no scan limit, so they become TEAM.
-- The default also keeps an older backend able to insert during a rolling deploy.
ALTER TABLE license ADD COLUMN tier VARCHAR(16) NOT NULL DEFAULT 'TEAM';

ALTER TABLE license ADD CONSTRAINT license_tier_check CHECK (tier IN ('PLUS', 'TEAM'));
