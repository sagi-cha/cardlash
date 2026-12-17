import { useEffect, useState } from 'react';

import { MODE_INFO } from '../shared/modes';
import type { DraftView } from '../shared/protocol';
import type { CardId } from '../shared/types';
import { CARDS } from '../shared/cards';
import { CardView } from './cards';
import type { ConnectionStatus } from './net';

interface DraftProps {
  draft: DraftView;
  busy: boolean;
  status: ConnectionStatus;
  onPick: (cardIds: string[]) => void;
  onLeave: () => void;
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Drafts mode: 7 rounds of "pick 4 of 9" with a shared 5-minute draft clock. */
export function Draft({ draft, busy, status, onPick, onLeave }: DraftProps) {
  const [selected, setSelected] = useState<CardId[]>([]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [receivedAt] = useState(() => Date.now());
  // Clock offset: map the server's deadline into this device's clock.
  const clockOffset = draft.serverNow - receivedAt;

  // Reset the local selection whenever the offer changes (new round / resume).
  const offerKey = `${draft.round}:${draft.offer.join(',')}`;
  useEffect(() => {
    setSelected([]);
  }, [offerKey]);

  useEffect(() => {
    if (draft.deadline == null || draft.paused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [draft.deadline, draft.paused]);

  const remainingMs =
    draft.paused
      ? draft.pausedRemainingMs ?? 0
      : draft.deadline != null
        ? Math.max(0, draft.deadline - (nowMs + clockOffset))
        : 0;
  const low = remainingMs <= 30_000;

  const toggle = (cardId: CardId) => {
    if (draft.waiting || busy) return;
    setSelected(prev =>
      prev.includes(cardId)
        ? prev.filter(id => id !== cardId)
        : prev.length >= draft.picksPerRound
          ? prev
          : [...prev, cardId],
    );
  };

  const confirm = () => {
    if (draft.waiting || busy || selected.length !== draft.picksPerRound) return;
    onPick(selected);
  };

  const roundCards = draft.deck.length;
  const deckByType = new Map<string, number>();
  for (const id of draft.deck) {
    deckByType.set(id, (deckByType.get(id) ?? 0) + 1);
  }

  return (
    <div className="draft-screen">
      <header className="draft-head">
        <div className="draft-head__title">
          <span className="draft-head__mode">{MODE_INFO.drafts.name}</span>
          <span className="draft-head__round">
            Round {draft.round} / {draft.totalRounds}
          </span>
        </div>
        <div className={`draft-timer${low ? ' is-low' : ''}${draft.paused ? ' is-paused' : ''}`} aria-live="off">
          <span className="draft-timer__label">{draft.paused ? 'Paused' : 'Draft time'}</span>
          <span className="draft-timer__value">{formatTime(remainingMs)}</span>
        </div>
        <div className="draft-head__actions">
          <span className="draft-progress">
            {roundCards} / {draft.deckSize} cards drafted
          </span>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onLeave}>
            Leave draft
          </button>
        </div>
      </header>

      <main className="draft-main">
        <p className="draft-instruction">
          {draft.waiting
            ? draft.foePicked
              ? 'Both picked — next round starting…'
              : `Waiting for your opponent to pick… (${draft.foePicked ? 'opponent ready' : 'opponent picking'})`
            : `Choose ${draft.picksPerRound} of the ${draft.offer.length} cards offered for round ${draft.round}, then confirm.`}
        </p>
        <div className="draft-offer">
          {draft.offer.map(id => {
            const cardId = id as CardId;
            const isSelected = selected.includes(cardId);
            return (
              <button
                key={id}
                type="button"
                className={`draft-card${isSelected ? ' draft-card--selected' : ''}${draft.waiting ? ' draft-card--locked' : ''}`}
                onClick={() => toggle(cardId)}
                disabled={draft.waiting || busy}
                aria-pressed={isSelected}
              >
                <CardView cardId={cardId} />
                <span className="draft-card__name">{CARDS[cardId].name}</span>
                {isSelected && <span className="draft-card__tick" aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
        <div className="draft-actions">
          <button
            className="gold-btn"
            type="button"
            disabled={draft.waiting || busy || selected.length !== draft.picksPerRound}
            onClick={confirm}
          >
            {draft.waiting
              ? 'Pick locked in'
              : `Confirm pick (${selected.length}/${draft.picksPerRound})`}
          </button>
        </div>

        <section className="draft-deck" aria-label="Your drafted deck">
          <h3 className="draft-deck__title">Your deck ({draft.deck.length})</h3>
          {draft.deck.length === 0 ? (
            <p className="home-panel__sub">Cards you pick show up here.</p>
          ) : (
            <ul className="draft-deck__list">
              {[...deckByType.entries()].map(([id, count]) => (
                <li key={id} className="draft-deck__chip">
                  {CARDS[id as CardId].name} <b>×{count}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      {status !== 'open' && <div className="connection-note">Connection lost — reconnecting…</div>}
    </div>
  );
}
