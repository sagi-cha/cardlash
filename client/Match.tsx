import { useEffect, useRef, useState, type CSSProperties, type FocusEvent as ReactFocusEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefCallback } from 'react';
import { CARDS, wardTotal } from '../shared/cards';
import { REACTIONS } from '../shared/procs';
import { canAffordByOverspend, CLASSES, classDiscount } from '../shared/classes';
import { ARENA_COLLAPSE_ROUND, MODE_INFO } from '../shared/modes';
import { asideKindLabel, queuedAsideEffect, queuedAsideHolderSeat, queuedAsideSourceCardId } from '../shared/view';
import type { ClockStateMessage, MatchDeckSummary } from '../shared/competitive';
import type { CardId, GameSnapshot, MatchEndReason, PlayerIndex, PlayerView } from '../shared/types';
import type { ArenaDom } from './arenaDom';
import { buildCardEl } from './cardDom';
import { CLASS_ICON_SVG } from './classIcons';
import { CardView, SvgDefs } from './cards';
import { forecastQueue, forecastStateFromSnapshot, forecastWithCard } from './forecast';
import { predictReactions, previewQueueResolution, type ReactionForecast } from '../shared/engine';
import {
  ASIDE_MAT_FOE,
  ASIDE_MAT_SELF,
  ASIDE_STEP,
  ASIDE_W,
  QUEUE_W,
  denyCard,
  handFan,
  pointInRect,
  pointerToStage,
  rectInStage,
} from './fx';
import { formatLog, LogIcon } from './log';
import { RulesPanel } from './rules';
import type { ConnectionStatus } from './net';
import { formatDuration } from './time';

interface MatchProps {
  snapshot: GameSnapshot;
  dom: ArenaDom;
  busy: boolean;
  connection: ConnectionStatus;
  presence: { connected: [boolean, boolean]; graceDeadline: number | null } | null;
  /** Per-seat match clocks in clocked modes; absent in matches that use the turn timer. */
  clock?: ClockStateMessage | null;
  /** Both played decks in custom-deck matches, so either player can inspect them. */
  decks?: MatchDeckSummary[];
  rematch?: { offered: boolean; accepted: boolean };
  onRematch?: () => void;
  onRequeue?: () => void;
  onPlace: (uid: string) => boolean;
  onUnplace: (uid: string) => void;
  onMoveQueued: (uid: string, toIndex: number) => void;
  onMulligan?: (cardUids: string[]) => void;
  onEndTurn: () => void;
  onSurrender: () => void;
  onLeave: () => void;
  onPauseBot?: () => void;
  onResumeBot?: () => void;
  /** Corner trigger for the bug reporter, placed under the system buttons. */
  bugButton?: ReactNode;
}

const MAX_MANA_PIPS = 12;
/** A match clock turns red below this many milliseconds. */
const LOW_CLOCK_MS = 30_000;

function endTextFor(reason: MatchEndReason | null, won: boolean, winnerName: string, loserName: string): string {
  switch (reason) {
    case 'surrender':
      return won ? `${loserName} surrenders. The arena is yours.` : `You surrendered the arena to ${winnerName}.`;
    case 'forfeit':
      return won ? `${loserName} forfeited the duel. The arena is yours.` : `You forfeited the duel to ${winnerName}.`;
    case 'timeout':
      if (!winnerName) return 'The match clock ran out.';
      return won
        ? `${loserName}'s clock ran out. The arena is yours.`
        : `Your clock ran out. ${winnerName} claims the arena.`;
    default:
      return won ? `${loserName} falls. The arena is yours.` : `${winnerName} claims the arena.`;
  }
}

/**
 * Display-only interpolation between clockState messages. The server clock is
 * authoritative; this only smooths the countdown until the next message arrives.
 */
function useClockDisplay(clock: ClockStateMessage | null | undefined, me: PlayerIndex, live: boolean) {
  const [elapsed, setElapsed] = useState(0);
  const running = live ? (clock?.running ?? null) : null;
  useEffect(() => {
    setElapsed(0);
    if (running == null) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => window.clearInterval(id);
  }, [running, clock]);
  if (!clock) return null;
  const ticked = live ? elapsed : 0;
  return {
    yourMs: Math.max(0, clock.yourMs - (running === me ? ticked : 0)),
    oppMs: Math.max(0, clock.oppMs - (running != null && running !== me ? ticked : 0)),
    running,
  };
}

