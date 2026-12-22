import { CARDS, CARD_IDS } from '../shared/cards';
import { CLASS_CARDS, CLASSES, CLASS_IDS } from '../shared/classes';
import type { CardId, CardType } from '../shared/types';

import { CardView } from './cards';
import { CLASS_ICON_SVG } from './classIcons';

const TYPE_ORDER: CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

const TYPE_LABELS: Record<CardType, string> = {
  attack: 'Attacks',
  skill: 'Skills',
  power: 'Powers',
  aside: 'Asides',
  instant: 'Instants',
};

/** The full card library: every card by type, then every class's arsenal. */
export function Library() {
  const cardItem = (id: CardId) => {
    const def = CARDS[id];
    return (
      <div key={id} className="cards-lib__item">
        <CardView cardId={id} label={`${def.name} (${def.cost} energy): ${def.text}`} />
        <div className="cards-lib__meta">
          <span className="cards-lib__cost">{def.cost} energy</span>
          <span>{def.text}</span>
        </div>
      </div>
    );
  };
  return (
    <div className="cards-lib">
      <section className="home-panel">
        <h2 className="home-panel__title">Card library</h2>
        <p className="home-panel__sub">
          Cards are grouped by type, then by class. Every mode draws from the 150-card global pool plus the
          48 class cards.
        </p>
        <div className="cards-lib__rules">
          <span><b>Energy</b> refills to 4 each turn; bonus energy stacks above the cap.</span>
          <span><b>Wards</b> soak damage and stay on the table until destroyed.</span>
          <span><b>Queue</b> cards on the mat, then End Turn to resolve them left to right.</span>
          <span><b>Instants</b> resolve immediately when played.</span>
          <span><b>Round 1</b> is simultaneous: both players lock in, then cards resolve alternating from seat 0.</span>
          <span><b>Asides</b> tick at the start of a player’s turn for their listed rounds.</span>
        </div>
      </section>
      {TYPE_ORDER.map(type => {
        const ids = CARD_IDS.filter(id => CARDS[id].type === type);
        return (
          <section key={type} className="cards-lib__section">
            <h3 className="cards-lib__heading">
              {TYPE_LABELS[type]} <span>{ids.length}</span>
            </h3>
            <div className="cards-lib__grid">{ids.map(cardItem)}</div>
          </section>
        );
      })}
      <section className="cards-lib__section cards-lib__classes" aria-label="Class cards">
        <h3 className="cards-lib__heading">
          Class cards <span>{CLASS_IDS.reduce((count, id) => count + CLASS_CARDS[id].length, 0)}</span>
        </h3>
        {CLASS_IDS.map(classId => (
          <div key={classId} className="cards-lib__class">
            <h4 className="cards-lib__class-heading">
              <span
                className="cards-lib__class-icon"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[classId] }}
              />
              {CLASSES[classId].name}
              <span className="cards-lib__class-count">{CLASS_CARDS[classId].length}</span>
            </h4>
            <p className="cards-lib__class-passive">{CLASSES[classId].passive}</p>
            <div className="cards-lib__grid">{CLASS_CARDS[classId].map(cardItem)}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
