import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { CARDS, CARD_IDS } from '../shared/cards';
import { CLASS_CARDS, CLASSES, CLASS_IDS } from '../shared/classes';
import { REACTIONS } from '../shared/procs';
import type { CardTag, ReactionMark } from '../shared/procs';
import type { CardId, CardType, ClassId } from '../shared/types';

import { CardView } from './cards';
import { CLASS_ICON_SVG } from './classIcons';
import { RulesBlock } from './rules';

const TYPE_ORDER: CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

const TYPE_LABELS: Record<CardType, string> = {
  attack: 'Attacks',
  skill: 'Skills',
  power: 'Powers',
  aside: 'Asides',
  instant: 'Instants',
};

const CLASSES_KEY = 'classes';
const SYNERGY_KEY = 'synergies';

const TAG_LABELS: Record<CardTag, string> = {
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

const titleCase = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/** What has to be sitting on the enemy for a reaction to fire. */
function markRequirement(mark: ReactionMark): string {
  if (mark.kind === 'ward') return 'a ward of theirs';
  if (mark.kind === 'status') return `${titleCase(mark.status)} on their seat`;
  return `a ${TAG_LABELS[mark.tag]} mark on their seat`;
}
const typeKey = (type: CardType) => `type-${type}`;
const classKey = (classId: ClassId) => `class-${classId}`;
const sectionDomId = (key: string) => `cards-lib-${key}`;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`cards-lib__chevron${open ? ' cards-lib__chevron--open' : ''}`}
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      <path
        d="M4 2l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface CollapseHeadingProps {
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  icon?: ReactNode;
  small?: boolean;
}

function CollapseHeading({ label, count, open, onToggle, icon, small = false }: CollapseHeadingProps) {
  return (
    <button
      type="button"
      className={small ? 'cards-lib__class-heading' : 'cards-lib__heading'}
      aria-expanded={open}
      onClick={onToggle}
    >
      <Chevron open={open} />
      {icon}
      <span className="cards-lib__heading-label">{label}</span>
      <span className={small ? 'cards-lib__class-count' : 'cards-lib__count'}>{count}</span>
    </button>
  );
}

interface NavLinkProps {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}

function NavLink({ label, count, active, onClick }: NavLinkProps) {
  return (
    <button
      type="button"
      className={`cards-lib__nav-link${active ? ' cards-lib__nav-link--active' : ''}`}
      aria-current={active ? 'true' : undefined}
      onClick={onClick}
    >
      <span className="cards-lib__nav-label">{label}</span>
      <span className="cards-lib__nav-count">{count}</span>
    </button>
  );
}

