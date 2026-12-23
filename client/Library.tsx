import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { CARDS, CARD_IDS } from '../shared/cards';
import { CLASS_CARDS, CLASSES, CLASS_IDS } from '../shared/classes';
import type { CardId, CardType, ClassId } from '../shared/types';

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

const CLASSES_KEY = 'classes';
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
    const keys = [...TYPE_ORDER.map(typeKey), CLASSES_KEY, ...CLASS_IDS.map(classKey)];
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
        </ul>
      </aside>

      <div className="cards-lib__content">
        <section className="home-panel">
          <h2 className="home-panel__title">Card library</h2>
          <p className="home-panel__sub">
            Cards are grouped by type, then by class. Every mode draws from the 150-card global pool plus
            the 48 class cards.
          </p>
          <div className="cards-lib__rules">
            <span><b>Energy</b> refills to 4 each turn; bonus energy stacks above the cap.</span>
            <span><b>Wards</b> soak damage and stay on the table until destroyed; the oldest ward is the one left first.</span>
            <span><b>Queue</b> cards on the mat, then End Turn to resolve them left to right.</span>
            <span><b>Instants</b> resolve immediately when played.</span>
            <span><b>Round 1</b> is simultaneous: both players lock in, then cards resolve alternating from seat 0.</span>
            <span><b>Asides</b> sit beside a player and tick at the start of their turn for the listed rounds.</span>
            <span><b>Powers</b> stay in play and trigger whenever their text says so.</span>
            <span><b>Marks</b> are tags left on a seat. Playing a card with a matching tag consumes the mark and fires a combo.</span>
            <span><b>Combos</b> are named after their pair, e.g. <b>Fire + Poison</b>; hover the chip on the table for the effect.</span>
            <span><b>Poison</b> deals its damage at the victim’s turn start, ignoring wards.</span>
            <span><b>Strength</b> adds +1 damage per attack hit per stack; <b>Vulnerable</b> takes 50% more, <b>Weak</b> deals 50% less. Each fades by 1 per round.</span>
            <span><b>Bleed</b>: lose HP equal to stacks at your turn end, then lose 1 stack.</span>
          </div>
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
                      <div className="cards-lib__grid">{ids.map(cardItem)}</div>
                    </>
                  )}
                </div>
              );
            })}
        </section>
      </div>
    </div>
  );
}
