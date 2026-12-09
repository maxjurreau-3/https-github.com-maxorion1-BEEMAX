export interface SportsPlayer { id: string; teamId: string | null; leagueId: string | null; fullName: string; position: string | null; jerseyNumber: string | null; status: string | null }
export interface SportsStanding { id: string; leagueId: string; teamId: string; season: number; wins: number; losses: number; ties: number; winPct: number; divisionRank?: number; conferenceRank?: number; updatedAt: string }
export interface SportsInjury { id: string; playerId: string; teamId: string | null; leagueId: string | null; status: string | null; injuryType: string | null; updatedAt: string }
