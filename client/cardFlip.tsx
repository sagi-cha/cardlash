import { useRef, useState } from 'react';

import { CARDS } from '../shared/cards';
import type { CardId } from '../shared/types';
import { effectsOnCard } from './glossary';

/**
 * The back of a card: the long explanation a face cannot fit, the rider a power or
 * aside fires, and a chip per rules word the card's own text leans on — so a card
 * that applies Bleed says what Bleed does. Tag and combo data live in the Library
 * instead of on every card.
 */

/** Terms spelled out on a back; the rest are in the Library legend. */
const MAX_TERMS = 3;

export function CardBackContent({ cardId }: { cardId: CardId }) {
  const def = CARDS[cardId];
  const terms = effectsOnCard(cardId).slice(0, MAX_TERMS);
  const body = def.detail ?? def.text;
  const weight = body.length + (def.listener ? 40 : 0) + terms.length * 12;
  const density = weight > 200 ? ' is-dense' : weight > 155 ? ' is-tight' : '';
  // A mouse reads a definition by resting on its chip, a finger by tapping it.
  // The two must not share a toggle: a click would close what the hover just opened.
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const pointerKind = useRef('mouse');
  const open = terms.find(term => term.key === openTerm);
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
            <button
              key={term.key}
              type="button"
              tabIndex={-1}
              className="card-back__term"
              aria-expanded={openTerm === term.key}
              onPointerDown={event => {
                event.stopPropagation();
                pointerKind.current = event.pointerType || 'mouse';
              }}
              onPointerEnter={event => {
                if (event.pointerType === 'mouse') setOpenTerm(term.key);
              }}
              onPointerLeave={event => {
                if (event.pointerType === 'mouse') {
                  setOpenTerm(current => (current === term.key ? null : current));
                }
              }}
              onClick={event => {
                event.stopPropagation();
                if (pointerKind.current !== 'mouse') {
                  setOpenTerm(current => (current === term.key ? null : term.key));
                }
              }}
              onKeyDown={event => event.stopPropagation()}
            >
              {term.label}
            </button>
          ))}
        </p>
      )}
      {open && (
        <p className="card-back__caption">
          <b>{open.label}</b> — {open.text}
        </p>
      )}
    </div>
  );
}
