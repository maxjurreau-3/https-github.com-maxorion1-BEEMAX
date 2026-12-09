import { staffIdentity } from "../../apps/worker/src/access.js";
import type { Env } from "../../apps/worker/src/types.js";
import { SportsDataRepository } from "./repository.js";
import { SportsDataService } from "./service.js";
import type { SportsGameStatus } from "./types.js";

const json = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
});
const statuses = new Set<SportsGameStatus>(["scheduled", "in_progress", "final", "postponed", "cancelled"]);
const validId = (id: string) => !!id.trim() && id.length <= 120 && !/[\u0000-\u001f\u007f]/.test(id);

function boundedLimit(value: string | null): number | null {
  if (value === null) return 100;
  if (!/^\d{1,3}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed >= 1 && parsed <= 100 ? parsed : null;
}

/** Read-only MAX-DATA routes. The Worker entry point applies its usual portal auth boundary too. */
export async function sportsDataApi(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  let path = url.pathname;
  // Read-only aliases used by BEEMAX intents. They deliberately delegate to the same data contract.
  if (path === "/api/bemax/sports/games" || path.startsWith("/api/bemax/sports/games/"))
    path = path.replace("/api/bemax/sports", "/api/sports");
  if (path === "/api/bemax/sports/teams" || path.startsWith("/api/bemax/sports/teams/"))
    path = path.replace("/api/bemax/sports", "/api/sports");
  const gameDetail = path.match(/^\/api\/sports\/games\/([^/]+)$/);
  const teamDetail = path.match(/^\/api\/sports\/teams\/([^/]+)$/);
  const gamesPath = path === "/api/sports/games";
  const teamsPath = path === "/api/sports/teams";
  if (!gameDetail && !teamDetail && !gamesPath && !teamsPath) return null;
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  if (!await staffIdentity(request, env)) return json({ error: "Staff sign-in required" }, 401);

  const service = new SportsDataService(new SportsDataRepository(env.DB));
  if (gameDetail || teamDetail) {
    let id: string;
    try { id = decodeURIComponent((gameDetail ?? teamDetail)![1]!); }
    catch { return json({ error: "Invalid resource ID" }, 400); }
    if (!validId(id)) return json({ error: "Invalid resource ID" }, 400);
    if (gameDetail) {
      const game = await service.getGame(id).catch(() => null);
      return game ? json({ game }) : json({ error: "Game not found" }, 404);
    }
    const team = await service.getTeam(id);
    return team ? json({ team }) : json({ error: "Team not found" }, 404);
  }

  const limit = boundedLimit(url.searchParams.get("limit"));
  if (limit === null) return json({ error: "limit must be an integer from 1 to 100" }, 400);
  const leagueCode = url.searchParams.get("league")?.trim().toUpperCase() || undefined;
  if (leagueCode && !/^[A-Z0-9_-]{1,16}$/.test(leagueCode)) return json({ error: "Invalid league code" }, 400);
  if (teamsPath) return json({ teams: await service.getTeams(leagueCode, limit) });

  const seasonValue = url.searchParams.get("season");
  let season: number | undefined;
  if (seasonValue !== null) {
    if (!/^\d{4}$/.test(seasonValue)) return json({ error: "season must be a four-digit year" }, 400);
    season = Number(seasonValue);
  }
  const statusValue = url.searchParams.get("status")?.trim().toLowerCase();
  if (statusValue && !statuses.has(statusValue as SportsGameStatus))
    return json({ error: "Invalid game status" }, 400);
  return json({ games: await service.getGames({ leagueCode, season, status: statusValue || undefined, limit }) });
}
