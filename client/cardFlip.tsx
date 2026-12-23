import { CARDS } from '../shared/cards';
import { REACTIONS } from '../shared/procs';
import type { CardId } from '../shared/types';

/**
 * The back of a card: the same rules text with room to breathe, plus the things a
 * card face cannot fit — the long explanation, its tags, the combos those tags can
 * set off, and its headline numbers. Shown on hover/focus, and on demand in the
 * Library and the draft.
 */

const TAG_LABEL: Record<string, string> = {
  steel: 'Steel',
  fire: 'Fire',
  poison: 'Poison',
  bleed: 'Bleed',
  frost: 'Frost',
  arcane: 'Arcane',
  ward: 'Ward',
  heal: 'Heal',
  draw: 'Draw',
  energy: 'Energy',
};

/** Reactions a card can start, named from its tags and the reaction table. */
function combosFor(cardId: CardId): string[] {
  const def = CARDS[cardId];
  if (!def.tags?.length) return [];
  const out: string[] = [];
  for (const tag of def.tags) {
    for (const reaction of REACTIONS) {
      if (reaction.trigger === tag) out.push(`${reaction.name} — ${reaction.text}`);
    }
  }
  return [...new Set(out)];
}

export function CardBackContent({ cardId }: { cardId: CardId }) {
  const def = CARDS[cardId];
  const combos = combosFor(cardId);
  return (
    <div className={`card-back card-back--${def.type}`}>
      <div className="card-back__head">
        <span className="card-back__cost">{def.cost}</span>
        <span className="card-back__name">{def.name}</span>
        <span className="card-back__type">{def.type}</span>
      </div>
      <p className="card-back__text">{def.text}</p>
      {def.detail && <p className="card-back__detail">{def.detail}</p>}
      {def.listener && <p className="card-back__listener">Rider: {def.listener.text}</p>}
      {def.tags?.length ? (
        <p className="card-back__tags">
          {def.tags.map(tag => (
            <span key={tag} className={`card-back__tag card-back__tag--${tag}`}>
              {TAG_LABEL[tag] ?? tag}
            </span>
          ))}
        </p>
      ) : null}
      {combos.length > 0 && (
        <ul className="card-back__combos">
          {combos.map(combo => (
            <li key={combo}>{combo}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
