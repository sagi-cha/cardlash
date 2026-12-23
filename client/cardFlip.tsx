import { useState } from 'react';

import { CARDS } from '../shared/cards';
import type { CardId } from '../shared/types';
import { effectsOnCard } from './glossary';

/**
 * The back of a card: the long explanation a face cannot fit, the rider a power or
 * aside fires, and the rules words the card's own text leans on — so a card that
 * applies Bleed says what Bleed does. Tags, combos and synergies live in the
 * Library instead of on every card.
 */

/** Terms listed on a back; each one explains itself on hover. */
const MAX_TERMS = 4;

export function CardBackContent({ cardId }: { cardId: CardId }) {
  const def = CARDS[cardId];
  const terms = effectsOnCard(cardId).slice(0, MAX_TERMS);
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const body = def.detail ?? def.text;
  const weight = body.length + (def.listener ? 40 : 0) + terms.length * 12;
  const density = weight > 200 ? ' is-dense' : weight > 155 ? ' is-tight' : '';
  return (
    <div className={`card-back card-back--${def.type}${density}`}>
      <div className="card-back__head">
        <span className="card-back__cost">{def.cost}</span>
        <span className="card-back__name">{def.name}</span>
        <span className="card-back__type">{def.type}</span>
      </div>
      <p className="card-back__detail">{body}</p>
      {def.listener && <p className="card-back__listener">Rider: {def.listener.text}</p>}
      {terms.length > 0 && (
        <p className="card-back__terms">
          {terms.map(term => (
            <span key={term.key} className="card-back__termwrap">
              <button
                type="button"
                className="card-back__term"
                aria-expanded={openTerm === term.key}
                onClick={event => {
                  event.stopPropagation();
                  setOpenTerm(current => (current === term.key ? null : term.key));
                }}
                onPointerDown={event => event.stopPropagation()}
              >
                {term.label}
              </button>
              <span role="tooltip" className="card-back__termtip">
                {term.text}
              </span>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
