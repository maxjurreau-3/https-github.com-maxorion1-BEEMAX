# MAX-DATA sports read contracts

The Worker exposes authenticated, read-only D1-backed endpoints for the MAX-SPORTS data slice:

- `GET /api/sports/teams?league=NFL&limit=100` → `{ "teams": [...] }`
- `GET /api/sports/teams/{id}` → `{ "team": {...} }`
- `GET /api/sports/games?league=NFL&season=2027&status=scheduled&limit=100` → `{ "games": [...] }`
- `GET /api/sports/games/{id}` → `{ "game": {...} }`

The `limit` is capped at 100. Game statuses are `scheduled`, `in_progress`, `final`, `postponed`, and `cancelled`. Missing detail records return 404. Staff authentication and no-store response headers match the existing Portal Worker boundary.

BEEMAX read-only aliases use the same service and response shapes:

- `GET /api/bemax/sports/teams?league=NFL`
- `GET /api/bemax/sports/teams/{id}`
- `GET /api/bemax/sports/games`
- `GET /api/bemax/sports/games/{id}`

Intent-to-route mapping: `sports.teams` → `/api/bemax/sports/teams`; `sports.games` → `/api/bemax/sports/games`. These aliases retrieve records already present in D1; they do not imply a live data provider or validated forecasts.
