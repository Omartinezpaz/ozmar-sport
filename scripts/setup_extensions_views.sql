CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS timescaledb;

-- Vistas Útiles
CREATE OR REPLACE VIEW v_today_matches AS
SELECT m.*, ht.name as home_team_name, at.name as away_team_name
FROM matches m
JOIN teams ht ON m.home_team_id = ht.id
JOIN teams at ON m.away_team_id = at.id
WHERE m.scheduled_at >= CURRENT_DATE 
  AND m.scheduled_at < CURRENT_DATE + INTERVAL '1 day';

CREATE OR REPLACE VIEW v_live_matches AS
SELECT m.*, ht.name as home_team_name, at.name as away_team_name
FROM matches m
JOIN teams ht ON m.home_team_id = ht.id
JOIN teams at ON m.away_team_id = at.id
WHERE m.status = 'live';
