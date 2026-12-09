-- MAX-SPORTS development reference data: NFL (32) and NBA (30).
-- Safe to re-run: deterministic IDs are upserted, so corrections are applied without duplicates.
BEGIN;

INSERT INTO sports_leagues (id, code, name, sport)
VALUES
  ('league_nfl', 'NFL', 'National Football League', 'Football'),
  ('league_nba', 'NBA', 'National Basketball Association', 'Basketball')
ON CONFLICT(id) DO UPDATE SET
  code = excluded.code,
  name = excluded.name,
  sport = excluded.sport,
  active = 1;

INSERT INTO sports_teams (
  id, league_id, name, city, abbreviation, conference_name, division_name
)
VALUES
  ('nfl_buf','league_nfl','Bills','Buffalo','BUF','AFC','East'),
  ('nfl_mia','league_nfl','Dolphins','Miami','MIA','AFC','East'),
  ('nfl_ne','league_nfl','Patriots','New England','NE','AFC','East'),
  ('nfl_nyj','league_nfl','Jets','New York','NYJ','AFC','East'),
  ('nfl_bal','league_nfl','Ravens','Baltimore','BAL','AFC','North'),
  ('nfl_cin','league_nfl','Bengals','Cincinnati','CIN','AFC','North'),
  ('nfl_cle','league_nfl','Browns','Cleveland','CLE','AFC','North'),
  ('nfl_pit','league_nfl','Steelers','Pittsburgh','PIT','AFC','North'),
  ('nfl_hou','league_nfl','Texans','Houston','HOU','AFC','South'),
  ('nfl_ind','league_nfl','Colts','Indianapolis','IND','AFC','South'),
  ('nfl_jax','league_nfl','Jaguars','Jacksonville','JAX','AFC','South'),
  ('nfl_ten','league_nfl','Titans','Tennessee','TEN','AFC','South'),
  ('nfl_den','league_nfl','Broncos','Denver','DEN','AFC','West'),
  ('nfl_kc','league_nfl','Chiefs','Kansas City','KC','AFC','West'),
  ('nfl_lv','league_nfl','Raiders','Las Vegas','LV','AFC','West'),
  ('nfl_lac','league_nfl','Chargers','Los Angeles','LAC','AFC','West'),
  ('nfl_dal','league_nfl','Cowboys','Dallas','DAL','NFC','East'),
  ('nfl_nyg','league_nfl','Giants','New York','NYG','NFC','East'),
  ('nfl_phi','league_nfl','Eagles','Philadelphia','PHI','NFC','East'),
  ('nfl_wsh','league_nfl','Commanders','Washington','WSH','NFC','East'),
  ('nfl_chi','league_nfl','Bears','Chicago','CHI','NFC','North'),
  ('nfl_det','league_nfl','Lions','Detroit','DET','NFC','North'),
  ('nfl_gb','league_nfl','Packers','Green Bay','GB','NFC','North'),
  ('nfl_min','league_nfl','Vikings','Minnesota','MIN','NFC','North'),
  ('nfl_atl','league_nfl','Falcons','Atlanta','ATL','NFC','South'),
  ('nfl_car','league_nfl','Panthers','Carolina','CAR','NFC','South'),
  ('nfl_no','league_nfl','Saints','New Orleans','NO','NFC','South'),
  ('nfl_tb','league_nfl','Buccaneers','Tampa Bay','TB','NFC','South'),
  ('nfl_ari','league_nfl','Cardinals','Arizona','ARI','NFC','West'),
  ('nfl_lar','league_nfl','Rams','Los Angeles','LAR','NFC','West'),
  ('nfl_sf','league_nfl','49ers','San Francisco','SF','NFC','West'),
  ('nfl_sea','league_nfl','Seahawks','Seattle','SEA','NFC','West'),
  ('nba_bos','league_nba','Celtics','Boston','BOS','East','Atlantic'),
  ('nba_bkn','league_nba','Nets','Brooklyn','BKN','East','Atlantic'),
  ('nba_nyk','league_nba','Knicks','New York','NYK','East','Atlantic'),
  ('nba_phi','league_nba','76ers','Philadelphia','PHI','East','Atlantic'),
  ('nba_tor','league_nba','Raptors','Toronto','TOR','East','Atlantic'),
  ('nba_chi','league_nba','Bulls','Chicago','CHI','East','Central'),
  ('nba_cle','league_nba','Cavaliers','Cleveland','CLE','East','Central'),
  ('nba_det','league_nba','Pistons','Detroit','DET','East','Central'),
  ('nba_ind','league_nba','Pacers','Indiana','IND','East','Central'),
  ('nba_mil','league_nba','Bucks','Milwaukee','MIL','East','Central'),
  ('nba_atl','league_nba','Hawks','Atlanta','ATL','East','Southeast'),
  ('nba_cha','league_nba','Hornets','Charlotte','CHA','East','Southeast'),
  ('nba_mia','league_nba','Heat','Miami','MIA','East','Southeast'),
  ('nba_orl','league_nba','Magic','Orlando','ORL','East','Southeast'),
  ('nba_wsh','league_nba','Wizards','Washington','WSH','East','Southeast'),
  ('nba_den','league_nba','Nuggets','Denver','DEN','West','Northwest'),
  ('nba_min','league_nba','Timberwolves','Minnesota','MIN','West','Northwest'),
  ('nba_okc','league_nba','Thunder','Oklahoma City','OKC','West','Northwest'),
  ('nba_por','league_nba','Trail Blazers','Portland','POR','West','Northwest'),
  ('nba_uta','league_nba','Jazz','Utah','UTA','West','Northwest'),
  ('nba_gsw','league_nba','Warriors','Golden State','GSW','West','Pacific'),
  ('nba_lac','league_nba','Clippers','Los Angeles','LAC','West','Pacific'),
  ('nba_lal','league_nba','Lakers','Los Angeles','LAL','West','Pacific'),
  ('nba_phx','league_nba','Suns','Phoenix','PHX','West','Pacific'),
  ('nba_sac','league_nba','Kings','Sacramento','SAC','West','Pacific'),
  ('nba_dal','league_nba','Mavericks','Dallas','DAL','West','Southwest'),
  ('nba_hou','league_nba','Rockets','Houston','HOU','West','Southwest'),
  ('nba_mem','league_nba','Grizzlies','Memphis','MEM','West','Southwest'),
  ('nba_no','league_nba','Pelicans','New Orleans','NOP','West','Southwest'),
  ('nba_sa','league_nba','Spurs','San Antonio','SAS','West','Southwest')
ON CONFLICT(id) DO UPDATE SET
  league_id = excluded.league_id,
  name = excluded.name,
  city = excluded.city,
  abbreviation = excluded.abbreviation,
  conference_name = excluded.conference_name,
  division_name = excluded.division_name,
  active = 1;

INSERT INTO seed_history (seed_name, executed_at)
VALUES ('0001_sports_seed', CURRENT_TIMESTAMP)
ON CONFLICT(seed_name) DO UPDATE SET executed_at = excluded.executed_at;

COMMIT;
