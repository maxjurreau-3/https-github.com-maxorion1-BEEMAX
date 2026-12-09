import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import type { Env } from "../src/types.js";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
const governor = { Authorization: "Bearer synthetic-test-token", Origin: "http://localhost:5173" };

async function request(path: string, method = "GET", token?: string) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request(`https://portal.test${path}`, {
    method,
    headers: token === "none" ? {} : { ...governor, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  await bindings.DB.batch([
    bindings.DB.prepare("INSERT INTO sports_leagues (id,code,name,sport) VALUES ('league_nfl','NFL','National Football League','Football') ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_teams (id,league_id,name,city,abbreviation) VALUES ('nfl_buf','league_nfl','Bills','Buffalo','BUF'),('nfl_kc','league_nfl','Chiefs','Kansas City','KC') ON CONFLICT(id) DO NOTHING"),
    bindings.DB.prepare("INSERT INTO sports_games (id,league_id,home_team_id,away_team_id,game_date,season,status) VALUES ('nfl_2027_w1_buf_kc','league_nfl','nfl_buf','nfl_kc','2027-09-09 20:20:00',2027,'scheduled') ON CONFLICT(id) DO NOTHING"),
  ]);
});

describe("MAX-DATA sports read API", () => {
  it("requires staff auth and lists/filter teams and games with joined labels", async () => {
    expect((await request("/api/sports/teams", "GET", "none")).status).toBe(401);
    const teams = await request("/api/sports/teams?league=nfl");
    expect(teams.status).toBe(200);
    expect(await teams.json()).toMatchObject({ teams: [expect.objectContaining({ id: "nfl_buf", leagueCode: "NFL", abbreviation: "BUF" }), expect.objectContaining({ id: "nfl_kc" })] });
    const games = await request("/api/sports/games?league=NFL&season=2027");
    expect(games.status).toBe(200);
    expect(await games.json()).toMatchObject({ games: [expect.objectContaining({ id: "nfl_2027_w1_buf_kc", homeTeam: "Bills", awayTeam: "Chiefs", season: 2027 })] });
  });

  it("supports detail routes and validates filters and methods", async () => {
    expect((await request("/api/sports/teams/nfl_buf")).status).toBe(200);
    expect(await (await request("/api/sports/games/nfl_2027_w1_buf_kc")).json()).toMatchObject({ game: { homeTeamId: "nfl_buf", awayTeamId: "nfl_kc" } });
    expect((await request("/api/sports/games/missing")).status).toBe(404);
    expect((await request("/api/sports/games?limit=101")).status).toBe(400);
    expect((await request("/api/sports/games?status=unknown")).status).toBe(400);
    expect((await request("/api/sports/games", "POST")).status).toBe(405);
  });
});