/** The full card library: every card by type, then every class's arsenal. */
export function Library() {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const [pendingJump, setPendingJump] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const typeSections = TYPE_ORDER.map(type => ({
    type,
    ids: CARD_IDS.filter(id => CARDS[id].type === type),
  }));
  const classSections = CLASS_IDS.map(classId => ({ classId, ids: CLASS_CARDS[classId] }));
  const classCardCount = classSections.reduce((count, section) => count + section.ids.length, 0);

  const toggle = (key: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const jumpTo = (key: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      next.delete(key);
      if (key.startsWith('class-')) next.delete(CLASSES_KEY);
      return next;
    });
    setPendingJump(key);
  };

  // Scroll after the target has been expanded and rendered.
  useEffect(() => {
    if (!pendingJump) return;
    document.getElementById(sectionDomId(pendingJump))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setPendingJump(null);
  }, [pendingJump]);

  // Highlight the category currently at the top of the scroll container.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let scroller: HTMLElement | null = root.parentElement;
    while (scroller) {
      const overflowY = getComputedStyle(scroller).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') break;
      scroller = scroller.parentElement;
    }
    const target: EventTarget = scroller ?? window;
    const keys = [...TYPE_ORDER.map(typeKey), CLASSES_KEY, ...CLASS_IDS.map(classKey), SYNERGY_KEY];
    const update = () => {
      let current: string | null = null;
      for (const key of keys) {
        const el = document.getElementById(sectionDomId(key));
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 140) current = key;
        else break;
      }
      setActiveKey(current);
    };
    update();
    target.addEventListener('scroll', update, { passive: true });
    return () => target.removeEventListener('scroll', update);
  }, [collapsed]);

  const [flippedId, setFlippedId] = useState<CardId | null>(null);
  const cardItem = (id: CardId) => {
    const def = CARDS[id];
    const flipped = flippedId === id;
    return (
      <div key={id} className={`cards-lib__item${flipped ? ' is-flipped' : ''}`}>
        <CardView cardId={id} flipped={flipped} label={`${def.name} (${def.cost} energy): ${def.text}`} />
        <div className="cards-lib__meta">
          <span className="cards-lib__cost">{def.cost} energy</span>
          <span>{def.text}</span>
          <button
            type="button"
            className="cards-lib__flip"
            aria-pressed={flipped}
            title={flipped ? 'Show the card face' : 'Show the details on the card’s back'}
            onClick={() => setFlippedId(prev => (prev === id ? null : id))}
          >
            {flipped ? 'Front' : 'Details'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="cards-lib" ref={rootRef}>
      <aside className="cards-lib__nav" aria-label="Library overview">
        <div className="cards-lib__nav-title">Overview</div>
        <ul className="cards-lib__nav-list">
          {typeSections.map(({ type, ids }) => (
            <li key={type}>
              <NavLink
                label={TYPE_LABELS[type]}
                count={ids.length}
                active={activeKey === typeKey(type)}
                onClick={() => jumpTo(typeKey(type))}
              />
            </li>
          ))}
          <li>
            <NavLink
              label="Class cards"
              count={classCardCount}
              active={activeKey === CLASSES_KEY}
              onClick={() => jumpTo(CLASSES_KEY)}
            />
            <ul className="cards-lib__nav-sublist">
              {classSections.map(({ classId, ids }) => (
                <li key={classId}>
                  <NavLink
                    label={CLASSES[classId].name}
                    count={ids.length}
                    active={activeKey === classKey(classId)}
                    onClick={() => jumpTo(classKey(classId))}
                  />
                </li>
              ))}
            </ul>
          </li>
          <li>
            <NavLink
              label="Synergies"
              count={REACTIONS.length}
              active={activeKey === SYNERGY_KEY}
              onClick={() => jumpTo(SYNERGY_KEY)}
            />
          </li>
        </ul>
      </aside>

      <div className="cards-lib__content">
        <section className="home-panel">
          <h2 className="home-panel__title">Card library</h2>
          <p className="home-panel__sub">
            Cards are grouped by type, then by class. Every mode draws from the 150-card global pool plus
            the 48 class cards.
          </p>
          <RulesBlock />
        </section>

        {typeSections.map(({ type, ids }) => {
          const key = typeKey(type);
          const open = !collapsed.has(key);
          return (
            <section key={type} id={sectionDomId(key)} className="cards-lib__section" aria-label={TYPE_LABELS[type]}>
              <CollapseHeading
                label={TYPE_LABELS[type]}
                count={ids.length}
                open={open}
                onToggle={() => toggle(key)}
              />
              {open && <div className="cards-lib__grid">{ids.map(cardItem)}</div>}
            </section>
          );
        })}

        <section
          id={sectionDomId(CLASSES_KEY)}
          className="cards-lib__section cards-lib__classes"
          aria-label="Class cards"
        >
          <CollapseHeading
            label="Class cards"
            count={classCardCount}
            open={!collapsed.has(CLASSES_KEY)}
            onToggle={() => toggle(CLASSES_KEY)}
          />
          {!collapsed.has(CLASSES_KEY) &&
            classSections.map(({ classId, ids }) => {
              const key = classKey(classId);
              const open = !collapsed.has(key);
              return (
                <div key={classId} id={sectionDomId(key)} className="cards-lib__class">
                  <CollapseHeading
                    small
                    label={CLASSES[classId].name}
                    count={ids.length}
                    open={open}
                    onToggle={() => toggle(key)}
                    icon={
                      <span
                        className="cards-lib__class-icon"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[classId] }}
                      />
                    }
                  />
                  {open && (
                    <>
                      <p className="cards-lib__class-passive">{CLASSES[classId].passive}</p>
                      <p className="cards-lib__class-numbers">{CLASSES[classId].numbers}</p>
                      <div className="cards-lib__grid">{ids.map(cardItem)}</div>
                    </>
                  )}
                </div>
              );
            })}
        </section>

        <section
          id={sectionDomId(SYNERGY_KEY)}
          className="cards-lib__section"
          aria-label="Synergies"
        >
          <CollapseHeading
            label="Synergies"
            count={REACTIONS.length}
            open={!collapsed.has(SYNERGY_KEY)}
            onToggle={() => toggle(SYNERGY_KEY)}
          />
          {!collapsed.has(SYNERGY_KEY) && (
            <>
              <p className="cards-lib__synergy-lead">
                A synergy needs two halves: a card carrying its tag, and a mark already sitting on the seat it
                hits. Playing the card consumes the mark, so each one fires once per mark.
              </p>
              <div className="cards-lib__synergies">
                {REACTIONS.map(reaction => (
                  <article key={reaction.id} className="synergy">
                    <h3 className="synergy__name">{reaction.name}</h3>
                    <p className="synergy__needs">
                      Your <b>{TAG_LABELS[reaction.trigger]}</b> card + {markRequirement(reaction.mark)}
                    </p>
                    <p className="synergy__text">{reaction.text}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
