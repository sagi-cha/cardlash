import { CARDS } from '../shared/cards';
import { REACTIONS } from '../shared/procs';
import type { CardId } from '../shared/types';

/**
 * The back of a card: the long explanation a face cannot fit, plus the things the
 * face has no room for — its tags and the combos those tags can set off. Shown on
 * the back face of the flip, and pinned open by the Library's Details toggle.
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
function combosFor(cardId: CardId): { name: string; text: string }[] {
  const def = CARDS[cardId];
  if (!def.tags?.length) return [];
  const seen = new Map<string, string>();
  for (const tag of def.tags) {
    for (const reaction of REACTIONS) {
      if (reaction.trigger === tag) seen.set(reaction.name, reaction.text);
    }
  }
  return [...seen].map(([name, text]) => ({ name, text }));
}

/** Rough lockup cost of each line of a card's back, in characters. */
const LINE_CHARS = 34;
/** Combo chips shown before the rest fold into a "+N" chip. */
const MAX_COMBOS = 4;

export function CardBackContent({ cardId }: { cardId: CardId }) {
  const def = CARDS[cardId];
  const combos = combosFor(cardId);
  const body = def.detail ?? def.text;
  const lines =
    Math.ceil((body?.length ?? 0) / LINE_CHARS) +
    (def.listener ? Math.ceil(def.listener.text.length / LINE_CHARS) : 0) +
    (def.tags?.length ? 1 : 0) +
    Math.ceil(combos.length / 3);
  const dense = lines > 11 ? ' is-dense' : lines > 7 ? ' is-tight' : '';
  return (
    <div className={`card-back card-back--${def.type}${dense}`}>
      <div className="card-back__head">
        <span className="card-back__cost">{def.cost}</span>
        <span className="card-back__name">{def.name}</span>
        <span className="card-back__type">{def.type}</span>
      </div>
      <p className="card-back__detail">{body}</p>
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
        <p className="card-back__combos">
          {combos.slice(0, MAX_COMBOS).map(combo => (
            <span key={combo.name} className="card-back__combo" title={`${combo.name}: ${combo.text}`}>
              {combo.name}
            </span>
          ))}
          {combos.length > MAX_COMBOS && (
            <span
              className="card-back__combo card-back__combo--more"
              title={combos.slice(MAX_COMBOS).map(combo => `${combo.name}: ${combo.text}`).join('\n')}
            >
              +{combos.length - MAX_COMBOS}
            </span>
          )}
        </p>
      )}
    </div>
  );
}
