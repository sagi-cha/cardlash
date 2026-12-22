import type { ClassId, GameMode, RulesetId } from '../shared/types';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
}

export interface ClassStats {
  classId: ClassId;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
}

/** GET /api/me for the signed-in account. */
export interface MeResponse {
  user: SessionUser;
  stats: PlayerStats;
  modeStats: Record<GameMode, PlayerStats>;
  rulesetStats: Record<RulesetId, PlayerStats>;
  classStats: ClassStats[];
  avatarUrl: string | null;
  isAdmin: boolean;
}
