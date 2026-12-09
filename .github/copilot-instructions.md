## Players, Standings & Injuries Conventions
- Keep `SportsPlayerRepository`, `SportsStandingsRepository`, and `SportsInjuryRepository` scoped to parameterized D1 reads with explicit `*Row` to `camelCase` domain mappers.
- Support optional query filters (`teamId`, `leagueId`, `season`) cleanly via parameterized `WHERE` clauses rather than string interpolation.
- Return typed response contracts (`GetPlayersResponse`, `GetStandingsResponse`, `GetInjuriesResponse`) from `services/sports-data/contracts.ts`.