function MatchClocks({
  clock,
  me,
  names,
}: {
  clock: { yourMs: number; oppMs: number; running: PlayerIndex | null };
  me: PlayerIndex;
  names: [string, string];
}) {
  const foeSeat: PlayerIndex = me === 0 ? 1 : 0;
  const entries: Array<{ seat: PlayerIndex; label: string; ms: number }> = [
    { seat: foeSeat, label: names[foeSeat], ms: clock.oppMs },
    { seat: me, label: 'You', ms: clock.yourMs },
  ];
  return (
    <span className="match-clocks" role="group" aria-label="Match clocks">
      {entries.map(({ seat, label, ms }) => {
        const time = formatDuration(ms, 'ceil');
        return (
          <span
            key={seat}
            className={`match-clock${clock.running === seat ? ' is-running' : ''}${ms < LOW_CLOCK_MS ? ' is-low' : ''}`}
          >
            <span className="match-clock__dot" aria-hidden="true" />
            <span className="match-clock__who">{label}</span>
            <span className="match-clock__time" role="timer" aria-label={`${label} clock: ${time} remaining`}>
              {time}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function VsStats({ view }: { view: PlayerView }) {
  return (
    <p className="vs-intro__stats">
      {view.winsRank != null ? (
        <>
          LEADERBOARD #{view.winsRank}
          <span>
            {' '}
            · {view.wins} {view.wins === 1 ? 'WIN' : 'WINS'}
          </span>
        </>
      ) : (
        'UNRANKED'
      )}
    </p>
  );
}

function ManaRow({ view, side, register }: { view: PlayerView; side: 'self' | 'foe'; register: RefCallback<HTMLDivElement> }) {
  const overspent = view.energy < 0;
  const pips = Math.min(Math.max(view.maxEnergy, view.energy), MAX_MANA_PIPS);
  const litPips = Math.max(0, Math.min(view.energy, MAX_MANA_PIPS));
  return (
    <div className="mana-row" ref={register}>
      {Array.from({ length: pips }, (_, i) => {
        // Berserker overspend: the last point is drawn as a red pip instead of an empty slot.
        const red = overspent && i === 0;
        const lit = !red && i < litPips;
        const gem = red ? 'red' : lit ? (side === 'foe' ? 'purple' : 'blue') : 'empty';
        return (
          <svg
            key={i}
            className={`mana-gem ${side === 'foe' ? '' : 'blue'} ${lit || red ? '' : 'empty'}`}
            width="20"
            height="20"
            viewBox="0 0 20 18"
            aria-hidden="true"
          >
            <use href={`#gem-${gem}`} />
          </svg>
        );
      })}
      <span className="mana-label">
        {view.energy} / {view.maxEnergy}
      </span>
    </div>
  );
}

function PlayerHudBlock({
  view,
  side,
  register,
  forecast = null,
  turn,
}: {
  view: PlayerView;
  side: 'self' | 'foe';
  /** Duel round, for the arena-collapse chip. */
  turn: number;
  register: {
    hud: RefCallback<HTMLDivElement>;
    hpTrack: RefCallback<HTMLDivElement>;
    mana: RefCallback<HTMLDivElement>;
  };
  /** Predicted HP and statuses after my End Turn resolves (null = no queue). */
  forecast?: { hpAfter: number; strength: number; vuln: number; weak: number } | null;
}) {
  const [classOpen, setClassOpen] = useState(false);
  const classBadgeRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!classOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!classBadgeRef.current?.contains(event.target as Node)) setClassOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setClassOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [classOpen]);
  const asideListeners = view.asides.filter(a => CARDS[a.cardId].listener);
  const hpAfter = forecast?.hpAfter ?? null;
  const forecastLoss = hpAfter == null ? 0 : Math.max(0, view.hp - hpAfter);
  const forecastGain = hpAfter == null ? 0 : Math.max(0, hpAfter - view.hp);
  const strength = forecast?.strength ?? view.strength;
  const vuln = forecast?.vuln ?? view.vuln;
  const weak = forecast?.weak ?? view.weak;
  const shieldTotal = wardTotal(view.wards);
  // Arena collapse: positive = damage taken this round, negative = rounds until it starts.
  const collapse =
    turn > ARENA_COLLAPSE_ROUND
      ? 2 * (turn - ARENA_COLLAPSE_ROUND)
      : turn > ARENA_COLLAPSE_ROUND - 3
        ? -(ARENA_COLLAPSE_ROUND + 1 - turn)
        : null;
  // The track represents hp + shield once shield would overflow maxHp, so both
  // segments stay visible (e.g. 30 HP + 10 shield on an 80 max-HP pool).
  const barMax = Math.max(view.maxHp, view.hp + shieldTotal);
  const hpPct = Math.max(0, (view.hp / barMax) * 100);
  const shieldPct = (shieldTotal / barMax) * 100;
  const hasForecast = hpAfter != null && forecastLoss + forecastGain > 0;
  return (
    <>
      <div className="player-hud" ref={register.hud}>
        <div className="avatar-placeholder">
          <div className={`avatar-placeholder-inner ${side === 'foe' ? 'opp' : 'ally'}`}>
            <div className="avatar-placeholder-ring" />
            {view.avatarUrl ? (
              <img className="avatar-img" src={view.avatarUrl} alt="" />
            ) : (
              <svg width="46" height="46" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <circle
                  cx="24"
                  cy="17"
                  r="8"
                  fill={side === 'foe' ? 'rgba(225, 160, 168, 0.24)' : 'rgba(145, 210, 255, 0.24)'}
                  stroke={side === 'foe' ? 'rgba(255, 190, 195, 0.45)' : 'rgba(180, 230, 255, 0.45)'}
                  strokeWidth="1.8"
                />
                <path
                  d="M9 40c1.8-7.5 7.5-11 15-11s13.2 3.5 15 11"
                  fill="none"
                  stroke={side === 'foe' ? 'rgba(225, 160, 168, 0.18)' : 'rgba(145, 210, 255, 0.18)'}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
          {view.classId && (
            <div className={`class-badge-wrap class-badge-wrap--${side}${classOpen ? ' is-open' : ''}`} ref={classBadgeRef}>
              <button
                type="button"
                className="class-badge"
                aria-label={`${CLASSES[view.classId].name} class. ${CLASSES[view.classId].passive}`}
                aria-expanded={classOpen}
                onClick={() => setClassOpen(open => !open)}
              >
                <span
                  className="class-badge__icon"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[view.classId] }}
                />
              </button>
              <div className="class-popover" role="tooltip">
                <span className="class-popover__head">
                  <span className="class-popover__name">{CLASSES[view.classId].name}</span>
                  <span className="class-popover__title">{CLASSES[view.classId].title}</span>
                </span>
                <span className="class-popover__passive">{CLASSES[view.classId].passive}</span>
                <span className="class-popover__numbers">{CLASSES[view.classId].numbers}</span>
              </div>
            </div>
          )}
        </div>
        <div className="hud-stats">
          <div className="char-name">{view.name}</div>
          {(weak > 0 || vuln > 0 || strength > 0 || view.nextAttackBonus > 0 || view.nextAttackVuln > 0 || view.bloodPact > 0 || view.bulwark > 0 || view.ironSkin > 0 || view.bleed > 0 || view.listeners.length > 0 || asideListeners.length > 0 || collapse !== null) && (
            <div className="char-status" aria-label="Status effects">
              {weak > 0 && <span className="status-chip status-chip--weak" title="Weak: damage you deal is halved (rounded down), added after Strength and before Vulnerable. Loses 1 stack per round, starting a full round after it was applied.">{weak} Weak</span>}
              {vuln > 0 && <span className="status-chip status-chip--vuln" title="Vulnerable: damage you take is 50% higher (rounded down), combos and aside ticks included. Bleed, thorns and the arena collapse ignore it. Loses 1 stack per round, starting a full round after it was applied.">{vuln} Vulnerable</span>}
              {strength > 0 && <span className="status-chip status-chip--str" title="Strength: +1 damage per stack to every hit you deal, added before Weak and Vulnerable. Loses 1 stack per round, starting a full round after it was gained.">{strength} Strength</span>}
              {view.nextAttackBonus > 0 && <span className="status-chip status-chip--str" title="Your next Attack card this turn deals this much more damage. It is spent on that Attack even if a ward soaks it, and clears at the end of your turn.">Next attack +{view.nextAttackBonus}</span>}
              {view.nextAttackVuln > 0 && <span className="status-chip status-chip--str" title="Your next Attack card this turn also applies 1 Vulnerable. It is spent on that Attack even if a ward soaks it, and clears at the end of your turn.">Next attack +{view.nextAttackVuln} Vulnerable</span>}
              {view.bleed > 0 && <span className="status-chip status-chip--vuln" title="Bleed: at the end of your turn you lose HP equal to the stacks — wards stop nothing — then 1 stack wears off. Fire, Arcane and Poison combos can consume the stacks instead.">{view.bleed} Bleed</span>}
              {view.bloodPact > 0 && <span className="status-chip status-chip--vuln" title={`Blood Pact: at the start of each of your turns, lose ${2 * view.bloodPact} HP and gain ${view.bloodPact} Strength. Never expires.`}>Blood Pact ×{view.bloodPact}</span>}
              {view.bulwark > 0 && <span className="status-chip status-chip--str" title={`Bulwark Doctrine: every ward you create has +${view.bulwark} Block — ward cards, Iron Skin and duplicated wards included.`}>Bulwark +{view.bulwark} Block</span>}
              {view.ironSkin > 0 && <span className="status-chip status-chip--str" title="Iron Skin: at the start of each of your turns, leave a 2 Block ward.">Iron Skin</span>}
              {collapse !== null && (
                <span className="status-chip status-chip--vuln" title={`After round ${ARENA_COLLAPSE_ROUND} the arena collapses at the start of every round and deals both duelists 2 more damage each round. It is HP loss, so wards do not absorb it.`}>
                  {collapse > 0 ? `Arena collapse −${collapse} HP` : `Arena collapse in ${-collapse} rounds`}
                </span>
              )}
              {view.listeners.map(l => (
                <span key={l.uid} className="status-chip status-chip--str" title={`${CARDS[l.cardId].listener?.text ?? ''} — ${l.remainingTriggers} of 2 triggers left this turn; at most 4 triggers per turn across all your cards.`}>
                  {CARDS[l.cardId].name} · {l.remainingTriggers}
                </span>
              ))}
              {asideListeners.map(a => (
                <span key={a.uid} className="status-chip status-chip--str" title={`${CARDS[a.cardId].listener?.text ?? ''} — triggers while this aside sits on the table.`}>
                  {CARDS[a.cardId].name}
                </span>
              ))}
            </div>
          )}
          <div className="hp-row">
            <svg className="hp-heart-badge" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <use href="#heart-icon" />
            </svg>
            <div className={`hp-track${hasForecast ? ' has-forecast' : ''}`} ref={register.hpTrack}>
              <div className="hp-fill" style={{ width: `${hpPct}%` }} />
              <div
                className={`hp-shield-fill${shieldTotal > 0 ? '' : ' is-empty'}`}
                style={{ left: `${hpPct}%`, width: `${shieldPct}%` }}
              />
              {forecastLoss > 0 && (
                <div
                  className="hp-forecast"
                  style={{
                    left: `${Math.max(0, ((view.hp - forecastLoss) / barMax) * 100)}%`,
                    width: `${(forecastLoss / barMax) * 100}%`,
                  }}
                />
              )}
              {forecastGain > 0 && (
                <div
                  className="hp-forecast hp-forecast--gain"
                  style={{
                    left: `${Math.min(100, (view.hp / barMax) * 100)}%`,
                    width: `${(forecastGain / barMax) * 100}%`,
                  }}
                />
              )}
              <span className="hp-text">
                <span className="hp-plain">
                  <span data-hp-current>{Math.max(0, view.hp)}</span> <small>/ {view.maxHp} HP</small>
                </span>
                {hasForecast && (
                  <span className="hp-forecast-line">
                    <span className="hp-crossed">{Math.max(0, view.hp)}</span>
                    <span className="hp-arrow">→</span>
                    <span className="hp-after">{Math.max(0, hpAfter)}</span> <small>/ {view.maxHp} HP</small>
                  </span>
                )}
                <span
                  className={`hp-shield-text${shieldTotal > 0 ? '' : ' is-empty'}`}
                  title={
                    shieldTotal > 0
                      ? `${view.wards.length} ward${view.wards.length === 1 ? '' : 's'} holding ${shieldTotal} Block in total. Damage hits the oldest ward first, and leftover Block never carries over.`
                      : 'No wards. Wards are cards on the side of the table that soak damage before HP.'
                  }
                >
                  {shieldTotal > 0 ? `+${shieldTotal} Block` : '+'}
                </span>
              </span>
            </div>
          </div>
          <ManaRow view={view} side={side} register={register.mana} />
        </div>
      </div>
    </>
  );
}

export function Match({
  snapshot,
  dom,
  busy,
  connection,
  presence,
  clock,
  decks,
  rematch,
  onRematch,
  onRequeue,
  onPlace,
  onUnplace,
  onMoveQueued,
  onMulligan,
  onEndTurn,
  onSurrender,
  onLeave,
  onPauseBot,
  onResumeBot,
  bugButton,
}: MatchProps) {
  const me: PlayerIndex = snapshot.you;
  const foeSeat: PlayerIndex = me === 0 ? 1 : 0;
  const myView = snapshot.players[me];
  const foeView = snapshot.players[foeSeat];
  const names: [string, string] = [snapshot.players[0].name, snapshot.players[1].name];
  const over = snapshot.status === 'over';
  const planning = snapshot.planning;
  const myReady = planning && snapshot.ready[me];
  const foeReady = planning && snapshot.ready[foeSeat];
  const paused = snapshot.paused && !over;
  const isBotMatch = foeView.isBot || myView.isBot;
  const myTurn = !over && (planning ? !myReady : snapshot.active === me);
  const canAct = myTurn && !busy && !paused;
  const clockDisplay = useClockDisplay(clock, me, !over && !paused);
  const [showIntro, setShowIntro] = useState(() => snapshot.planning && snapshot.turn === 1);
  const introDismissedRef = useRef(false);

  useEffect(() => {
    if (snapshot.status === 'over') {
      introDismissedRef.current = false;
      return;
    }
    if (snapshot.planning && snapshot.turn === 1 && !introDismissedRef.current) {
      setShowIntro(true);
    }
  }, [snapshot.status, snapshot.planning, snapshot.turn]);

  useEffect(() => {
    if (!showIntro) return;
    const id = window.setTimeout(() => {
      introDismissedRef.current = true;
      setShowIntro(false);
    }, 2500);
    return () => window.clearTimeout(id);
  }, [showIntro]);
  const [confirmSurrender, setConfirmSurrender] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [showEnd, setShowEnd] = useState(false);
  const [hideLog, setHideLog] = useState<boolean>(() => {
    try {
      // Hidden by default; only an explicit earlier "show" choice reopens it.
      return sessionStorage.getItem('cardlash.logHidden') !== '0';
    } catch {
      return true;
    }
  });
  const [enlargedUid, setEnlargedUid] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDecks, setShowDecks] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      // Leaving the duel exits fullscreen automatically.
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  // Keep the screen awake while a match is open; re-acquire when the tab becomes visible again.
  useEffect(() => {
    type Sentinel = { release: () => Promise<void> };
    const wakeLock = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<Sentinel> } })
      .wakeLock;
    if (!wakeLock) return;
    let sentinel: Sentinel | null = null;
    let cancelled = false;
    const acquire = () => {
      wakeLock
        .request('screen')
        .then(lock => {
          if (cancelled) {
            void lock.release().catch(() => undefined);
            return;
          }
          sentinel = lock;
        })
        .catch(() => undefined);
    };
    acquire();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !sentinel) acquire();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      if (sentinel) void sentinel.release().catch(() => undefined);
    };
  }, []);
  const [targetPreviewUid, setTargetPreviewUid] = useState<string | null>(null);
  const [inspectRect, setInspectRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [wardDuplicate, setWardDuplicate] = useState<{
    cardId: CardId;
    pillValue: number;
    rect: { x: number; y: number; w: number; h: number };
  } | null>(null);
  const [discardMode, setDiscardMode] = useState(false);
  const [selectedDiscardUids, setSelectedDiscardUids] = useState<string[]>([]);
  const [hoveredHandUid, setHoveredHandUid] = useState<string | null>(null);
  const toggleEnlarged = (uid: string) =>
    setEnlargedUid(prev => (prev === uid ? null : uid));
  const toggleLog = () => {
    setHideLog(prev => {
      const next = !prev;
      try {
        sessionStorage.setItem('cardlash.logHidden', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };
  const suppressClickRef = useRef(false);

  // Cards physically lying in each side column: resolved asides only (public, face-up).
  // Queued cards, including wards and asides, wait in the middle queue row until End Turn.
  type SideItem = { uid: string; cardId: CardId; amount: number; rounds: number; sourceCardId?: CardId; child?: boolean };
  const foeSideItems: SideItem[] = foeView.asides.map(a => ({
    uid: a.uid,
    cardId: a.cardId,
    amount: a.amount,
    rounds: a.roundsLeft,
    ...(a.sourceCardId ? { sourceCardId: a.sourceCardId } : {}),
    ...(a.child ? { child: true } : {}),
  }));
  const selfSideItems: SideItem[] = myView.asides.map(a => ({
    uid: a.uid,
    cardId: a.cardId,
    amount: a.amount,
    rounds: a.roundsLeft,
    ...(a.sourceCardId ? { sourceCardId: a.sourceCardId } : {}),
    ...(a.child ? { child: true } : {}),
  }));
  const setPeeking = (uid: string, on: boolean) =>
    setEnlargedUid(prev => {
      if (on) return prev === uid ? prev : uid;
      return prev === uid ? null : prev;
    });
  // Base mat-plane homographies (see fx.ts). Extra cards step along
  // the mat depth axis: foe steps down (+Y card space), self steps up.
  const renderSideItems = (items: SideItem[], side: 'foe' | 'self') =>
    items.map((item, i) => (
      <div
        className={`aside-wrap${enlargedUid === item.uid ? ' is-peeking' : ''}${targetAsideUids.has(item.uid) ? ' is-target-highlight' : ''}`}
        key={item.uid}
        style={
          {
            transform: `${side === 'foe' ? ASIDE_MAT_FOE : ASIDE_MAT_SELF} translateY(${side === 'foe' ? i * ASIDE_STEP : -i * ASIDE_STEP}px)`,
            zIndex: side === 'foe' ? i + 1 : items.length - i,
          } as CSSProperties
        }
        onPointerEnter={() => setPeeking(item.uid, true)}
        onPointerLeave={() => setPeeking(item.uid, false)}
        onFocus={() => setPeeking(item.uid, true)}
        onBlur={() => setPeeking(item.uid, false)}
      >
        <CardView
          cardId={item.cardId}
          className={`aside-card${item.child ? ' card--child' : ''}`}
          uid={item.uid}
          style={{ '--card-w': `${ASIDE_W}px` } as CSSProperties}
          pillValue={item.amount}
          label={`${CARDS[item.cardId].name} aside, ${item.rounds} rounds left${targetAsideUids.has(item.uid) ? '; targeted by inspected card' : ''}`}
          back={false}
          onClick={() => toggleEnlarged(item.uid)}
        />
        <span className="aside-rounds" title="Rounds remaining until this aside expires">
          <svg className="aside-rounds__clock" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M8 4.5 V8 L10.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {item.rounds}
        </span>
      </div>
    ));
  // Arena-level upright peek for the hovered/tapped aside (outside the
  // mat-plane wrap so it stays crisp); the flat card underneath dims.
  const peekItem =
    [...foeSideItems.map(i => ({ ...i, side: 'foe' as const })), ...selfSideItems.map(i => ({ ...i, side: 'self' as const }))].find(
      i => i.uid === enlargedUid,
    ) ?? null;

  // Predicted HP after my queued cards resolve (engine-simulated), shown on
  // both bars: damage/loss hatched red on the foe, self-damage on mine,
  // healing as a gain segment.
  // Hidden during round 1: the opponent's queued cards are secret and resolve interleaved.
  const forecast = !over && !planning && myView.queued.length > 0 ? forecastQueue(snapshot) : null;
  // Hovering a card the Berserker can only afford by overspending previews the 2 HP cost on the HP bar.
  const hoveredCard = hoveredHandUid ? myView.hand.find(c => c.uid === hoveredHandUid) : undefined;
  const hoveredDef = hoveredCard ? CARDS[hoveredCard.cardId] : null;
  const hoveredCost = hoveredDef
    ? Math.max(0, hoveredDef.cost - classDiscount(hoveredDef.type, myView.classId, myView.discountCardUid !== null))
    : 0;
  const overspendPreview =
    hoveredDef != null && canAffordByOverspend(myView.classId, hoveredCost, myView.energy, myView.overspendCardUid !== null);
  // Hovering a hand card forecasts the turn as if it were queued last (combo damage included).
  const hoveredForecast = hoveredCard ? forecastWithCard(snapshot, hoveredCard.uid) : null;
  const shownForecast = hoveredForecast ?? forecast;

  /** Ward/aside uids the inspected card will affect at its position in the queue. */
  type DuplicateInfo = { cardId: CardId; pillValue?: number };
  type TargetPreview =
    | { kind: 'wards'; uids: string[]; text: string; duplicate?: DuplicateInfo }
    | { kind: 'aside'; side: 'self' | 'foe'; uids: string[]; text: string; duplicate?: DuplicateInfo }
    | { kind: 'none'; text: string; duplicate?: DuplicateInfo };

  const targetPreviewFor = (cardId: CardId, queueIndex: number | null): TargetPreview | null => {
    const queue = queueIndex == null ? [...myView.queued, { uid: '__hand__', cardId }] : myView.queued;
    const index = queueIndex == null ? myView.queued.length : queueIndex;
    const prefix = myView.queued.slice(0, index);
    const preview = forecastStateFromSnapshot(snapshot, me);
    preview.players[me].queued = prefix.map(c => ({ ...c }));
    const prefixState = previewQueueResolution(preview, me).state;
    const selfNow = prefixState.players[me].wards;
    const foeNow = prefixState.players[foeSeat].wards;

    switch (cardId) {
      case 'pilfer': {
        const ward = foeNow[0];
        return { kind: 'wards', uids: ward ? [ward.uid] : [], text: ward ? `Will steal ${foeView.name}'s ${CARDS[ward.cardId].name} ward (${ward.hp} Block).` : `No enemy ward to steal.` };
      }
      case 'mirrorward': {
        const ward = selfNow[selfNow.length - 1];
        return {
          kind: 'wards',
          uids: ward ? [ward.uid] : [],
          text: ward ? `Will duplicate your newest ward: ${CARDS[ward.cardId].name} (${ward.hp} Block).` : `No ward to duplicate.`,
          ...(ward ? { duplicate: { cardId: ward.cardId, pillValue: ward.hp } } : {}),
        };
      }
      case 'shieldbash': {
        const ward = selfNow[0];
        return {
          kind: 'wards',
          uids: ward ? [ward.uid] : [],
          text: ward
            ? `Will deal damage equal to your oldest ward: ${CARDS[ward.cardId].name} (${ward.hp} Block, capped at 6).`
            : `No ward: Shield Bash deals 0 damage.`,
        };
      }
      case 'reinforce': {
        const ward = selfNow[0];
        return {
          kind: 'wards',
          uids: ward ? [ward.uid] : [],
          text: ward ? `Will add +4 Block to your oldest ward: ${CARDS[ward.cardId].name} (${ward.hp} Block).` : `No ward to reinforce.`,
        };
      }
      case 'siphonward': {
        const ward = foeNow[foeNow.length - 1];
        return {
          kind: 'wards',
          uids: ward ? [ward.uid] : [],
          text: ward
            ? `Will shatter ${foeView.name}'s newest ward: ${CARDS[ward.cardId].name} (${ward.hp} Block) and heal 3 HP.`
            : `No enemy ward to shatter; will heal 3 HP.`,
        };
      }
      case 'cleave': {
        const ward = foeNow[0];
        return { kind: 'wards', uids: ward ? [ward.uid] : [], text: ward ? `After damage, will shatter ${foeView.name}'s oldest ward: ${CARDS[ward.cardId].name}.` : `No enemy ward to shatter.` };
      }
      case 'ruin': {
        return { kind: 'wards', uids: foeNow.map(w => w.uid), text: foeNow.length ? `After damage, will shatter all ${foeNow.length} enemy ward${foeNow.length === 1 ? '' : 's'}.` : `No enemy wards to shatter.` };
      }
      case 'venom':
      case 'regrowth':
      case 'embercurse':
      case 'thornbond':
      case 'warbanner':
      case 'wellspring':
      case 'lingeringfog':
      case 'huntersmark':
      case 'rampartrite':
      case 'sharedpyre':
      case 'timebomb':
      case 'echo': {
        const effect = queuedAsideEffect(queue, index, myView.lastAside);
        if (!effect) return { kind: 'none', text: `Echo has no previous aside effect to repeat.` };
        const side: 'self' | 'foe' = effect.onTarget ? 'foe' : 'self';
        const who = effect.onTarget ? foeView.name : 'you';
        const sourceId = cardId === 'echo' ? queuedAsideSourceCardId(queue, index, myView.lastAside) : null;
        const uids = cardId === 'echo'
          ? [
              ...(effect.onTarget ? foeView.asides : myView.asides).filter(a => a.kind === effect.kind).map(a => a.uid),
              ...myView.queued
                .map((c, i) => ({ c, i }))
                .filter(({ c, i }) => i < index && CARDS[c.cardId].type === 'aside'
                  && queuedAsideHolderSeat(myView.queued, i, me, myView.lastAside) === (effect.onTarget ? foeSeat : me)
                  && queuedAsideEffect(myView.queued, i, myView.lastAside)?.kind === effect.kind)
                .map(({ c }) => c.uid),
            ]
          : [];
        return {
          kind: 'aside',
          side,
          uids,
          text: `${cardId === 'echo' ? 'Echo repeats ' : ''}${asideKindLabel(effect.kind)} will be placed beside ${who} (${effect.amount} for ${effect.rounds} rounds).`,
          ...(cardId === 'echo' && sourceId ? { duplicate: { cardId: sourceId, pillValue: effect.amount } } : {}),
        };
      }
      default:
        return null;
    }
  };

  const activeTargetPreview = targetPreviewUid
    ? (() => {
        const inHand = myView.hand.find(c => c.uid === targetPreviewUid);
        if (inHand) return targetPreviewFor(inHand.cardId, null);
        const qi = myView.queued.findIndex(c => c.uid === targetPreviewUid);
        return qi >= 0 ? targetPreviewFor(myView.queued[qi]!.cardId, qi) : null;
      })()
    : null;

  // Immediate tag reactions a selected card would set off, after the queued prefix resolves.
  const activeCombos: ReactionForecast[] = (() => {
    if (!targetPreviewUid) return [];
    const inHand = myView.hand.find(c => c.uid === targetPreviewUid);
    const qi = myView.queued.findIndex(c => c.uid === targetPreviewUid);
    if (!inHand && qi < 0) return [];
    const draft = forecastStateFromSnapshot(snapshot, me);
    draft.players[me].queued = (inHand ? myView.queued : myView.queued.slice(0, qi)).map(c => ({ ...c }));
    const prefix = previewQueueResolution(draft, me).state;
    return predictReactions(prefix, me, inHand ? inHand.cardId : myView.queued[qi]!.cardId);
  })();

  const targetWardUids = new Set((activeTargetPreview?.kind === 'wards' ? activeTargetPreview.uids : []));
  const targetAsideUids = new Set((activeTargetPreview?.kind === 'aside' ? activeTargetPreview.uids : []));
  const inspectAt = (el: Element | null) => {
    const stage = dom.stage;
    setInspectRect(stage && el ? rectInStage(stage, el) : null);
  };
  const handTargetProps = (uid: string) => ({
    onPointerEnter: (event: ReactPointerEvent<HTMLDivElement>) => {
      setTargetPreviewUid(uid);
      setHoveredHandUid(uid);
      inspectAt(event.currentTarget);
    },
    onPointerLeave: () => {
      setTargetPreviewUid(prev => (prev === uid ? null : prev));
      setHoveredHandUid(prev => (prev === uid ? null : prev));
      setInspectRect(null);
    },
    onFocus: (event: ReactFocusEvent<HTMLDivElement>) => {
      setTargetPreviewUid(uid);
      inspectAt(event.currentTarget);
    },
    onBlur: () => {
      setTargetPreviewUid(prev => (prev === uid ? null : prev));
      setInspectRect(null);
    },
  });
  const activeDuplicate = activeTargetPreview?.duplicate ?? null;
  const duplicatePanelPos = (rect: { x: number; y: number; w: number; h: number }) => {
    const panelW = 156;
    const panelH = 244;
    const placeRight = rect.x + rect.w + 14 + panelW <= 1590;
    const left = placeRight ? rect.x + rect.w + 14 : Math.max(8, rect.x - panelW - 14);
    const top = Math.max(8, Math.min(900 - panelH - 8, rect.y - 8));
    return { left, top };
  };
  const duplicatePanel: { cardId: CardId; pillValue?: number; pos: { left: number; top: number } } | null =
    activeDuplicate && inspectRect
      ? { ...activeDuplicate, pos: duplicatePanelPos(inspectRect) }
      : wardDuplicate
        ? {
            cardId: wardDuplicate.cardId,
            pillValue: wardDuplicate.pillValue,
            pos: duplicatePanelPos(wardDuplicate.rect),
          }
        : null;
  const wardDupProps = (w: { sourceCardId?: CardId; hp: number }) => {
    const sourceCardId = w.sourceCardId;
    if (!sourceCardId) return {};
    const show = (el: Element | null) => {
      const stage = dom.stage;
      if (!stage || !el) return;
      setWardDuplicate({ cardId: sourceCardId, pillValue: w.hp, rect: rectInStage(stage, el) });
    };
    return {
      onPointerEnter: (event: ReactPointerEvent<HTMLDivElement>) => show(event.currentTarget),
      onPointerLeave: () => setWardDuplicate(null),
      onFocus: (event: ReactFocusEvent<HTMLDivElement>) => show(event.currentTarget),
      onBlur: () => setWardDuplicate(null),
    };
  };

  const discardSelected = selectedDiscardUids.filter(uid => myView.hand.some(c => c.uid === uid));
  const canDiscard = canAct && myView.mulligansLeft > 0 && !!onMulligan;
  const toggleDiscardSelection = (uid: string) => {
    setSelectedDiscardUids(prev => (prev.includes(uid) ? prev.filter(u => u !== uid) : [...prev, uid]));
  };
  const confirmDiscard = () => {
    if (discardSelected.length === 0) return;
    onMulligan?.(discardSelected);
    setDiscardMode(false);
    setSelectedDiscardUids([]);
  };
  const cancelDiscard = () => {
    setDiscardMode(false);
    setSelectedDiscardUids([]);
  };

  const wardClass = (prefix: string, uid: string) =>
    `${prefix}ward-card${enlargedUid === uid ? ' is-enlarged' : ''}${targetWardUids.has(uid) ? ' is-target-highlight' : ''}`;

  const asideTargetClass = (side: 'self' | 'foe') =>
    activeTargetPreview?.kind === 'aside' && activeTargetPreview.side === side ? ' is-target-side' : '';

  /**
   * Balatro-style pointer dragging: hand -> mat places, queue -> hand unplaces, queue sideways reorders.
   * The drag is driven by the DOM (a floating clone in `dom.fly`) and must survive React re-renders
   * caused by other players' actions (e.g. an opponent placing a card in round 1), so it never relies
   * on React state staying the same — the source element is captured on pointerdown and the listeners
   * are bound to `window`.
   */
  const beginPointerDrag =
    (kind: 'hand' | 'queue', uid: string, cardId: CardId) =>
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const stage = dom.stage;
      const fly = dom.fly;
      if (!canAct || !stage || !fly) return;
      setTargetPreviewUid(uid);
      const sourceEl = event.currentTarget;
      const startPt = pointerToStage(stage, event.clientX, event.clientY);
      const srcRect = rectInStage(stage, sourceEl);
      setInspectRect(srcRect);
      let clone: HTMLDivElement | null = null;
      let moved = false;

      const onMove = (ev: PointerEvent): void => {
        const pt = pointerToStage(stage, ev.clientX, ev.clientY);
        if (!moved && Math.hypot(pt.x - startPt.x, pt.y - startPt.y) > 7) {
          moved = true;
          clone = buildCardEl(cardId, { className: 'fly-card drag-card' });
          clone.style.setProperty('--card-w', `${srcRect.w}px`);
          clone.style.pointerEvents = 'none';
          fly.appendChild(clone);
          sourceEl.style.opacity = '0.35';
        }
        if (clone) {
          clone.style.left = `${pt.x - srcRect.w / 2}px`;
          clone.style.top = `${pt.y - srcRect.w * 0.7}px`;
          clone.style.transform = 'rotate(-4deg)';
        }
      };

      const onUp = (ev: PointerEvent): void => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        clone?.remove();
        sourceEl.style.opacity = '';
        setTargetPreviewUid(prev => (prev === uid ? null : prev));
        setInspectRect(null);
        if (!moved) return; // plain click handles placement/unplace via onClick
        suppressClickRef.current = true;
        // Clear after the click event that follows this pointerup so a later click is not swallowed.
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
        const pt = pointerToStage(stage, ev.clientX, ev.clientY);
        if (kind === 'hand') {
          if (dom.field && pointInRect(pt, rectInStage(stage, dom.field))) onPlace(uid);
          return;
        }
        if (dom.playerHand && pointInRect(pt, rectInStage(stage, dom.playerHand))) {
          onUnplace(uid);
          return;
        }
        const rowEl = snapshot.planning ? dom.selfRow : dom.queueRow;
        if (!rowEl) return;
        const currentIdx = myView.queued.findIndex(c => c.uid === uid);
        if (currentIdx < 0) return;
        const others = [...rowEl.children].filter(el => el !== sourceEl);
        let idx = 0;
        for (const child of others) {
          const r = rectInStage(stage, child);
          if (pt.x > r.x + r.w / 2) idx += 1;
        }
        if (idx === currentIdx) return;
        onMoveQueued(uid, idx);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    };
  const [nowMs, setNowMs] = useState(() => Date.now());
  const graceDeadline = presence?.graceDeadline ?? null;

  // Ticking countdown while an opponent is in the reconnect grace window.
  useEffect(() => {
    if (graceDeadline == null) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [graceDeadline]);

  // Fixed 1600x900 stage, scaled to fit the viewport.
  useEffect(() => {
    const stage = dom.stage;
    if (!stage) return;
    const rescale = () => {
      const parent = stage.parentElement;
      const width = parent?.clientWidth ?? window.innerWidth;
      const height = parent?.clientHeight ?? window.innerHeight;
      const s = Math.min(width / 1600, height / 900);
      // Stretch the stage to the viewport in stage units so the HUD bars sit on the real edges
      // instead of leaving letterbox bands. The arena is the flexible part and absorbs the extra space.
      stage.style.width = `${Math.max(1600, Math.ceil(width / s))}px`;
      stage.style.height = `${Math.min(Math.max(900, Math.ceil(height / s)), 1000)}px`;
      stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    };
    rescale();
    window.addEventListener('resize', rescale);
    return () => window.removeEventListener('resize', rescale);
  }, [dom]);

  // End overlay appears shortly after the final animation lands.
  useEffect(() => {
    if (!over) {
      setShowEnd(false);
      return;
    }
    const t = window.setTimeout(() => setShowEnd(true), 750);
    return () => window.clearTimeout(t);
  }, [over]);

  // Turn timer driven by the server deadline (offset-corrected), painted straight into the DOM.
  const snapshotReceivedAtRef = useRef(Date.now());
  useEffect(() => {
    snapshotReceivedAtRef.current = Date.now();
  }, [snapshot]);

  useEffect(() => {
    const tick = () => {
      const textEl = dom.timerText;
      if (!textEl) return;
      let remaining = snapshot.turnTimeMs;
      if (paused) {
        remaining = snapshot.pausedRemainingMs ?? remaining;
      } else if (snapshot.deadline != null && !over) {
        const elapsed = Date.now() - snapshotReceivedAtRef.current;
        remaining = Math.max(0, snapshot.deadline - snapshot.serverNow - elapsed);
      }
      const seconds = Math.max(0, Math.ceil(remaining / 1000));
      textEl.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      const timerActive = !paused && (planning || snapshot.active === me);
      dom.timerWrap?.classList.toggle('is-low', !over && !paused && remaining <= 15000 && timerActive);
      dom.timerWrap?.style.setProperty('opacity', over || paused ? '0.55' : timerActive ? '1' : '0.55');
    };
    tick();
    const id = window.setInterval(tick, 150);
    return () => window.clearInterval(id);
  }, [dom, snapshot, over, me, planning, paused]);

  useEffect(() => {
    if (!myTurn) {
      setDiscardMode(false);
      setSelectedDiscardUids([]);
      setTargetPreviewUid(null);
      setInspectRect(null);
      setWardDuplicate(null);
    }
  }, [myTurn]);

  // 'E' ends the turn, like the prototype.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if ((e.key === 'e' || e.key === 'E') && canAct) onEndTurn();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canAct, onEndTurn]);

  const setRef =
    <K extends keyof ArenaDom>(key: K) =>
    (el: ArenaDom[K]) => {
      dom[key] = el;
    };

  const logLines = formatLog(snapshot.log, names, me).slice(-40).reverse();
  const oppStep = foeView.handCount > 1 ? Math.min(12, 28 / (foeView.handCount - 1)) : 0;
  const winnerName = snapshot.winner != null ? names[snapshot.winner] : '';
  const loserName = snapshot.winner != null ? names[snapshot.winner === 0 ? 1 : 0] : '';
  const won = snapshot.winner === me;
  const endText = over ? endTextFor(snapshot.reason, won, winnerName, loserName) : '';
  const oppConnected = presence ? presence.connected[foeSeat] : true;
  const clockOffset = snapshot.serverNow - snapshotReceivedAtRef.current;
  const graceSeconds =
    graceDeadline != null ? Math.max(0, Math.ceil((graceDeadline - (nowMs + clockOffset)) / 1000)) : null;

  return (
    <>
      <SvgDefs />
      <div className="viewport match-viewport">
        <div className="stage" ref={setRef<'stage'>('stage')}>
          <header className="top-bar">
            <svg className="hud-molding hud-molding--top" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,0 L1600,0 L1600,6 L1560,6 L1544,14 L1480,14 L1464,6 L880,6 L860,22 L820,22 L800,38 L780,22 L740,22 L720,6 L136,6 L120,14 L56,14 L40,6 L0,6 Z" fill="#12141b" />
              <path d="M0,6 L40,6 L56,14 L120,14 L136,6 L720,6 L740,22 L780,22 L800,38 L820,22 L860,22 L880,6 L1464,6 L1480,14 L1544,14 L1560,6 L1600,6" fill="none" stroke="rgba(212,162,76,.42)" strokeWidth="1" />
            </svg>
            <svg className="hud-bezel-svg" viewBox="0 0 1600 146" preserveAspectRatio="none" aria-hidden="true">
              <path d="M24,132 L1576,132 L1570,140 L30,140 Z" fill="rgba(10, 12, 24, 0.85)" />
              <line x1="28" y1="140" x2="1572" y2="140" stroke="rgba(196, 158, 78, 0.38)" strokeWidth="1.4" />
              <path
                d="M5,4 L1595,4 L1595,112 L1582,112 L1568,128 L32,128 L18,112 L5,112 Z"
                fill="url(#topPanelFill)"
                stroke="url(#goldStrokeTop)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>

            <PlayerHudBlock
              view={foeView}
              turn={snapshot.turn}
              side="foe"
              forecast={shownForecast ? { hpAfter: shownForecast.foeHpAfter, ...shownForecast.foeStatus } : null}
              register={{
                hud: setRef<'foeHud'>('foeHud'),
                hpTrack: setRef<'foeHpTrack'>('foeHpTrack'),
                mana: setRef<'foeMana'>('foeMana'),
              }}
            />

            <div className="turn-panel">
              <svg width="34" height="40" viewBox="0 0 28 34" fill="none" aria-hidden="true">
                <path d="M4 3h20M4 31h20" stroke="#e2bc67" strokeWidth="2.6" strokeLinecap="round" />
                <path
                  d="M6.5 3v5.5c0 4.2 5 6.8 7.5 8.5-2.5 1.7-7.5 4.3-7.5 8.5V31h15v-5.5c0-4.2-5-6.8-7.5-8.5 2.5-1.7 7.5-4.3 7.5-8.5V3h-15z"
                  stroke="#e2bc67"
                  strokeWidth="1.8"
                  fill="rgba(226, 188, 103, 0.14)"
                />
                <path d="M9.5 7.5h9c0 2.6-2.5 4.8-4.5 5.8-2-1-4.5-3.2-4.5-5.8z" fill="#f6cf73" />
                <path d="M9.5 28.5h9c0-2.6-2.5-4.3-4.5-5.5-2 1.2-4.5 2.9-4.5 5.5z" fill="#f6cf73" />
              </svg>
              <div>
                <div className="turn-main">{planning ? 'Round 1' : `Turn ${snapshot.turn}`}</div>
                <span className={`mode-badge mode-badge--${snapshot.mode}`} title={`Game mode: ${MODE_INFO[snapshot.mode].name}`}>
                  {MODE_INFO[snapshot.mode].name}
                </span>
                <div className="turn-sub">
                  {over
                    ? 'Duel over'
                    : planning
                      ? myReady
                        ? 'Locked in. Waiting for opponent'
                        : foeReady
                          ? 'Opponent ready. Select your cards'
                          : 'Select cards'
                      : myTurn
                        ? 'Your turn'
                        : "Opponent's turn"}
                  {clockDisplay ? (
                    <MatchClocks clock={clockDisplay} me={me} names={names} />
                  ) : (
                    <>
                      <span className="timer-sep">·</span>
                      <span className="timer-wrap" ref={setRef<'timerWrap'>('timerWrap')} title={`Turn timer (${Math.round(snapshot.turnTimeMs / 1000)}s)`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <svg className="hourglass-anim" width="12" height="15" viewBox="0 0 28 34" fill="none" aria-hidden="true">
                          <path d="M4 3h20M4 31h20" stroke="#e2bc67" strokeWidth="2.6" strokeLinecap="round" />
                          <path
                            d="M6.5 3v5.5c0 4.2 5 6.8 7.5 8.5-2.5 1.7-7.5 4.3-7.5 8.5V31h15v-5.5c0-4.2-5-6.8-7.5-8.5 2.5-1.7 7.5-4.3 7.5-8.5V3h-15z"
                            stroke="#e2bc67"
                            strokeWidth="1.8"
                            fill="rgba(226, 188, 103, 0.14)"
                          />
                        </svg>
                        <span id="timerText" className="timer-text" ref={setRef<'timerText'>('timerText')}>
                          2:00
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="top-right">
              {myTurn ? (
                <button className="end-turn-btn end-turn-btn--top" type="button" disabled={!canAct} onClick={onEndTurn}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="#291b04" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-3-6.7" />
                    <polyline points="21 3 21 9 15 9" />
                  </svg>
                  <span>{planning ? 'Lock in' : 'End turn'}</span>
                </button>
              ) : (
                <>
                  <div className="opp-hand">
                <div className="opp-cards" ref={setRef<'oppCards'>('oppCards')}>
                  {Array.from({ length: foeView.handCount }, (_, i) => {
                    const off = i - (foeView.handCount - 1) / 2;
                    return (
                      <div
                        key={i}
                        className="opp-card-back"
                        style={{
                          margin: '0 -6px',
                          zIndex: i,
                          transform: `rotate(${off * oppStep}deg) translateY(${Math.abs(off) * 2.2}px)`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="opp-hand-text">
                  OPPONENT HAND: {foeView.handCount} CARD{foeView.handCount === 1 ? '' : 'S'}
                </div>
                  </div>
                  <div className="v-divider" />
                </>
              )}
              <div className="sys-btns">
                {isBotMatch && !over && (
                  <button
                    className="sys-btn sys-btn--pause"
                    type="button"
                    title="Pause duel"
                    aria-label="Pause duel"
                    disabled={paused}
                    onClick={() => onPauseBot?.()}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="4" width="4.2" height="16" rx="1.2" />
                      <rect x="13.8" y="4" width="4.2" height="16" rx="1.2" />
                    </svg>
                  </button>
                )}
                {decks && decks.length > 0 && (
                  <button
                    className="sys-btn sys-btn--decks"
                    type="button"
                    title="Inspect both decks"
                    aria-label="Inspect both decks"
                    aria-pressed={showDecks}
                    onClick={() => setShowDecks(prev => !prev)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="8" y="3" width="12" height="16" rx="2" />
                      <path d="M16 21H6a2 2 0 0 1-2-2V7" />
                    </svg>
                  </button>
                )}
                <button
                  className="sys-btn sys-btn--fullscreen"
                  type="button"
                  title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  aria-pressed={isFullscreen}
                  onClick={toggleFullscreen}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {isFullscreen ? (
                      <>
                        <path d="M9 4v5H4" />
                        <path d="M15 4v5h5" />
                        <path d="M9 20v-5H4" />
                        <path d="M15 20v-5h5" />
                      </>
                    ) : (
                      <>
                        <path d="M4 9V4h5" />
                        <path d="M20 9V4h-5" />
                        <path d="M4 15v5h5" />
                        <path d="M20 15v5h-5" />
                      </>
                    )}
                  </svg>
                </button>
                <button
                  className="sys-btn sys-btn--help"
                  type="button"
                  title="How to play"
                  aria-label="How to play"
                  aria-pressed={rulesOpen}
                  onClick={() => setRulesOpen(open => !open)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm.1 15.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm2-5.4c-.7.5-1 .9-1 1.6v.5h-1.9v-.7c0-1.2.5-1.9 1.5-2.6.8-.6 1.1-.9 1.1-1.6 0-.7-.5-1.2-1.4-1.2-.8 0-1.4.5-1.5 1.4H8.9c.1-1.9 1.4-3.1 3.4-3.1 2 0 3.3 1.1 3.3 2.8 0 1.2-.6 2-1.5 2.7z" />
                  </svg>
                </button>
                <button
                  className="sys-btn sys-btn--surrender"
                  type="button"
                  title="Surrender the duel"
                  aria-label="Surrender"
                  disabled={over}
                  onClick={() => setConfirmSurrender(true)}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M5 3v18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                    <path d="M5 4c4-2.2 8 2.2 13 0v8c-5 2.2-9-2.2-13 0z" />
                  </svg>
                </button>
                {bugButton}
              </div>
            </div>
          </header>

          <main className="arena">
            <svg className="playmat-svg" viewBox="0 0 1450 560" aria-hidden="true">
              <path d="M22,506 L22,522 Q22,542 44,542 L1406,542 Q1428,542 1428,522 L1428,506 Z" fill="url(#matRim)" stroke="#0a0b10" strokeWidth="2" />
              <path
                d="M126,24 Q130,8 150,8 L1300,8 Q1320,8 1324,24 L1426,502 Q1430,524 1404,524 L46,524 Q20,524 24,502 Z"
                fill="url(#matSurface)"
                stroke="rgba(212, 162, 76, 0.28)"
                strokeWidth="1.5"
              />
              <path
                d="M126,24 Q130,8 150,8 L1300,8 Q1320,8 1324,24 L1426,502 Q1430,524 1404,524 L46,524 Q20,524 24,502 Z"
                fill="url(#matSpotlight)"
              />
              <path
                d="M126,24 Q130,8 150,8 L1300,8 Q1320,8 1324,24 L1426,502 Q1430,524 1404,524 L46,524 Q20,524 24,502 Z"
                fill="url(#matVignette)"
              />
              <path
                d="M 152,58 L 168,52 L 176,34 L 468,34 L 482,24 L 968,24 L 982,34 L 1274,34 L 1282,52 L 1298,58 L 1384,468 L 1368,476 L 1360,494 L 982,494 L 968,504 L 482,504 L 468,494 L 90,494 L 82,476 L 66,468 Z"
                fill="none"
                stroke="rgba(212, 162, 76, 0.5)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <line x1="713" y1="40" x2="713" y2="490" stroke="rgba(212, 162, 76, 0.08)" strokeWidth="1.5" strokeDasharray="7 10" />
              {/* Corner flourishes: true circular arcs (R=60) centered on each
                  virtual corner where the border edges meet (TL 157,34 /
                  TR 1293,34 / BL 60.5,494 / BR 1389.5,494). Endpoints lie on
                  the side and top/bottom border edges. */}
              <g fill="none" stroke="rgba(212, 162, 76, 0.55)" strokeWidth="1.5" strokeLinecap="round">
                <path d="M144.7,92.7 A60,60 0 0 0 217,34" />
                <path d="M1305.3,92.7 A60,60 0 0 1 1233,34" />
                <path d="M72.9,435.3 A60,60 0 0 1 120.5,494" />
                <path d="M1377.1,435.3 A60,60 0 0 0 1329.5,494" />
              </g>
            </svg>

            <aside className={`combat-log${hideLog ? ' is-hidden' : ''}`}>
              <button
                className="log-toggle"
                type="button"
                onClick={toggleLog}
                aria-pressed={hideLog}
                aria-label={hideLog ? 'Show the combat log' : 'Hide the combat log'}
                title={hideLog ? 'Show the combat log' : 'Hide the combat log'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {hideLog ? (
                    <path d="M3 4.5 4.4 3l16.6 16.6-1.4 1.4-3.2-3.2c-1.3.5-2.8.8-4.4.8-7 0-10.3-7-10.3-7 0 0 1.2-2.5 3.7-4.4L3 4.5zm9.9 8.3a3 3 0 0 1-4.2-4.2l4.2 4.2zm3.3 3.3a6.6 6.6 0 0 0 2-1.4l1.3 1.3a9.9 9.9 0 0 1-2.3 1.1zm-.9-5.1-1.4-1.4a3 3 0 0 1-.4 4.2l1.4 1.4a5 5 0 0 0 .4-4.2zM12 5c7 0 10.3 7 10.3 7 0 0-.9 1.9-2.8 3.7l-1.5-1.5c1.4-1.2 2-2.2 2-2.2s-2.4-5-8-5c-1.2 0-2.3.2-3.3.6L7.2 6.1C8.7 5.4 10.3 5 12 5z" />
                  ) : (
                    <path d="M12 5C5 5 1.7 12 1.7 12S5 19 12 19s10.3-7 10.3-7S19 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-6.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
                  )}
                </svg>
              </button>
              <div className="log-items" ref={setRef<'logItems'>('logItems')}>
                {logLines.map(line => (
                  <div key={line.key} className={`log-pill${line.foe ? ' log-pill--foe' : ''}`}>
                    <LogIcon kind={line.icon} />
                    <span>{line.node}</span>
                  </div>
                ))}
              </div>
            </aside>

            <div className="table">
              <div className={`aside-side aside-side--foe${asideTargetClass('foe')}`} ref={setRef<'foeAsides'>('foeAsides')}>
                {renderSideItems(foeSideItems, 'foe')}
              </div>
              <div className="zone zone--foe">
                <div className="row" ref={setRef<'foeWards'>('foeWards')}>
                  {foeView.wards.map(w => (
                    <CardView
                      key={w.uid}
                      cardId={w.cardId}
                      className={`${wardClass('', w.uid)}${w.child ? ' card--child' : ''}`}
                      wardUid={w.uid}
                      pillValue={w.hp}
                      cracks={w.hp >= w.maxHp ? 0 : 0.45 + 0.55 * (1 - w.hp / w.maxHp)}
                      label={`${CARDS[w.cardId].name} ward, ${w.hp} block — click to enlarge${targetWardUids.has(w.uid) ? '; targeted by inspected card' : ''}`}
          back={false}
                      onClick={() => toggleEnlarged(w.uid)}
                      {...wardDupProps(w)}
                    />
                  ))}
                </div>
              </div>
              <div className="field" ref={setRef<'field'>('field')}>
                {planning ? (
                  <div className="queue-rows">
                    <div className="queue-row-group queue-row-group--foe">
                      <span className={`queue-row-label${foeReady ? ' is-ready' : ''}`}>
                        {foeView.name}
                        {foeReady ? ' · READY' : ''}
                      </span>
                      <div className="queue-row-cards" ref={setRef<'foeRow'>('foeRow')}>
                        {Array.from({ length: foeView.queuedCount }, (_, i) => (
                          <div key={i} className="opp-card-back queue-back" />
                        ))}
                      </div>
                    </div>
                    <div className="queue-row-group queue-row-group--self">
                      <span className={`queue-row-label${myReady ? ' is-ready' : ''}`}>
                        YOU
                        {myReady ? ' · READY' : ''}
                      </span>
                      <div className="queue-row-cards" ref={setRef<'selfRow'>('selfRow')}>
                        {myView.queued
                          .map(c => (
                            <CardView
                              key={c.uid}
                              cardId={c.cardId}
                              className={`queue-card${targetPreviewUid === c.uid ? ' is-target-source' : ''}`}
                              uid={c.uid}
                              style={{ '--card-w': '72px' } as CSSProperties}
                              label={`${CARDS[c.cardId].name} placed — tap to take back, drag sideways to reorder`}
                              onPointerDown={beginPointerDrag('queue', c.uid, c.cardId)}
                              {...handTargetProps(c.uid)}
                              onClick={() => {
                                if (suppressClickRef.current) {
                                  suppressClickRef.current = false;
                                  return;
                                }
                                if (canAct) onUnplace(c.uid);
                              }}
                            />
                          ))}
                      </div>
                    </div>
                  </div>
                ) : myView.queuedCount > 0 || foeView.queuedCount > 0 ? (
                  <div className="queue-row" ref={setRef<'queueRow'>('queueRow')}>
                    {myView.queued.length > 0 && myTurn
                      ? myView.queued
                          .map((c, i) => (
                          <CardView
                            key={c.uid}
                            cardId={c.cardId}
                            className={`queue-card${targetPreviewUid === c.uid ? ' is-target-source' : ''}`}
                            uid={c.uid}
                            style={{ '--card-w': `${QUEUE_W}px`, zIndex: i + 1 } as CSSProperties}
                            label={`${CARDS[c.cardId].name} placed — tap to take back, drag sideways to reorder`}
                            onPointerDown={beginPointerDrag('queue', c.uid, c.cardId)}
                            {...handTargetProps(c.uid)}
                            onClick={() => {
                              if (suppressClickRef.current) {
                                suppressClickRef.current = false;
                                return;
                              }
                              if (canAct) onUnplace(c.uid);
                            }}
                          />
                        ))
                      : Array.from({ length: foeView.queuedCount }, (_, i) => (
                          <div key={i} className="opp-card-back queue-back" />
                        ))}
                  </div>
                ) : null}
              </div>
              <div className={`aside-side aside-side--self${asideTargetClass('self')}`} ref={setRef<'selfAsides'>('selfAsides')}>
                {renderSideItems(selfSideItems, 'self')}
              </div>
              {peekItem && (
                <div
                  className={`aside-peek-fixed aside-peek-fixed--${peekItem.side}`}
                  aria-hidden="true"
                >
                  <CardView
                    cardId={peekItem.cardId}
                    className={`aside-card${peekItem.child ? ' card--child' : ''}`}
                    uid={`${peekItem.uid}-peek`}
                    style={{ '--card-w': '140px' } as CSSProperties}
                    pillValue={peekItem.amount}
                    back={false}
                  />
                </div>
              )}
              {peekItem?.sourceCardId && (
                <div
                  className={`duplicate-peek duplicate-peek--aside-${peekItem.side}`}
                  role="status"
                >
                  <div className="duplicate-peek__label">Duplicating:</div>
                  <CardView
                    cardId={peekItem.sourceCardId}
                    className="duplicate-peek__card"
                    pillValue={peekItem.amount}
                    label={`Duplicating ${CARDS[peekItem.sourceCardId].name}`}
                    back={false}
                  />
                </div>
              )}
              <div className="zone zone--self">
                <div className="row" ref={setRef<'selfWards'>('selfWards')}>
                  {myView.wards.map(w => (
                    <CardView
                      key={w.uid}
                      cardId={w.cardId}
                      className={`${wardClass('', w.uid)}${w.child ? ' card--child' : ''}`}
                      wardUid={w.uid}
                      pillValue={w.hp}
                      cracks={w.hp >= w.maxHp ? 0 : 0.45 + 0.55 * (1 - w.hp / w.maxHp)}
                      label={`${CARDS[w.cardId].name} ward, ${w.hp} block — click to enlarge`}
                      onClick={() => toggleEnlarged(w.uid)}
                      {...wardDupProps(w)}
                    />
                  ))}
                </div>
              </div>
            </div>

          </main>

          <footer className="bottom-bar">
            <svg className="hud-molding hud-molding--bottom" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,40 L1600,40 L1600,34 L1560,34 L1544,26 L1480,26 L1464,34 L880,34 L860,18 L820,18 L800,2 L780,18 L740,18 L720,34 L136,34 L120,26 L56,26 L40,34 L0,34 Z" fill="#12141b" />
              <path d="M0,34 L40,34 L56,26 L120,26 L136,34 L720,34 L740,18 L780,18 L800,2 L820,18 L860,18 L880,34 L1464,34 L1480,26 L1544,26 L1560,34 L1600,34" fill="none" stroke="rgba(212,162,76,.42)" strokeWidth="1" />
            </svg>
            <svg className="hud-bezel-svg" viewBox="0 0 1600 152" preserveAspectRatio="none" aria-hidden="true">
              <path d="M30,8 L1570,8 L1576,16 L24,16 Z" fill="rgba(10, 12, 24, 0.85)" />
              <line x1="28" y1="8" x2="1572" y2="8" stroke="rgba(196, 158, 78, 0.35)" strokeWidth="1.4" />
              <path
                d="M5,34 L18,34 L32,18 L1568,18 L1582,34 L1595,34 L1595,148 L5,148 Z"
                fill="url(#botPanelFill)"
                stroke="url(#goldStrokeBot)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>

            <div className="player-left-group">
              <PlayerHudBlock
                view={myView}
                turn={snapshot.turn}
                side="self"
                forecast={
                  overspendPreview
                    ? { hpAfter: myView.hp - 2, strength: myView.strength, vuln: myView.vuln, weak: myView.weak }
                    : shownForecast
                      ? { hpAfter: shownForecast.selfHpAfter, ...shownForecast.selfStatus }
                      : null
                }
                register={{
                  hud: setRef<'selfHud'>('selfHud'),
                  hpTrack: setRef<'selfHpTrack'>('selfHpTrack'),
                  mana: setRef<'selfMana'>('selfMana'),
                }}
              />
            </div>

            <div
              className={`player-hand${!myTurn || over ? ' is-locked' : ''}${busy && myTurn && !over ? ' is-busy' : ''}`}
              ref={setRef<'playerHand'>('playerHand')}
              aria-label="Your hand"
            >
              {myView.hand.map((inst, i) => {
                const def = CARDS[inst.cardId];
                const cost = Math.max(0, def.cost - classDiscount(def.type, myView.classId, myView.discountCardUid !== null));
                const canOverspend = canAffordByOverspend(myView.classId, cost, myView.energy, myView.overspendCardUid !== null);
                const unaffordable = cost > myView.energy && !canOverspend;
                const fan = handFan(i, myView.hand.length);
                const discardSelectedCard = selectedDiscardUids.includes(inst.uid);
                return (
                  <CardView
                    key={inst.uid}
                    cardId={inst.cardId}
                    className={`hand-card${unaffordable && !discardMode ? ' is-unaffordable' : ''}${discardMode && discardSelectedCard ? ' is-discard-selected' : ''}${discardMode ? ' is-discard-armed' : ''}${targetPreviewUid === inst.uid ? ' is-target-source' : ''}`}
                    uid={inst.uid}
                    style={{ transform: `rotate(${fan.ang}deg) translateY(${fan.y}px)`, zIndex: i + 1 }}
                    label={discardMode ? `${discardSelectedCard ? 'Selected for discard' : 'Select for discard'}: ${def.name}` : `Place ${def.name} (${cost} energy)`}
                    onPointerDown={discardMode ? undefined : beginPointerDrag('hand', inst.uid, inst.cardId)}
                    {...handTargetProps(inst.uid)}
                    onClick={e => {
                      if (suppressClickRef.current) {
                        suppressClickRef.current = false;
                        return;
                      }
                      if (!canAct) return;
                      if (discardMode) {
                        toggleDiscardSelection(inst.uid);
                        return;
                      }
                      if (unaffordable) {
                        denyCard(e.currentTarget, dom.selfMana);
                        return;
                      }
                      onPlace(inst.uid);
                    }}
                    onKeyDown={e => {
                      if (e.key !== 'Enter' && e.key !== ' ') return;
                      e.preventDefault();
                      e.currentTarget.click();
                    }}
                  />
                );
              })}
            </div>

            <div className="bottom-right">
              {myTurn && !over && (
                <div className="discard-actions" aria-label="Hand discard">
                  {!discardMode && (
                    <button
                      className="discard-btn"
                      type="button"
                      disabled={!canDiscard}
                      onClick={() => { setDiscardMode(true); setSelectedDiscardUids([]); }}
                      title={myView.mulligansLeft === 0 ? 'No redraws left this match' : 'Swap any number of cards in your hand for fresh ones (uses 1 of your 2 match redraws)'}
                    >
                      Redraw ({myView.mulligansLeft} left)
                    </button>
                  )}
                </div>
              )}
              <div className="pile" title="Draw pile (shuffles your discard when empty)">
                <svg width="44" height="54" viewBox="0 0 44 54" fill="none" aria-hidden="true">
                  <rect x="9" y="3" width="28" height="40" rx="4" stroke="#6f7aa3" strokeWidth="1.8" fill="#1a1e36" />
                  <rect x="5" y="8" width="28" height="40" rx="4" stroke="#a6b2db" strokeWidth="2" fill="#232848" />
                  <path d="M19 22l3 4 3-4 3 4-3 4-3-4-3 4z" fill="rgba(166,178,219,.5)" />
                </svg>
                <span className="pile-label" ref={setRef<'deckLabel'>('deckLabel')}>
                  Deck {myView.drawCount}
                </span>
              </div>
              <div className="pile" title="Discard pile">
                <svg width="40" height="54" viewBox="0 0 40 54" fill="none" aria-hidden="true">
                  <rect x="4" y="6" width="32" height="42" rx="4" stroke="#a6b2db" strokeWidth="2" fill="#202542" />
                  <circle cx="20" cy="24" r="7.5" fill="#a6b2db" />
                  <rect x="16" y="29" width="8" height="5" rx="1.5" fill="#a6b2db" />
                  <circle cx="17.5" cy="24" r="1.7" fill="#202542" />
                  <circle cx="22.5" cy="24" r="1.7" fill="#202542" />
                </svg>
                <span className="pile-label" ref={setRef<'discardLabel'>('discardLabel')}>
                  Discard {myView.discardCount}
                </span>
              </div>
            </div>
          </footer>

          {myTurn && !over && discardMode && (
            <div className="discard-confirm" role="group" aria-label="Confirm hand discard">
              <span className="discard-hint">{discardSelected.length} selected</span>
              <div className="discard-confirm__actions">
                <button
                  className="discard-btn discard-btn--confirm"
                  type="button"
                  disabled={!canAct || discardSelected.length === 0}
                  onClick={confirmDiscard}
                >
                  Discard {discardSelected.length || ''} &amp; draw
                </button>
                <button className="discard-btn discard-btn--cancel" type="button" disabled={!canAct} onClick={cancelDiscard}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {connection !== 'open' && (
            <div className="match-banner match-banner--warn" role="status">
              Connection lost. Reconnecting…
            </div>
          )}
          {connection === 'open' && !oppConnected && (
            <div className="match-banner" role="status">
              {foeView.name} disconnected — waiting for them to reconnect
              {graceSeconds != null ? ` (${graceSeconds}s left)` : ''}…
            </div>
          )}

          {activeTargetPreview && (
            <div className={`target-banner target-banner--${activeTargetPreview.kind}`} role="status">
              {activeTargetPreview.text}
            </div>
          )}

          {activeCombos.length > 0 && (
            <div className="combo-banner" role="status">
              <span className="combo-banner__label">Combo</span>
              {activeCombos.map((combo, i) => (
                <span key={`${combo.reactionId}-${i}`} className="combo-chip" title={REACTIONS.find(r => r.id === combo.reactionId)?.text}>
                  {combo.name}
                </span>
              ))}
            </div>
          )}

          {duplicatePanel && (
            <div
              className="duplicate-peek duplicate-peek--floating"
              style={{ left: `${duplicatePanel.pos.left}px`, top: `${duplicatePanel.pos.top}px` }}
              role="status"
            >
              <div className="duplicate-peek__label">Duplicating:</div>
              <CardView
                cardId={duplicatePanel.cardId}
                className="duplicate-peek__card"
                pillValue={duplicatePanel.pillValue}
                label={`Duplicating ${CARDS[duplicatePanel.cardId].name}`}
                back={false}
              />
            </div>
          )}

          <div className="fly-layer" ref={setRef<'fly'>('fly')} aria-hidden="true" />
          <div className="fx" ref={setRef<'fx'>('fx')} aria-hidden="true">
            <div className="flash" ref={setRef<'flash'>('flash')} />
          </div>
        </div>
      </div>

      {showDecks && decks && decks.length > 0 && (
        <aside className="match-decks" role="dialog" aria-label="Decks in play">
          <header className="match-decks__head">
            <h2>Decks in play</h2>
            <button
              className="match-decks__close"
              type="button"
              aria-label="Close deck inspection"
              onClick={() => setShowDecks(false)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>
          <div className="match-decks__body">
            {decks.map(deck => {
              const total = deck.cards.reduce((sum, card) => sum + card.copies, 0);
              return (
                <section className="match-decks__deck" key={deck.seat}>
                  <h3>
                    {deck.seat === me ? 'Your deck' : `${names[deck.seat]}'s deck`}
                    <span className="match-decks__class">{CLASSES[deck.classId].name}</span>
                  </h3>
                  <p className="match-decks__meta">
                    {deck.name} · {total} cards · {deck.power} power
                  </p>
                  <ul className="match-decks__cards">
                    {deck.cards.map(card => (
                      <li key={card.cardId}>
                        <span>{CARDS[card.cardId].name}</span>
                        {card.copies > 1 && <span className="match-decks__copies">×{card.copies}</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </aside>
      )}

      {showIntro && !over && (
        <div className="vs-intro" role="dialog" aria-modal="true" aria-label="Match intro">
          <div className="vs-intro__stage">
            <div className="vs-intro__rotator" aria-hidden="true">
              <div className="vs-intro__panel vs-intro__panel--left" />
              <div className="vs-intro__panel vs-intro__panel--right" />
            </div>

            <section className="vs-intro__fighter vs-intro__fighter--left">
              <div className="vs-intro__avatar">
                {foeView.avatarUrl ? (
                  <img src={foeView.avatarUrl} alt="" />
                ) : (
                  foeView.name.slice(0, 1).toUpperCase()
                )}
              </div>
              <h2 className="vs-intro__name">{foeView.name}</h2>
              <VsStats view={foeView} />
            </section>

            <span className="vs-intro__vs">VS</span>

            <section className="vs-intro__fighter vs-intro__fighter--right">
              <div className="vs-intro__avatar">
                {myView.avatarUrl ? (
                  <img src={myView.avatarUrl} alt="" />
                ) : (
                  myView.name.slice(0, 1).toUpperCase()
                )}
              </div>
              <h2 className="vs-intro__name">{myView.name}</h2>
              <VsStats view={myView} />
            </section>
          </div>
        </div>
      )}

      {rulesOpen && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="How to play">
          <div className="overlay__card rules-panel__card">
            <RulesPanel />
            <div className="modal-actions">
              <button className="gold-btn" type="button" onClick={() => setRulesOpen(false)}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmSurrender && !over && (
        <div className="overlay">
          <div className="overlay__card">
            <h2>SURRENDER?</h2>
            <p>Give up this duel to {foeView.name}? They will be declared the winner.</p>
            <div className="modal-actions">
              <button
                className="danger-btn"
                type="button"
                onClick={() => {
                  setConfirmSurrender(false);
                  onSurrender();
                }}
              >
                Surrender
              </button>
              <button className="ghost-btn" type="button" onClick={() => setConfirmSurrender(false)} autoFocus>
                Keep fighting
              </button>
            </div>
          </div>
        </div>
      )}

      {paused && (
        <div className="overlay overlay--paused" role="dialog" aria-modal="true" aria-label="Duel paused">
          <div className="overlay__card overlay__card--paused">
            <div className="pause-emblem" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4.2" height="16" rx="1.2" />
                <rect x="13.8" y="4" width="4.2" height="16" rx="1.2" />
              </svg>
            </div>
            <h2>PAUSED</h2>
            <p>The duel is frozen — the turn timer and {foeView.name} are waiting for you.</p>
            <div className="modal-actions">
              <button className="overlay__btn" type="button" onClick={() => onResumeBot?.()} autoFocus>
                RESUME
              </button>
              <button className="overlay__btn overlay__btn--ghost overlay__btn--danger" type="button" onClick={onSurrender}>
                LEAVE (SURRENDER)
              </button>
            </div>
          </div>
        </div>
      )}

      {over && showEnd && (
        <div className={`overlay${snapshot.reason === 'timeout' ? ' overlay--timeout' : ''}`}>
          <div className={`overlay__card${snapshot.reason === 'timeout' ? ' overlay__card--timeout' : ''}`}>
            {snapshot.reason === 'timeout' && (
              <div className="timeout-emblem" aria-hidden="true">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3.5 2" />
                </svg>
              </div>
            )}
            <h2>{won ? 'VICTORY' : 'DEFEAT'}</h2>
            <p>{endText}</p>
            <div className="modal-actions">
              <button
                className="overlay__btn"
                type="button"
                onClick={onRematch}
                disabled={!onRematch || rematch?.offered}
                autoFocus
              >
                {rematch?.offered ? 'REMATCH SENT' : 'REMATCH'}
              </button>
              {onRequeue && (
                <button className="overlay__btn overlay__btn--ghost" type="button" onClick={onRequeue}>
                  RE-QUEUE
                </button>
              )}
              <button className="overlay__btn overlay__btn--ghost" type="button" onClick={onLeave}>
                LOBBY
              </button>
            </div>
            {rematch?.accepted && !rematch.offered && <p className="rematch-hint">{foeView.name} wants a rematch — hit REMATCH to accept.</p>}
            {rematch?.offered && !rematch.accepted && <p className="rematch-hint">Waiting for {foeView.name} to accept…</p>}
            {rematch?.offered && rematch.accepted && <p className="rematch-hint">Both ready — starting…</p>}
          </div>
        </div>
      )}
    </>
  );
}
