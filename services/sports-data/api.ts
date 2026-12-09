import { staffIdentity } from "../../apps/worker/src/access.js";
import type { Env } from "../../apps/worker/src/types.js";
import { SportsDataRepository, SportsInjuryRepository, SportsPlayerRepository, SportsStandingsRepository } from "./repository.js";
import { SportsDataService } from "./service.js";
import type { GetGameResponse, GetGamesResponse, GetInjuriesResponse, GetPlayersResponse, GetStandingsResponse, GetTeamResponse, GetTeamsResponse, SportsGameStatus } from "./contracts.js";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
const statuses = new Set<SportsGameStatus>(["scheduled", "in_progress", "final", "postponed", "cancelled"]);
const validId = (id: string) => !!id.trim() && id.length <= 120 && !/[\u0000-\u001f\u007f]/.test(id);
function boundedLimit(value: string | null): number | null {
  if (value === null) return 100;
  if (!/^\d{1,3}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed >= 1 && parsed <= 100 ? parsed : null;
}
const validOptionalId = (value: string | null): string | undefined | null => {
  if (value === null || value.trim() === "") return undefined;
  return validId(value) ? value : null;
};
function service(env: Env) {
  return new SportsDataService(new SportsDataRepository(env.DB), new SportsPlayerRepository(env.DB),
    new SportsStandingsRepository(env.DB), new SportsInjuryRepository(env.DB));
}

/** Authenticated read-only MAX-DATA endpoints; query validation lives at the HTTP boundary. */
export async function sportsDataApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  let path = url.pathname;
  if (/^\/api\/bemax\/sports\/(games|teams|players|standings|injuries)(\/|$)/.test(path))
    path = path.replace("/api/bemax/sports", "/api/sports");
  const gameDetail = path.match(/^\/api\/sports\/games\/([^/]+)$/);
  const teamDetail = path.match(/^\/api\/sports\/teams\/([^/]+)$/);
  const gamesPath = path === "/api/sports/games";
  const teamsPath = path === "/api/sports/teams";
  const playersPath = path === "/api/sports/players";
  const standingsPath = path === "/api/sports/standings";
  const injuriesPath = path === "/api/sports/injuries";
  if (!gameDetail && !teamDetail && !gamesPath && !teamsPath && !playersPath && !standingsPath && !injuriesPath) return null;
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  if (!await staffIdentity(request, env)) return json({ error: "Staff sign-in required" }, 401);
  const data = service(env);

  if (gameDetail || teamDetail) {
    let id: string;
    try { id = decodeURIComponent((gameDetail ?? teamDetail)![1]!); } catch { return json({ error: "Invalid resource ID" }, 400); }
    if (!validId(id)) return json({ error: "Invalid resource ID" }, 400);
    if (gameDetail) {
      const game = await data.getGame(id);
      return game ? json({ game } satisfies GetGameResponse) : json({ error: "Game not found" }, 404);
    }
    const team = await data.getTeam(id);
    return team ? json({ team } satisfies GetTeamResponse) : json({ error: "Team not found" }, 404);
  }

  const limit = boundedLimit(url.searchParams.get("limit"));
  if (limit === null) return json({ error: "limit must be an integer from 1 to 100" }, 400);
  const teamId = validOptionalId(url.searchParams.get("teamId"));
  const leagueId = validOptionalId(url.searchParams.get("leagueId"));
  if (teamId === null || leagueId === null) return json({ error: "Invalid teamId or leagueId" }, 400);

  if (teamsPath) {
    const leagueCode = url.searchParams.get("league")?.trim().toUpperCase() || undefined;
    if (leagueCode && !/^[A-Z0-9_-]{1,16}$/.test(leagueCode)) return json({ error: "Invalid league code" }, 400);
    return json({ teams: await data.getTeams(leagueCode, limit) } satisfies GetTeamsResponse);
  }
  if (playersPath) return json({ players: await data.getPlayers({ teamId, leagueId }, limit) } satisfies GetPlayersResponse);
  if (injuriesPath) return json({ injuries: await data.getInjuries({ teamId, leagueId }, limit) } satisfies GetInjuriesResponse);
  if (standingsPath) {
    const seasonValue = url.searchParams.get("season");
    let season: number | undefined;
    if (seasonValue !== null) {
      if (!/^\d{4}$/.test(seasonValue)) return json({ error: "season must be a four-digit year" }, 400);
      season = Number(seasonValue);
    }
    return json({ standings: await data.getStandings({ leagueId, season }, limit) } satisfies GetStandingsResponse);
  }
  const leagueCode = url.searchParams.get("league")?.trim().toUpperCase() || undefined;
  if (leagueCode && !/^[A-Z0-9_-]{1,16}$/.test(leagueCode)) return json({ error: "Invalid league code" }, 400);
  const seasonValue = url.searchParams.get("season");
  let season: number | undefined;
  if (seasonValue !== null) {
    if (!/^\d{4}$/.test(seasonValue)) return json({ error: "season must be a four-digit year" }, 400);
    season = Number(seasonValue);
  }
  const statusValue = url.searchParams.get("status")?.trim().toLowerCase();
  if (statusValue && !statuses.has(statusValue as SportsGameStatus)) return json({ error: "Invalid game status" }, 400);
  return json({ games: await data.getGames({ leagueCode, season, status: statusValue || undefined, limit }) } satisfies GetGamesResponse);
}
