import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const args = process.argv.slice(2);
const withTimeline = args.includes('--timeline');
const outIndex = args.indexOf('--out');
const outFile = outIndex >= 0 ? args[outIndex + 1] : null;
const modeIndex = args.indexOf('--mode');
const modeFilter = modeIndex >= 0 ? args[modeIndex + 1] : null;

const dataDir = process.env.DATA_DIR ?? resolve(process.cwd(), 'data');
const db = new DatabaseSync(resolve(dataDir, 'cardlash.db'), { readOnly: true });

const existingTables = new Set(
  db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(row => row.name),
);
const hasTable = name => existingTables.has(name);

const where = modeFilter ? ' WHERE mode = ?' : '';
const params = modeFilter ? [modeFilter] : [];

const matches = hasTable('analytics_matches')
  ? db
      .prepare(
        `SELECT id, started_at AS startedAt, ended_at AS endedAt, version, mode, duration_ms AS durationMs,
                rounds, turns, end_reason AS endReason, winner_seat AS winnerSeat, first_round AS firstRound,
                draft, seat_types AS seatTypes, seats, summary
         FROM analytics_matches${where}
         ORDER BY ended_at ASC`,
      )
      .all(...params)
      .map(row => ({
        ...row,
        seatTypes: parseJson(row.seatTypes, row.seatTypes),
        seats: parseJson(row.seats, row.seats),
        summary: parseJson(row.summary, row.summary),
      }))
  : [];

const matchIds = new Set(matches.map(m => m.id));

const plays = hasTable('analytics_plays')
  ? db
      .prepare(
        `SELECT match_id AS matchId, round, seat, card_id AS cardId, card_type AS cardType, cost, damage,
                absorbed, self_damage AS selfDamage, ward, healed, drawn, vuln, weak, strength, other
         FROM analytics_plays ORDER BY match_id, id`,
      )
      .all()
      .filter(row => matchIds.has(row.matchId))
      .map(row => ({ ...row, other: parseJson(row.other, row.other) }))
  : [];

const draftPicks = hasTable('analytics_draft_picks')
  ? db
      .prepare(
        `SELECT draft_id AS draftId, seat, round, offer, picks, at_ms AS atMs, version
         FROM analytics_draft_picks ORDER BY at_ms ASC, id ASC`,
      )
      .all()
      .filter(row => !modeFilter || modeFilter === 'drafts' || matchIds.has(row.draftId))
      .map(row => ({
        ...row,
        offer: parseJson(row.offer, row.offer),
        picks: parseJson(row.picks, row.picks),
      }))
  : [];

const payload = {
  exportedAt: new Date().toISOString(),
  filters: { mode: modeFilter ?? null, timeline: withTimeline },
  analyticsTablesPresent: hasTable('analytics_matches'),
  counts: {
    matches: matches.length,
    plays: plays.length,
    draftPicks: draftPicks.length,
  },
  matches,
  plays,
  draftPicks,
};

if (withTimeline && hasTable('analytics_timeline')) {
  const timeline = db
    .prepare(
      `SELECT match_id AS matchId, seq, round, seat, kind, card_id AS cardId, data, at_ms AS atMs
       FROM analytics_timeline ORDER BY match_id, seq`,
    )
    .all()
    .filter(row => matchIds.has(row.matchId))
    .map(row => ({ ...row, data: parseJson(row.data, row.data) }));
  payload.counts.timeline = timeline.length;
  payload.timeline = timeline;
}

db.close();

const json = JSON.stringify(payload, null, 2);
if (outFile) {
  writeFileSync(resolve(process.cwd(), outFile), json);
  console.log(`Wrote ${outFile}: ${payload.counts.matches} matches, ${payload.counts.plays} plays, ${payload.counts.draftPicks} draft picks${withTimeline ? `, ${payload.counts.timeline} timeline rows` : ''}`);
} else {
  console.log(json);
}

function parseJson(value, fallback) {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
