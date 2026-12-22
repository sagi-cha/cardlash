import { useEffect, useState, type FormEvent } from 'react';

import { CARDS, CARD_IDS, ROOM_CODE_LENGTH } from '../shared/cards';
import type { ChangelogEntry } from '../shared/changelog';
import { CLASS_CARDS, CLASSES, CLASS_IDS } from '../shared/classes';
import { GAME_MODES, MODE_INFO } from '../shared/modes';
import type { BotDifficulty, QueueCounts } from '../shared/protocol';
import { RULESETS, type CardId, type CardType, type ClassId, type GameMode, type RulesetId } from '../shared/types';
import { AdminPanel } from './AdminPanel';
import { authClient } from './auth';
import { CardView } from './cards';
import { CLASS_ICON_SVG } from './classIcons';
import { IdeasTab } from './IdeasTab';
import { ChangelogModal } from './ChangelogModal';
import type { LegalPageId } from './Legal';
import type { ConnectionStatus } from './net';
import { AuthModal } from './Auth';
import type { MeResponse, SessionUser } from './me';
import { SettingsTab } from './SettingsTab';

export type { SessionUser } from './me';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  value: number;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
}

type Tab = 'play' | 'cards' | 'ideas' | 'leaderboard' | 'settings' | 'admin';

const EMPTY_QUEUES: QueueCounts = { total: 0, quicks: 0, duels: 0, drafts: 0 };

const TYPE_LABELS: Record<CardType, string> = {
  attack: 'Attacks',
  skill: 'Skills',
  power: 'Powers',
  aside: 'Asides',
  instant: 'Instants',
};

const TYPE_ORDER: CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

interface QueueState {
  inQueue: boolean;
  mode: GameMode | null;
  queues: QueueCounts;
}

interface InstanceStats {
  online: number;
  registered: number;
  queue: number;
  queues?: QueueCounts;
}

interface HomeProps {
  user: SessionUser | null;
  authPending: boolean;
  name: string;
  code: string;
  error: string | null;
  status: ConnectionStatus;
  queue: QueueState;
  classId: ClassId;
  onClassChange: (classId: ClassId) => void;
  onNameChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  onQueueJoin: (mode: GameMode) => void;
  onQueueLeave: () => void;
  onPlayBot: (difficulty: BotDifficulty, mode: GameMode) => void;
  onAuthChanged: () => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenCookieSettings: () => void;
  onAccountDeleted: () => void;
}

