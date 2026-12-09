import { beforeAll, describe, expect, it } from "vitest";
import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import worker from "../src/index.js";
import type { Env } from "../src/types.js";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
const headers = { Authorization: "Bearer synthetic-test-token", Origin: "http://localhost:5173" };
async function call(path: string, auth = true) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request(`https://portal.test${path}`, { headers: auth ? headers : {} }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}
beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  await bindings.DB.batch([
    bindings.DB.prepare("INSERT INTO sports_leagues(id,code,name,sport) VALUES('league-sport-ext','TST','Test League','Test') ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_teams(id,league_id,name,city,abbreviation) VALUES('team-sport-ext','league-sport-ext','Testers','Test City','TST') ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_players(id,team_id,first_name,last_name,position,jersey_number,status) VALUES('player-sport-ext','team-sport-ext','Alex','Example','Guard','12','active') ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_standings(id,league_id,team_id,season,wins,losses,ties,win_pct,division_rank,conference_rank) VALUES('standing-sport-ext','league-sport-ext','team-sport-ext',2027,10,2,0,0.8333,1,2) ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_injuries(id,player_id,injury_type,status,report_date) VALUES('injury-sport-ext','player-sport-ext','ankle','questionable','2027-01-01') ON CONFLICT(id) DO NOTHING"),
  ]);
});
describe("MAX-DATA players, standings, injuries", () => {
  it("requires staff auth and returns explicitly mapped records with filters", async () => {
    expect((await call("/api/sports/players", false)).status).toBe(401);
    expect(await (await call("/api/sports/players?teamId=team-sport-ext&leagueId=league-sport-ext")).json()).toMatchObject({ players: [{ id: "player-sport-ext", fullName: "Alex Example", teamId: "team-sport-ext" }] });
    expect(await (await call("/api/sports/standings?leagueId=league-sport-ext&season=2027")).json()).toMatchObject({ standings: [{ id: "standing-sport-ext", winPct: 0.8333, divisionRank: 1 }] });
    expect(await (await call("/api/sports/injuries?teamId=team-sport-ext")).json()).toMatchObject({ injuries: [{ id: "injury-sport-ext", playerId: "player-sport-ext", injuryType: "ankle" }] });
  });
  it("validates numeric season and supported request methods", async () => {
    expect((await call("/api/sports/standings?season=NaN")).status).toBe(400);
    const ctx = createExecutionContext();
    const response = await worker.fetch(new Request("https://portal.test/api/sports/players", { method: "POST", headers }), bindings, ctx);
    await waitOnExecutionContext(ctx);
    expect(response.status).toBe(405);
  });
});
