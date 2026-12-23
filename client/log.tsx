import type { ReactNode } from 'react';
import { CARDS } from '../shared/cards';
import type { LogEntry, PlayerIndex } from '../shared/types';
import { LOG_ICON_SVG } from './cardArt';

export type LogIconKind = 'attack' | 'skill' | 'power' | 'aside';

export interface LogLine {
  icon: LogIconKind;
  /** Pill border tint for entries made by the opponent. */
  foe: boolean;
  node: ReactNode;
  /** Stable identity within one log array, used as the React key. */
  key: string;
}

function nameOf(names: readonly [string, string], seat: PlayerIndex): string {
  return names[seat];
}

/** Turn structured server log entries into display lines (plain React nodes, never innerHTML). */
export function formatLog(entries: readonly LogEntry[], names: readonly [string, string], me: PlayerIndex): LogLine[] {
  return entries.map((entry, index) => {
    const key = `${index}:${entry.kind}:${JSON.stringify(entry)}`;
    switch (entry.kind) {
      case 'attack': {
        const card = CARDS[entry.cardId];
        return {
          key,
          icon: 'attack',
          foe: entry.actor !== me,
          node: (
            <>
              <b>{nameOf(names, entry.actor)}:</b> {card.name} — {entry.damage} damage to{' '}
              {nameOf(names, entry.actor === 0 ? 1 : 0)}
              {entry.absorbed ? ` · ${entry.absorbed} caught by wards` : ''}
              {entry.vuln != null ? ` + ${entry.vuln} Vulnerable` : ''}{entry.weak != null ? ` + ${entry.weak} Weak` : ''}
            </>
          ),
        };
      }
      case 'skill': {
        const card = CARDS[entry.cardId];
        return {
          key,
          icon: 'skill',
          foe: entry.actor !== me,
          node: (
            <>
              <b>{nameOf(names, entry.actor)}:</b> {card.name}
              {entry.ward > 0 ? ` — ${entry.ward} Block ward` : ''}
              {entry.healed ? ` — healed ${entry.healed} HP` : ''}
              {entry.drawn ? ` — drew ${entry.drawn} card${entry.drawn === 1 ? '' : 's'}` : ''}
              {entry.stolen ? ` — stole ${entry.stolen} Block` : ''}
              {entry.shattered ? ` — shattered ${entry.shattered} Block` : ''}
              {entry.reinforced ? ` — +${entry.reinforced} Block` : ''}
            </>
          ),
        };
      }
      case 'power': {
        const card = CARDS[entry.cardId];
        return {
          key,
          icon: 'power',
          foe: entry.actor !== me,
          node: (
            <>
              <b>{nameOf(names, entry.actor)}:</b> {card.name}
              {entry.strength > 0 ? ` — +${entry.strength} Strength` : ''}
              {entry.drawn ? `, drew ${entry.drawn}` : ''}
            </>
          ),
        };
      }
      case 'aside': {
        const card = CARDS[entry.cardId];
        const targetName = nameOf(names, entry.target);
        return {
          key,
          icon: 'aside',
          foe: entry.actor !== me,
          node: (
            <>
              <b>{nameOf(names, entry.actor)}:</b> {card.name} —{' '}
              {entry.amount > 0
                ? `${entry.amount} to ${targetName} for ${entry.rounds} rounds`
                : `leaves a ${card.name} on ${targetName} for ${entry.rounds} rounds`}
            </>
          ),
        };
      }
      case 'system': {
        if (entry.code === 'start') {
          return {
            key,
            icon: 'power',
            foe: false,
            node: (
              <>
                <b>Duel start.</b> {names[0]} moves first — throw a card onto the table.
              </>
            ),
          };
        }
        const actor = entry.actor;
        const actorName = actor !== undefined ? nameOf(names, actor) : 'A duelist';
        return {
          key,
          icon: 'power',
          foe: actor !== undefined && actor !== me,
          node:
            entry.code === 'surrender' ? (
              <>
                <b>{actorName} surrenders.</b>
              </>
            ) : (
              <>
                <b>{actorName} forfeited</b> after leaving the duel.
              </>
            ),
        };
      }
      case 'result': {
        const won = entry.winner === me;
        const winnerName = nameOf(names, entry.winner);
        return {
          key,
          icon: 'power',
          foe: false,
          node: won ? (
            <>
              <b>Victory!</b> {winnerName} claims the arena.
            </>
          ) : (
            <>
              <b>Defeat.</b> {winnerName} claims the arena.
            </>
          ),
        };
      }
    }
  });
}

export function LogIcon({ kind }: { kind: LogIconKind }) {
  return <div className={`log-icon ${kind}`} dangerouslySetInnerHTML={{ __html: LOG_ICON_SVG[kind] }} />;
}
