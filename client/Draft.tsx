import { useEffect, useState, type ReactNode } from 'react';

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
  bugButton?: ReactNode;
  onPick: (cardIds: string[]) => void;
  onLeave: () => void;
}

/** Drafts mode: 8 rounds of "pick 4 of 9"; each player drafts independently with no time limit. */
export function Draft({ draft, busy, status, bugButton, onPick, onLeave }: DraftProps) {
  const [selected, setSelected] = useState<CardId[]>([]);
  const [confirmLeave, setConfirmLeave] = useState(false);

  // Reset the local selection whenever the offer changes (new round / resume).
  const offerKey = `${draft.round}:${draft.offer.join(',')}`;
  useEffect(() => {
    setSelected([]);
  }, [offerKey]);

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
        <div className="draft-head__actions">
          <span className="draft-progress">
            {roundCards} / {draft.deckSize} cards drafted ·{' '}
            {draft.classRound ? `${draft.picksPerRound} class cards this round` : `${draft.picksPerRound} per round, ${draft.totalRounds} rounds`}
          </span>
          {confirmLeave ? (
            <>
              <span className="draft-progress">Leave? It counts as a forfeit.</span>
              <button className="ghost-btn ghost-btn--sm" type="button" onClick={onLeave}>
                Leave
              </button>
              <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => setConfirmLeave(false)}>
                Keep drafting
              </button>
            </>
          ) : (
            <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => setConfirmLeave(true)}>
              Leave draft
            </button>
          )}
          {bugButton}
        </div>
      </header>

      <main className="draft-main">
        <p className="draft-instruction">
          {draft.waiting
            ? draft.foePicked
              ? 'Draft complete. Starting the match…'
              : 'Draft complete. Waiting for your opponent to finish drafting…'
            : draft.classRound
              ? `Class round: choose ${draft.picksPerRound} of your ${draft.offer.length} class cards, then confirm.`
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
              ? draft.foePicked
                ? 'Starting match…'
                : 'Waiting for opponent…'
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
      {status !== 'open' && <div className="connection-note">Connection lost. Reconnecting…</div>}
    </div>
  );
}
