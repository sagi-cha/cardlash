import type { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';

import { openDatabase } from '../server/db';
import {
  START_RATING,
  applyElo,
  awardSeasonBadges,
  badgePlacement,
  compareSeasons,
  currentSeason,
  eloDelta,
  ensureSeason,
  expectedScore,
  getCurrentRating,
  getLadderRank,
  getPeakRating,
  getRatingHistory,
  getRatingLeaderboard,
  getSeasonBadges,
  getSeasonMeta,
  kFactor,
  nextSeason,
  parseSeasonKey,
  recordRankedMatch,
  resetKindFor,
  resetRating,
  seasonFor,
  softReset,
} from '../server/rating';

const SPRING_2026 = Date.UTC(2026, 3, 15);
const SUMMER_2026 = Date.UTC(2026, 6, 15);
const FALL_2026 = Date.UTC(2026, 9, 15);
const WINTER_2027 = Date.UTC(2027, 0, 15);

function testDb(): DatabaseSync {
  const db = openDatabase(':memory:', 'test-secret-'.repeat(4)).db;
  // Account-owned tables reference user(id); unit tests only need the key.
  db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
  return db;
}

function ensureUser(db: DatabaseSync, userId: string): void {
  db.prepare('INSERT OR IGNORE INTO user (id, name) VALUES (?, ?)').run(userId, userId);
}

function putRating(db: DatabaseSync, userId: string, season: string, rating: number, games = 1): void {
  ensureUser(db, userId);
  db.prepare(
    `INSERT INTO ratings (user_id, season, rating, peak, wins, losses, games, updated_at)
     VALUES (?, ?, ?, ?, 0, 0, ?, ?)
     ON CONFLICT(user_id, season) DO UPDATE SET rating = excluded.rating, peak = excluded.peak, games = excluded.games`,
  ).run(userId, season, rating, rating, games, Date.now());
}

/** recordRankedMatch, with the account rows its foreign keys need. */
function rankMatch(db: DatabaseSync, input: Parameters<typeof recordRankedMatch>[1]) {
  ensureUser(db, input.winnerId);
  ensureUser(db, input.loserId);
  return recordRankedMatch(db, input);
}

describe('seasons', () => {
  it('maps UTC months to anime-style quarters', () => {
    const winter = seasonFor(Date.UTC(2026, 0, 1));
    expect(winter).toMatchObject({ id: '2026-winter', name: 'winter', year: 2026, quarter: 1 });
    expect(winter.startsAt).toBe(Date.UTC(2026, 0, 1));
    expect(winter.endsAt).toBe(Date.UTC(2026, 3, 1));

    expect(seasonFor(Date.UTC(2026, 3, 1)).name).toBe('spring');
    expect(seasonFor(Date.UTC(2026, 6, 1)).name).toBe('summer');
    expect(seasonFor(Date.UTC(2026, 9, 1)).name).toBe('fall');
  });

  it('switches exactly at 00:00 UTC on quarter boundaries', () => {
    expect(seasonFor(Date.UTC(2026, 2, 31, 23, 59, 59, 999)).id).toBe('2026-winter');
    expect(seasonFor(Date.UTC(2026, 3, 1, 0, 0, 0, 0)).id).toBe('2026-spring');
    expect(seasonFor(Date.UTC(2026, 6, 1)).id).toBe('2026-summer');
    expect(seasonFor(Date.UTC(2026, 9, 1)).id).toBe('2026-fall');
    expect(seasonFor(Date.UTC(2026, 11, 31, 23, 59, 59, 999)).id).toBe('2026-fall');
  });

  it('keeps leap days inside winter', () => {
    const leap = seasonFor(Date.UTC(2028, 1, 29, 12));
    expect(leap.id).toBe('2028-winter');
    expect(leap.endsAt).toBe(Date.UTC(2028, 3, 1));
  });

  it('currentSeason is seasonFor(now)', () => {
    expect(currentSeason(SUMMER_2026)).toEqual(seasonFor(SUMMER_2026));
  });

  it('parses keys back into summaries and advances to the next season', () => {
    const fall = parseSeasonKey('2026-fall');
    expect(fall).toEqual(seasonFor(FALL_2026));
    expect(parseSeasonKey('nope')).toBeNull();
    expect(nextSeason(seasonFor(FALL_2026)).id).toBe('2027-winter');
    expect(nextSeason(seasonFor(WINTER_2027)).id).toBe('2027-spring');
  });

  it('orders seasons chronologically, not by key string', () => {
    expect(compareSeasons('2026-fall', '2026-winter')).toBeGreaterThan(0);
    expect(compareSeasons('2025-fall', '2026-winter')).toBeLessThan(0);
    expect(compareSeasons('2026-winter', '2026-winter')).toBe(0);
  });
});

describe('true Elo', () => {
  it('starts at 1000 with a 0.5 expectation against an equal rating', () => {
    expect(START_RATING).toBe(1000);
    expect(expectedScore(1000, 1000)).toBeCloseTo(0.5);
    expect(expectedScore(1200, 1000) + expectedScore(1000, 1200)).toBeCloseTo(1);
    expect(expectedScore(1200, 1000)).toBeGreaterThan(0.5);
  });

  it('uses K=100 for the first 10 games and K=50 after', () => {
    expect(kFactor(0)).toBe(100);
    expect(kFactor(9)).toBe(100);
    expect(kFactor(10)).toBe(50);
    expect(kFactor(200)).toBe(50);
    expect(eloDelta(1000, 1000, true, 0)).toBe(50);
    expect(eloDelta(1000, 1000, false, 0)).toBe(-50);
    expect(eloDelta(1000, 1000, true, 10)).toBe(25);
    expect(eloDelta(1000, 1000, false, 10)).toBe(-25);
  });

  it('matches the formula for a favourite and an underdog', () => {
    // 1200 vs 1000: expected ~0.7597.
    expect(eloDelta(1200, 1000, true, 10)).toBe(12);
    expect(eloDelta(1200, 1000, false, 10)).toBe(-38);
    expect(eloDelta(1200, 1000, true, 0)).toBe(24);
    expect(eloDelta(1200, 1000, false, 0)).toBe(-76);
    expect(eloDelta(800, 1200, true, 0)).toBeGreaterThan(eloDelta(1200, 800, true, 0));
  });

  it('is zero-sum between the two seats', () => {
    const pairs: Array<[number, number]> = [
      [1000, 1000],
      [1200, 1000],
      [900, 1400],
      [100, 2000],
    ];
    for (const [me, opp] of pairs) {
      for (const games of [0, 10]) {
        expect(eloDelta(me, opp, true, games) + eloDelta(opp, me, false, games)).toBe(0);
        expect(eloDelta(me, opp, false, games) + eloDelta(opp, me, true, games)).toBe(0);
      }
    }
  });

  it('floors at 100 and reports the applied delta', () => {
    expect(applyElo(1000, 1000, true, 0)).toEqual({ rating: 1050, delta: 50 });
    expect(applyElo(105, 100, false, 10)).toEqual({ rating: 100, delta: -5 });
    expect(applyElo(100, 2000, false, 10)).toEqual({ rating: 100, delta: 0 });
  });
});

describe('season resets', () => {
  it('halves the distance from 1000 between seasons and wipes on Jan 1', () => {
    expect(softReset(1200)).toBe(1100);
    expect(softReset(800)).toBe(900);
    expect(softReset(1000)).toBe(1000);
    expect(softReset(1001)).toBe(1001);
    expect(resetRating(1500, 'hard')).toBe(1000);
    expect(resetKindFor(seasonFor(WINTER_2027))).toBe('hard');
    expect(resetKindFor(seasonFor(SPRING_2026))).toBe('soft');
    expect(resetKindFor(seasonFor(SUMMER_2026))).toBe('soft');
    expect(resetKindFor(seasonFor(FALL_2026))).toBe('soft');
  });

  it('applies a season reset exactly once', () => {
    const db = testDb();
    const spring = seasonFor(SPRING_2026);
    const summer = seasonFor(SUMMER_2026);
    ensureSeason(db, spring, SPRING_2026);
    putRating(db, 'alice', spring.id, 1200);

    ensureSeason(db, summer, SUMMER_2026);
    const afterFirst = db
      .prepare('SELECT rating FROM ratings WHERE user_id = ? AND season = ?')
      .get('alice', summer.id) as { rating: number };
    expect(afterFirst.rating).toBe(1100);

    ensureSeason(db, summer, SUMMER_2026);
    const afterSecond = db
      .prepare('SELECT rating FROM ratings WHERE user_id = ? AND season = ?')
      .get('alice', summer.id) as { rating: number };
    expect(afterSecond.rating).toBe(1100);
    expect(getSeasonMeta(db, summer.id)?.resetKind).toBe('soft');
  });

  it('compounds skipped seasons and hard-resets across Jan 1', () => {
    const db = testDb();
    const spring = seasonFor(SPRING_2026);
    ensureSeason(db, spring, SPRING_2026);
    putRating(db, 'alice', spring.id, 1200);

    // Skipping summer and fall: soft, soft, then hard on winter.
    ensureSeason(db, seasonFor(WINTER_2027), WINTER_2027);
    const winter = db
      .prepare('SELECT rating FROM ratings WHERE user_id = ? AND season = ?')
      .get('alice', '2027-winter') as { rating: number };
    expect(winter.rating).toBe(1000);
  });
});

describe('ranked matches', () => {
  it('updates both seats, history and peaks from one result', () => {
    const db = testDb();
    const changes = rankMatch(db, {
      matchId: 'm1',
      winnerId: 'winner',
      loserId: 'loser',
      now: SPRING_2026,
    });
    expect(changes).toEqual([
      { userId: 'winner', delta: 50, rating: 1050, season: '2026-spring' },
      { userId: 'loser', delta: -50, rating: 950, season: '2026-spring' },
    ]);

    const winner = db.prepare('SELECT * FROM ratings WHERE user_id = ?').get('winner') as {
      rating: number;
      peak: number;
      wins: number;
      losses: number;
      games: number;
    };
    expect(winner).toMatchObject({ rating: 1050, peak: 1050, wins: 1, losses: 0, games: 1 });
    const loser = db.prepare('SELECT * FROM ratings WHERE user_id = ?').get('loser') as {
      rating: number;
      peak: number;
      wins: number;
      losses: number;
      games: number;
    };
    expect(loser).toMatchObject({ rating: 950, peak: 1000, wins: 0, losses: 1, games: 1 });

    const history = db
      .prepare('SELECT user_id, season, delta, rating_after FROM rating_history WHERE match_id = ? ORDER BY user_id')
      .all('m1');
    expect(history).toEqual([
      { user_id: 'loser', season: '2026-spring', delta: -50, rating_after: 950 },
      { user_id: 'winner', season: '2026-spring', delta: 50, rating_after: 1050 },
    ]);
    expect(getPeakRating(db, 'winner')).toBe(1050);
    expect(getPeakRating(db, 'loser')).toBe(1000);
  });

  it('ignores a match id that was already recorded', () => {
    const db = testDb();
    const first = rankMatch(db, { matchId: 'm1', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    const second = rankMatch(db, { matchId: 'm1', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    expect(second).toEqual(first);
    const row = db.prepare('SELECT rating, games FROM ratings WHERE user_id = ?').get('w') as {
      rating: number;
      games: number;
    };
    expect(row).toEqual({ rating: 1050, games: 1 });
    const count = db.prepare('SELECT COUNT(*) AS n FROM rating_history').get() as { n: number };
    expect(count.n).toBe(2);
  });

  it('switches to K=50 after 10 games', () => {
    const db = testDb();
    rankMatch(db, { matchId: 'm1', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    db.prepare('UPDATE ratings SET games = 10, rating = 1000 WHERE user_id = ?').run('w');
    db.prepare('UPDATE ratings SET games = 10, rating = 1000 WHERE user_id = ?').run('l');
    const changes = rankMatch(db, { matchId: 'm2', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    expect(changes[0].delta).toBe(25);
    expect(changes[1].delta).toBe(-25);
  });

  it('starts the next season from the soft reset and placements again', () => {
    const db = testDb();
    rankMatch(db, { matchId: 'm1', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    const winnerCarried = softReset(1050);
    const loserCarried = softReset(950);
    const expected = expectedScore(winnerCarried, loserCarried);
    const changes = rankMatch(db, { matchId: 'm2', winnerId: 'w', loserId: 'l', now: SUMMER_2026 });
    expect(changes[0].season).toBe('2026-summer');
    expect(changes[0].rating).toBe(winnerCarried + Math.round(100 * (1 - expected)));
    expect(changes[1].rating).toBe(loserCarried - Math.round(100 * (1 - expected)));
    const games = db.prepare('SELECT games FROM ratings WHERE user_id = ? AND season = ?').get('w', '2026-summer') as {
      games: number;
    };
    expect(games.games).toBe(1);
  });

  it('never drops below 100', () => {
    const db = testDb();
    putRating(db, 'w', '2026-spring', 1200);
    putRating(db, 'l', '2026-spring', 100);
    const changes = rankMatch(db, { matchId: 'm1', winnerId: 'w', loserId: 'l', now: SPRING_2026 });
    expect(changes[1]).toEqual({ userId: 'l', delta: 0, rating: 100, season: '2026-spring' });
  });
});

describe('rating queries', () => {
  it('creates the current-season row on demand', () => {
    const db = testDb();
    ensureUser(db, 'alice');
    const row = getCurrentRating(db, 'alice', FALL_2026);
    expect(row).toMatchObject({ userId: 'alice', season: '2026-fall', rating: 1000, peak: 1000, games: 0 });
    expect(getCurrentRating(db, 'alice', FALL_2026)).toEqual(row);
  });

  it('computes ladder rank with shared ties and null while unranked', () => {
    const db = testDb();
    putRating(db, 'a', '2026-fall', 1200);
    putRating(db, 'b', '2026-fall', 1100);
    putRating(db, 'c', '2026-fall', 1100);
    putRating(db, 'd', '2026-fall', 900, 0);
    expect(getLadderRank(db, 'a', '2026-fall')).toBe(1);
    expect(getLadderRank(db, 'b', '2026-fall')).toBe(2);
    expect(getLadderRank(db, 'c', '2026-fall')).toBe(2);
    expect(getLadderRank(db, 'd', '2026-fall')).toBeNull();
    expect(getLadderRank(db, 'nobody', '2026-fall')).toBeNull();
  });

  it('returns played seasons in chronological order', () => {
    const db = testDb();
    putRating(db, 'alice', '2026-fall', 1300);
    putRating(db, 'alice', '2026-spring', 1100);
    putRating(db, 'alice', '2026-summer', 1200);
    putRating(db, 'alice', '2026-winter', 1000, 0);
    expect(getRatingHistory(db, 'alice').map(row => row.season)).toEqual([
      '2026-spring',
      '2026-summer',
      '2026-fall',
    ]);
  });

  it('lists the season ladder for players who played', () => {
    const db = testDb();
    db.exec('CREATE TABLE IF NOT EXISTS user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
    db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run('a', 'Alice');
    db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run('b', 'Bob');
    db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run('bot-cardlash', 'Cardlash Bot');
    putRating(db, 'a', '2026-fall', 1200);
    putRating(db, 'b', '2026-fall', 1100);
    putRating(db, 'bot-cardlash', '2026-fall', 3000);
    const ladder = getRatingLeaderboard(db, '2026-fall');
    expect(ladder.map(row => [row.rank, row.userId, row.name, row.rating])).toEqual([
      [1, 'a', 'Alice', 1200],
      [2, 'b', 'Bob', 1100],
    ]);
  });

  it('indexes rating history by match id for replay lookups', () => {
    const db = testDb();
    const indexes = (
      db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'rating_history'")
        .all() as Array<{ name: string }>
    ).map(row => row.name);
    expect(indexes).toEqual(expect.arrayContaining(['rating_history_user_idx', 'rating_history_match_idx']));
  });
});

describe('season badges', () => {
  it('awards exact ranks in the top 1% and percentiles up to the top 10%', () => {
    expect(badgePlacement(1, 100)).toEqual({ label: '#1', rank: 1, percentile: 1 });
    expect(badgePlacement(1, 50)).toEqual({ label: '#1', rank: 1, percentile: 2 });
    expect(badgePlacement(2, 100)).toEqual({ label: 'TOP 2%', rank: null, percentile: 2 });
    expect(badgePlacement(10, 100)).toEqual({ label: 'TOP 10%', rank: null, percentile: 10 });
    expect(badgePlacement(11, 100)).toBeNull();
    expect(badgePlacement(2, 200)).toEqual({ label: '#2', rank: 2, percentile: 1 });
    expect(badgePlacement(3, 200)).toEqual({ label: 'TOP 2%', rank: null, percentile: 2 });
    expect(badgePlacement(20, 200)).toEqual({ label: 'TOP 10%', rank: null, percentile: 10 });
    expect(badgePlacement(21, 200)).toBeNull();
    expect(badgePlacement(1, 0)).toBeNull();
  });

  it('stores themed badges once per season', () => {
    const db = testDb();
    const winter = seasonFor(WINTER_2027);
    for (let i = 0; i < 100; i++) putRating(db, `p${i}`, winter.id, 2000 - i * 10);

    const awards = awardSeasonBadges(db, winter, WINTER_2027);
    expect(awards).toHaveLength(10);
    expect(awards[0]).toMatchObject({ userId: 'p0', season: '2027-winter', label: '#1', rank: 1, theme: 'winter' });
    expect(awards[1]).toMatchObject({ userId: 'p1', label: 'TOP 2%', rank: null });
    expect(awards[9]).toMatchObject({ userId: 'p9', label: 'TOP 10%' });
    expect(awards.some(award => award.userId === 'p10')).toBe(false);

    const badges = getSeasonBadges(db, 'p0');
    expect(badges).toHaveLength(1);
    expect(badges[0]).toMatchObject({ season: '2027-winter', label: '#1', rank: 1, theme: 'winter' });

    const again = awardSeasonBadges(db, winter, WINTER_2027);
    expect(again).toHaveLength(10);
    const count = db.prepare('SELECT COUNT(*) AS n FROM season_badges').get() as { n: number };
    expect(count.n).toBe(10);
    expect(getSeasonMeta(db, winter.id)?.awarded).toBe(true);
  });

  it('shares exact ranks on ties', () => {
    const db = testDb();
    const fall = seasonFor(FALL_2026);
    putRating(db, 'a', fall.id, 1500);
    putRating(db, 'b', fall.id, 1500);
    const awards = awardSeasonBadges(db, fall, FALL_2026);
    expect(awards.map(award => [award.userId, award.label])).toEqual([
      ['a', '#1'],
      ['b', '#1'],
    ]);
  });

  it('finalizes the previous season when the next one starts', () => {
    const db = testDb();
    const spring = seasonFor(SPRING_2026);
    ensureSeason(db, spring, SPRING_2026);
    for (let i = 0; i < 20; i++) putRating(db, `p${i}`, spring.id, 1500 - i * 10);
    ensureSeason(db, seasonFor(SUMMER_2026), SUMMER_2026);
    expect(getSeasonMeta(db, spring.id)?.awarded).toBe(true);
    expect(getSeasonBadges(db, 'p0')[0]).toMatchObject({ season: '2026-spring', label: '#1', theme: 'spring' });
    expect(getSeasonBadges(db, 'p1')[0]).toMatchObject({ label: 'TOP 10%' });
  });

  it('returns badges newest season first', () => {
    const db = testDb();
    const spring = seasonFor(SPRING_2026);
    const fall = seasonFor(FALL_2026);
    putRating(db, 'alice', spring.id, 1500);
    putRating(db, 'alice', fall.id, 1600);
    awardSeasonBadges(db, spring, SPRING_2026);
    awardSeasonBadges(db, fall, FALL_2026);
    expect(getSeasonBadges(db, 'alice').map(badge => badge.season)).toEqual(['2026-fall', '2026-spring']);
  });
});
