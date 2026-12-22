import { useEffect, useState } from 'react';

import { MODE_INFO } from '../shared/modes';
import type { GameMode } from '../shared/types';
import { formatDuration } from './time';
import './QueuePopup.css';

const WIDEN_AFTER_MS = 3 * 60_000;

export interface QueuePopupProps {
  /** Modes currently queued: several for the multi-queue, one for ranked. */
  modes: GameMode[];
  waiting: number;
  /** Server-reported wait; the popup keeps ticking locally between updates. */
  elapsedMs: number;
  /** Server's widen flag from queueState; undefined until the first state arrives. */
  canWiden?: boolean;
  onWiden?: () => void;
  onCancel: () => void;
}

export function formatAgo(timestamp: number): string {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function QueuePopup({ modes, waiting, elapsedMs, canWiden, onWiden, onCancel }: QueuePopupProps) {
  const [elapsed, setElapsed] = useState(elapsedMs);
  const [widenPending, setWidenPending] = useState(false);

  useEffect(() => {
    setElapsed(elapsedMs);
    const startedAt = performance.now();
    const id = window.setInterval(() => {
      setElapsed(elapsedMs + (performance.now() - startedAt));
    }, 1000);
    return () => window.clearInterval(id);
  }, [elapsedMs]);

  useEffect(() => {
    setWidenPending(false);
  }, [canWiden]);

  const ranked = modes.includes('ranked');
  const widenReady = canWiden === true;
  const widenCountdown =
    ranked && !widenReady && elapsed < WIDEN_AFTER_MS ? formatDuration(WIDEN_AFTER_MS - elapsed) : null;

  return (
    <section className="queue-popup" aria-label="Matchmaking queue">
      <div className="queue-popup__head">
        <span className="queue-popup__dot" aria-hidden="true" />
        <span className="queue-popup__title">Searching</span>
        <span className="queue-popup__elapsed">{formatDuration(elapsed)}</span>
      </div>
      <div className="queue-popup__modes">
        {modes.length > 0 ? (
          modes.map(mode => (
            <span key={mode} className="queue-popup__mode">
              {MODE_INFO[mode].name}
            </span>
          ))
        ) : (
          <span className="queue-popup__mode">Looking for an opponent</span>
        )}
      </div>
      {waiting > 0 && (
        <span className="queue-popup__meta">
          {waiting} player{waiting === 1 ? '' : 's'} in queue
        </span>
      )}
      <div className="queue-popup__actions">
        {widenReady && onWiden && (
          <button
            className="gold-btn"
            type="button"
            disabled={widenPending}
            onClick={() => {
              setWidenPending(true);
              onWiden?.();
            }}
          >
            {widenPending ? 'Widening…' : 'Widen search'}
          </button>
        )}
        {widenCountdown && <span className="queue-popup__hint">Widen search in {widenCountdown}</span>}
        <button className="ghost-btn" type="button" onClick={onCancel}>
          Cancel queue
        </button>
      </div>
    </section>
  );
}
