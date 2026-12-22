import { useState } from 'react';

import type { ActiveMatchSummary } from '../shared/competitive';
import { MODE_INFO } from '../shared/modes';
import { formatAgo } from './QueuePopup';
import './MatchPopup.css';

export interface MatchPopupProps {
  /** Active matches for this account, from the activeMatches message. */
  matches: ActiveMatchSummary[];
  onRejoin?: (matchId: string) => void;
  onResign?: (matchId: string) => void;
}

export function MatchPopup({ matches, onRejoin, onResign }: MatchPopupProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (matches.length === 0) return null;

  const confirming = confirmId && matches.some(match => match.matchId === confirmId) ? confirmId : null;

  if (collapsed) {
    return (
      <button
        className="match-popup__pill"
        type="button"
        onClick={() => setCollapsed(false)}
        aria-label={`${matches.length} active matches, expand`}
      >
        <span className="match-popup__pill-dot" aria-hidden="true" />
        {matches.length} active match{matches.length === 1 ? '' : 'es'}
      </button>
    );
  }

  return (
    <section className="match-popup" aria-label="Active matches">
      <div className="match-popup__head">
        <span className="match-popup__title">Active matches</span>
        <button
          className="match-popup__collapse"
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Minimize active matches"
        >
          –
        </button>
      </div>
      <ul className="match-popup__list">
        {matches.map(match => (
          <li key={match.matchId} className="match-popup__row">
            <div className="match-popup__info">
              <span className="match-popup__mode">{MODE_INFO[match.mode].name}</span>
              <span className="match-popup__opp">vs {match.opponent}</span>
              <span className="match-popup__time">{formatAgo(match.startedAt)}</span>
            </div>
            <div className="match-popup__actions">
              {confirming === match.matchId ? (
                <>
                  <button
                    className="danger-btn match-popup__btn"
                    type="button"
                    onClick={() => {
                      onResign?.(match.matchId);
                      setConfirmId(null);
                    }}
                  >
                    Confirm resign
                  </button>
                  <button className="ghost-btn match-popup__btn" type="button" onClick={() => setConfirmId(null)}>
                    Keep
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="gold-btn match-popup__btn"
                    type="button"
                    disabled={!onRejoin}
                    onClick={() => onRejoin?.(match.matchId)}
                  >
                    Rejoin
                  </button>
                  <button
                    className="danger-btn match-popup__btn"
                    type="button"
                    disabled={!onResign}
                    onClick={() => setConfirmId(match.matchId)}
                  >
                    Resign
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