export function Home({
  user,
  authPending,
  name,
  code,
  error,
  status,
  queue,
  classId,
  onClassChange,
  onNameChange,
  onCodeChange,
  onCreate,
  onJoin,
  onQueueJoin,
  onQueueLeave,
  onPlayBot,
  onAuthChanged,
  onOpenLegal,
  onOpenCookieSettings,
  onAccountDeleted,
}: HomeProps) {
  const [tab, setTab] = useState<Tab>('play');
  const [me, setMe] = useState<MeResponse | null>(null);
  const [meta, setMeta] = useState<{ version: string; changelog: ChangelogEntry[] } | null>(null);
  const [instanceStats, setInstanceStats] = useState<InstanceStats | null>(null);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const connected = status === 'open';
  const userId = user?.id ?? null;

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/meta')
      .then(res => (res.ok ? (res.json() as Promise<{ version: string; changelog: ChangelogEntry[] }>) : null))
      .then(data => {
        if (!cancelled && data) setMeta(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetch('/api/instance-stats')
        .then(res => (res.ok ? (res.json() as Promise<InstanceStats>) : null))
        .then(data => {
          if (!cancelled && data) setInstanceStats(data);
        })
        .catch(() => undefined);
    };
    load();
    const id = window.setInterval(load, 15_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!userId) {
      setMe(null);
      return;
    }
    let cancelled = false;
    void fetch('/api/me')
      .then(res => (res.ok ? (res.json() as Promise<MeResponse>) : null))
      .then(data => {
        if (!cancelled) setMe(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const avatarUrl = me?.avatarUrl ?? null;
  const tabs: Tab[] = ['play', 'cards', 'ideas', 'leaderboard', 'settings', ...(me?.isAdmin ? (['admin'] as Tab[]) : [])];

  useEffect(() => {
    if (tab === 'admin' && !me?.isAdmin) setTab('play');
  }, [tab, me?.isAdmin]);

  return (
    <div className="viewport screen-viewport home-viewport">
      <div className="home-shell">
        <header className="home-header">
          <div className="home-brand">
            <div className="home-title">
              C<span className="home-title__ard">ARD</span>LASH
            </div>
            <div className="home-tagline">1v1 arena duel</div>
          </div>
          <div className="home-instance-stats" aria-label="Instance stats">
            <span><b>{instanceStats?.online ?? '—'}</b> online</span>
            <span><b>{instanceStats?.registered ?? '—'}</b> registered</span>
          </div>
          <div className="home-user">
            {user ? (
              <>
                <span className="home-user__avatar">
                  {avatarUrl ? <img src={avatarUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="home-user__name">{user.name}</span>
                {me?.isAdmin && <span className="home-user__admin">Admin</span>}
                <button
                  className="ghost-btn ghost-btn--sm"
                  type="button"
                  onClick={() => {
                    void authClient.signOut().finally(() => onAuthChanged());
                  }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <span className="home-user__guest">{authPending ? 'Checking session…' : 'Playing as guest'}</span>
            )}
          </div>
        </header>

        <nav className="home-tabs" aria-label="Lobby sections">
          {tabs.map(t => (
            <button
              key={t}
              type="button"
              className={`home-tab${tab === t ? ' home-tab--active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'play'
                ? 'Play'
                : t === 'cards'
                  ? 'Cards'
                  : t === 'ideas'
                    ? 'Ideas'
                    : t === 'leaderboard'
                    ? 'Leaderboard'
                    : t === 'settings'
                      ? 'Settings'
                      : 'Admin'}
            </button>
          ))}
        </nav>

        <main className="home-main">
          {tab === 'play' && (
            <PlayTab
              user={user}
              name={name}
              code={code}
              error={error}
              status={status}
              queue={queue}
              classId={classId}
              onClassChange={onClassChange}
              instanceQueues={instanceStats?.queues ?? null}
              connected={connected}
              onNameChange={onNameChange}
              onCodeChange={onCodeChange}
              onCreate={onCreate}
              onJoin={onJoin}
              onQueueJoin={onQueueJoin}
              onQueueLeave={onQueueLeave}
              onPlayBot={onPlayBot}
              onAuthChanged={onAuthChanged}
            />
          )}
          {tab === 'cards' && <CardsTab />}
          {tab === 'ideas' && <IdeasTab isAdmin={me?.isAdmin ?? false} signedIn={user != null} userId={user?.id ?? null} />}
          {tab === 'leaderboard' && <LeaderboardTab currentUserId={user?.id ?? null} />}
          {tab === 'settings' && (
            <SettingsTab
              user={user}
              me={me}
              onMeChange={setMe}
              onAuthChanged={onAuthChanged}
              onAccountDeleted={onAccountDeleted}
            />
          )}
          {tab === 'admin' && me?.isAdmin && <AdminPanel currentUserId={user?.id ?? ''} />}
        </main>

        <footer className="home-footer">
          <button type="button" className="home-footer__link" onClick={() => onOpenLegal('terms')}>
            Terms of Service
          </button>
          <button type="button" className="home-footer__link" onClick={() => onOpenLegal('privacy')}>
            Privacy Policy
          </button>
          <button type="button" className="home-footer__link" onClick={() => onOpenLegal('cookies')}>
            Cookie Policy
          </button>
          <button type="button" className="home-footer__link" onClick={onOpenCookieSettings}>
            Cookie settings
          </button>
          {meta && (
            <button type="button" className="home-footer__link" onClick={() => setChangelogOpen(true)}>
              Changelog
            </button>
          )}
          {meta && <span className="home-footer__version">v{meta.version}</span>}
        </footer>
      </div>
      {changelogOpen && meta && (
        <ChangelogModal entries={meta.changelog} version={meta.version} onClose={() => setChangelogOpen(false)} />
      )}
    </div>
  );
}

/* ================= PLAY ================= */

interface PlayTabProps {
  user: SessionUser | null;
  name: string;
  code: string;
  error: string | null;
  status: ConnectionStatus;
  queue: QueueState;
  classId: ClassId;
  onClassChange: (classId: ClassId) => void;
  instanceQueues: QueueCounts | null;
  connected: boolean;
  onNameChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onCreate: () => void;
  onJoin: () => void;
  onQueueJoin: (mode: GameMode) => void;
  onQueueLeave: () => void;
  onPlayBot: (difficulty: BotDifficulty, mode: GameMode) => void;
  onAuthChanged: () => void;
}

function BotIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="4" y="8" width="16" height="11" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8V4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="3.5" r="1.5" fill="currentColor" />
      <circle cx="9" cy="13" r="1.4" fill="currentColor" />
      <circle cx="15" cy="13" r="1.4" fill="currentColor" />
      <path d="M9 16.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M2.5 12.5v2.5M21.5 12.5v2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PlayTab({
  user,
  name,
  code,
  error,
  status,
  queue,
  classId,
  onClassChange,
  instanceQueues,
  connected,
  onNameChange,
  onCodeChange,
  onCreate,
  onJoin,
  onQueueJoin,
  onQueueLeave,
  onPlayBot,
  onAuthChanged,
}: PlayTabProps) {
  const [botModal, setBotModal] = useState<GameMode | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const nameValid = user != null || name.trim().length > 0;
  const codeValid = code.trim().length === ROOM_CODE_LENGTH;
  const queueCounts: QueueCounts = queue.queues ?? instanceQueues ?? EMPTY_QUEUES;

  const submitCreate = (e: FormEvent) => {
    e.preventDefault();
    if (connected && nameValid) onCreate();
  };
  const submitJoin = (e: FormEvent) => {
    e.preventDefault();
    if (connected && nameValid && codeValid) onJoin();
  };

  const chooseBot = (difficulty: BotDifficulty) => {
    if (!botModal) return;
    onPlayBot(difficulty, botModal);
    setBotModal(null);
  };

  return (
    <div className="home-grid">
      <div className="mode-stack">
        <section className={`modes-panel${user ? '' : ' modes-panel--locked'}`}>
          <div className="modes-panel__head">
            <h2 className="modes-panel__title">Matchmaking</h2>
            <div className="card-fan" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
          {user && (
            <div className="class-picker" role="radiogroup" aria-label="Active class">
              {CLASS_IDS.map(id => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={classId === id}
                  className={`class-chip${classId === id ? ' class-chip--active' : ''}`}
                  onClick={() => onClassChange(id)}
                >
                  <span className="class-chip__name">{CLASSES[id].name}</span>
                  <small className="class-chip__title">{CLASSES[id].title}</small>
                </button>
              ))}
              <p className="class-picker__passive">
                <b>{CLASSES[classId].name}:</b> {CLASSES[classId].passive}
              </p>
            </div>
          )}
          <div className="modes-panel__body">
          {GAME_MODES.map(mode => {
            const info = MODE_INFO[mode];
            const inThisQueue = queue.inQueue && queue.mode === mode;
            const count = queueCounts[mode] ?? 0;
            return (
              <section key={mode} className={`mode-card${inThisQueue ? ' mode-card--queued' : ''}`} data-mode={mode}>
                <div className="mode-card__head">
                  <h3 className="mode-card__name">{info.name}</h3>
                  <p className="mode-card__desc">{info.description}</p>
                </div>
                {user ? (
                  <div className="mode-card__controls">
                    {inThisQueue ? (
                      <div className="mode-queue mode-queue--active">
                        <button className="gold-btn mode-queue__btn" type="button" onClick={onQueueLeave}>
                          <span className="queue-dot" /> Cancel queue
                        </button>
                        <span className="mode-queue__count" aria-live="polite">
                          {queue.queues[mode] ?? count} in queue
                        </span>
                      </div>
                    ) : (
                      <div className="mode-queue">
                        <button
                          className="gold-btn mode-queue__btn"
                          type="button"
                          disabled={!connected || queue.inQueue}
                          onClick={() => onQueueJoin(mode)}
                        >
                          Queue
                        </button>
                        <span className="mode-queue__count" aria-live="polite">
                          {count} in queue
                        </span>
                      </div>
                    )}
                    <button
                      className="mode-card__bot"
                      type="button"
                      disabled={!connected}
                      aria-label={`Play a bot in ${info.name}`}
                      title={`Play a bot in ${info.name}`}
                      onClick={() => setBotModal(mode)}
                    >
                      <BotIcon />
                    </button>
                  </div>
                ) : (
                  <div className="mode-card__guest">
                    <div className="mode-card__controls">
                      <div className="mode-queue">
                        <button className="gold-btn mode-queue__btn" type="button" disabled>
                          Queue
                        </button>
                        <span className="mode-queue__count">{count} in queue</span>
                      </div>
                      <button className="mode-card__bot" type="button" disabled aria-label="Sign in to play a bot">
                        <BotIcon />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          {!user && (
            <div className="modes-lock">
              <p className="modes-lock__title">Log in first</p>
              <p className="modes-lock__sub">Queues and bot matches are tied to your account.</p>
              <button className="gold-btn" type="button" onClick={() => setAuthOpen(true)}>
                Sign in
              </button>
            </div>
          )}
          </div>
        </section>
        {status !== 'open' && <div className="connection-note">Connecting to the arena…</div>}
      </div>

      <section className="home-panel">
        <h2 className="home-panel__title">Private duel</h2>
        <p className="home-panel__sub">
          Duels rules with the full 83-card deck. Create a room and share the 5-character code, or join a friend’s room.
        </p>

        {user ? (
          <>
            <form onSubmit={submitCreate}>
              <button className="gold-btn gold-btn--block" type="submit" disabled={!connected || !nameValid}>
                Create duel
              </button>
            </form>

            <div className="lobby__divider">or join</div>

            <form onSubmit={submitJoin}>
              <div className="lobby__field">
                <label className="lobby__label" htmlFor="roomCode">
                  Room code
                </label>
                <input
                  id="roomCode"
                  className="lobby__input lobby__input--code"
                  type="text"
                  value={code}
                  maxLength={ROOM_CODE_LENGTH}
                  placeholder="ABCDE"
                  autoComplete="off"
                  onChange={e => onCodeChange(e.target.value.toUpperCase())}
                />
              </div>
              <button className="gold-btn gold-btn--block" type="submit" disabled={!connected || !nameValid || !codeValid}>
                Join duel
              </button>
            </form>

            {error && <div className="lobby__error" role="alert">{error}</div>}
          </>
        ) : (
          <p className="home-panel__sub">Sign in to create a room or join a friend’s code.</p>
        )}
      </section>

      {botModal && (
        <div className="bot-overlay" role="presentation" onClick={() => setBotModal(null)}>
          <div
            className="bot-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bot-modal-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="bot-modal__head">
              <div className="bot-modal__icon">
                <BotIcon />
              </div>
              <div>
                <h2 id="bot-modal-title">Play a bot in {MODE_INFO[botModal].name}</h2>
                <p className="bot-modal__sub">Choose the difficulty. The bot takes the second seat and plays on its own.</p>
              </div>
              <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => setBotModal(null)}>
                Close
              </button>
            </div>
            <div className="bot-modal__options">
              <button className="bot-option" type="button" onClick={() => chooseBot('easy')}>
                <span className="bot-option__name">Easy bot</span>
                <span className="bot-option__desc">Plays affordable cards in a random order. No lookahead.</span>
                <span className="bot-option__tag">Cardlash Easy Bot</span>
              </button>
              <button className="bot-option bot-option--hard" type="button" onClick={() => chooseBot('hard')}>
                <span className="bot-option__name">Hard bot</span>
                <span className="bot-option__desc">Greedy one-step lookahead that scores every play.</span>
                <span className="bot-option__tag">Cardlash Bot</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onAuthChanged={onAuthChanged} />}
    </div>
  );
}

/* ================= AUTH ================= */


/* ================= CARDS ================= */

function CardsTab() {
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
          Cards are grouped by type, then by class. Classic duels use the frozen 83-card starter deck;
          experimental modes build from the 150-card global pool plus class cards.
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

/* ================= LEADERBOARD ================= */

function LeaderboardTab({ currentUserId }: { currentUserId: string | null }) {
  const [mode, setMode] = useState<GameMode>('duels');
  const [boards, setBoards] = useState<Record<RulesetId, LeaderboardEntry[]> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setBoards(null);
    setError(null);
    const load = async (ruleset: RulesetId) => {
      const res = await fetch(`/api/leaderboard?metric=wins&mode=${mode}&ruleset=${ruleset}`);
      if (!res.ok) throw new Error('Could not load leaderboard.');
      return ((await res.json()) as { entries: LeaderboardEntry[] }).entries;
    };
    void Promise.all([load('classic'), load('experimental')])
      .then(([classic, experimental]) => {
        if (!cancelled) setBoards({ classic, experimental });
      })
      .catch(() => {
        if (!cancelled) setError('Could not load leaderboard.');
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const renderBoard = (ruleset: 'classic' | 'experimental', entries: LeaderboardEntry[]) => (
    <section className="lb-section" key={ruleset} aria-label={`${ruleset} leaderboard`}>
      <h3 className="lb-section__title">
        {ruleset === 'classic' ? 'Classic' : 'Experimental'}
        {ruleset === 'experimental' && <span className="lb-badge">New</span>}
      </h3>
      {entries.length === 0 ? (
        <div className="home-panel__sub">No completed {MODE_INFO[mode].name} games in this ruleset yet.</div>
      ) : (
        <div className="lb-table-wrap">
          <table className="lb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Wins</th>
                <th>Games</th>
              </tr>
            </thead>
            <tbody>
              {entries.map(entry => (
                <tr key={entry.userId} className={entry.userId === currentUserId ? 'lb-row--me' : undefined}>
                  <td className="lb-rank">{entry.rank}</td>
                  <td>
                    <span className="lb-player">
                      <span className="lb-avatar">
                        {entry.avatarUrl ? <img src={entry.avatarUrl} alt="" /> : entry.name.slice(0, 1).toUpperCase()}
                      </span>
                      {entry.name}
                    </span>
                  </td>
                  <td className="lb-value">{entry.wins}</td>
                  <td>{entry.gamesPlayed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  return (
    <section className="home-panel">
      <h2 className="home-panel__title">Leaderboard</h2>
      <p className="home-panel__sub">Wins only, one board per game mode and ruleset. Classic is the original game; Experimental is the new card set.</p>
      <div className="lb-metrics" role="tablist" aria-label="Leaderboard game mode">
        {GAME_MODES.map(m => (
          <button
            key={m}
            type="button"
            className={`lb-metric${mode === m ? ' lb-metric--active' : ''}`}
            onClick={() => setMode(m)}
          >
            {MODE_INFO[m].name}
          </button>
        ))}
      </div>
      {error && <div className="lobby__error" role="alert">{error}</div>}
      {!boards && !error && <div className="home-panel__sub">Loading…</div>}
      {boards && RULESETS.map(ruleset => renderBoard(ruleset, boards[ruleset]))}
    </section>
  );
}
