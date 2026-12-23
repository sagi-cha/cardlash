import { useEffect, useState } from 'react';

import type { ChangelogEntry } from '../shared/changelog';
import { CLASSES, CLASS_IDS } from '../shared/classes';
import type {
  ActiveMatchSummary,
  ClockSeconds,
  DailyPayload,
  DecksPayload,
  LeaderboardPayload,
  MatchHistoryPayload,
  RatingPayload,
} from '../shared/competitive';
import { MODE_INFO } from '../shared/modes';
import type { BotDifficulty } from '../shared/protocol';
import type { ClassId, GameMode } from '../shared/types';
import { AdminPanel } from './AdminPanel';
import type { QueueState } from './App';
import { authClient } from './auth';
import { latestBadge } from './badges';
import { BugReportLauncher } from './BugReport';
import { CLASS_ICON_SVG } from './classIcons';
import { DeckEditor } from './DeckEditor';
import { IdeasTab } from './IdeasTab';
import { Library } from './Library';
import { Leaderboard } from './Leaderboard';
import { ChangelogModal } from './ChangelogModal';
import type { LegalPageId } from './Legal';
import type { ConnectionStatus } from './net';
import { AuthModal } from './Auth';
import type { MeResponse, SessionUser } from './me';
import { MatchPopup } from './MatchPopup';
import { Players } from './Players';
import { Profile } from './Profile';
import { QueuePopup } from './QueuePopup';
import { RulesPanel } from './rules';
import { formatAgo } from './time';
import { SettingsTab } from './SettingsTab';
import './Home.css';

type Tab = 'play' | 'decks' | 'library' | 'players' | 'ideas' | 'leaderboard' | 'settings' | 'admin';

const TAB_LABELS: Record<Tab, string> = {
  play: 'Play',
  decks: 'Decks',
  library: 'Library',
  players: 'Players',
  ideas: 'Ideas',
  leaderboard: 'Leaderboard',
  settings: 'Settings',
  admin: 'Admin',
};

/** Mode chips in display order. Ranked is its own queue and never combined. */
const MODE_CHIPS: readonly GameMode[] = ['ranked', 'timed', 'quicks', 'duels', 'drafts'];

const CLOCK_OPTIONS: readonly { value: ClockSeconds; label: string }[] = [
  { value: 300, label: '5 min' },
  { value: 900, label: '15 min' },
  { value: 1440, label: '24 h' },
];

/** Ranked and Timed bot practice run under the Duels ruleset: turn timer, no rating. */
function practiceModeFor(mode: GameMode): GameMode {
  return mode === 'ranked' || mode === 'timed' ? 'duels' : mode;
}

interface InstanceStats {
  online: number;
  registered: number;
  queue: number;
}

export interface QueueJoinOptions {
  widen?: boolean;
  clock?: ClockSeconds;
}

interface HomeProps {
  user: SessionUser | null;
  authPending: boolean;
  error: string | null;
  status: ConnectionStatus;
  queue: QueueState;
  classId: ClassId;
  onClassChange: (classId: ClassId) => void;
  onQueueJoin: (mode: GameMode) => void;
  onQueueLeave: () => void;
  onPlayBot: (difficulty: BotDifficulty, mode: GameMode) => void;
  onAuthChanged: () => void;
  onOpenLegal: (page: LegalPageId) => void;
  onOpenCookieSettings: () => void;
  onAccountDeleted: () => void;
  /** Active matches for this account, from the activeMatches message. */
  activeMatches?: ActiveMatchSummary[];
  onRejoinMatch?: (matchId: string) => void;
  onResignMatch?: (matchId: string) => void;
  /** Multi-queue join from the competitive contract; onQueueJoin is the legacy fallback. */
  onQueueJoinModes?: (modes: GameMode[], options?: QueueJoinOptions) => void;
  /** Starts today's daily challenge match. */
  onPlayDaily?: () => void;
  /** Opens a replay from the recent match strip. */
  onOpenReplay?: (matchId: string) => void;
}

function queuedModesOf(queue: QueueState): GameMode[] {
  if (queue.modes && queue.modes.length > 0) return queue.modes;
  return queue.mode ? [queue.mode] : [];
}

function useApi<T>(url: string | null): T | null {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => {
    if (!url) {
      setData(null);
      return;
    }
    let cancelled = false;
    setData(null);
    void fetch(url)
      .then(res => (res.ok ? (res.json() as Promise<T>) : null))
      .then(next => {
        if (!cancelled) setData(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [url]);
  return data;
}

function seasonLabel(season: { name: string; year: number }): string {
  return `${season.name.charAt(0).toUpperCase()}${season.name.slice(1)} ${season.year}`;
}

function CrownIcon() {
  return (
    <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true" focusable="false">
      <path d="M2 12.5 1.2 4.8 4.6 7 8 2.5 11.4 7l3.4-2.2-.8 7.7Z" fill="currentColor" />
    </svg>
  );
}

export function Home({
  user,
  authPending,
  error,
  status,
  queue,
  classId,
  onClassChange,
  onQueueJoin,
  onQueueLeave,
  onPlayBot,
  onAuthChanged,
  onOpenLegal,
  onOpenCookieSettings,
  onAccountDeleted,
  activeMatches,
  onRejoinMatch,
  onResignMatch,
  onQueueJoinModes,
  onPlayDaily,
  onOpenReplay,
}: HomeProps) {
  const [tab, setTab] = useState<Tab>('play');
  const [profileUsername, setProfileUsername] = useState<string | null>(null);
  const [deckAuthOpen, setDeckAuthOpen] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [meta, setMeta] = useState<{ version: string; changelog: ChangelogEntry[] } | null>(null);
  const [instanceStats, setInstanceStats] = useState<InstanceStats | null>(null);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [clockSeconds, setClockSeconds] = useState<ClockSeconds>(900);
  const connected = status === 'open';
  const userId = user?.id ?? null;
  const queuedModes = queuedModesOf(queue);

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

  const tabs: Tab[] = [
    'play',
    'decks',
    'library',
    'players',
    'ideas',
    'leaderboard',
    'settings',
    ...(me?.isAdmin ? (['admin'] as Tab[]) : []),
  ];

  useEffect(() => {
    if (tab === 'admin' && !me?.isAdmin) setTab('play');
  }, [tab, me?.isAdmin]);

  const handleWiden = () => {
    onQueueJoinModes?.(queuedModes, {
      widen: true,
      clock: queuedModes.includes('timed') ? clockSeconds : undefined,
    });
  };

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
          <div className="home-header__right">
            <div className="home-instance-stats" aria-label="Instance stats">
              <span>
                <b>{instanceStats?.online ?? '—'}</b> online
              </span>
              <span>
                <b>{instanceStats?.registered ?? '—'}</b> registered
              </span>
            </div>
            {user && (
              <button
                className="ghost-btn ghost-btn--sm"
                type="button"
                onClick={() => {
                  void authClient.signOut().finally(() => onAuthChanged());
                }}
              >
                Sign out
              </button>
            )}
            <BugReportLauncher user={user} />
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
              {TAB_LABELS[t]}
            </button>
          ))}
        </nav>

        <main className="home-main">
          {tab === 'play' && (
            <PlayTab
              user={user}
              authPending={authPending}
              me={me}
              error={error}
              queue={queue}
              avatarUrl={me?.avatarUrl ?? null}
              classId={classId}
              onClassChange={onClassChange}
              clockSeconds={clockSeconds}
              onClockChange={setClockSeconds}
              connected={connected}
              onQueueJoin={onQueueJoin}
              onQueueJoinModes={onQueueJoinModes}
              onPlayBot={onPlayBot}
              onOpenDeckEditor={() => setTab('decks')}
              onPlayDaily={onPlayDaily}
              onOpenReplay={onOpenReplay}
              onAuthChanged={onAuthChanged}
            />
          )}
          {tab === 'decks' && (
            <DeckEditor
              classId={classId}
              signedIn={user != null}
              onSignIn={() => setDeckAuthOpen(true)}
              locked={queue.inQueue}
            />
          )}
          {tab === 'library' && <Library />}
          {tab === 'players' &&
            (profileUsername ? (
              <Profile
                username={profileUsername}
                viewerUserId={user?.id ?? null}
                locked={queue.inQueue}
                onBack={() => setProfileUsername(null)}
                onOpenProfile={setProfileUsername}
                onOpenReplay={onOpenReplay}
              />
            ) : (
              <Players currentUsername={user?.name ?? null} onOpenProfile={setProfileUsername} />
            ))}
          {tab === 'ideas' && (
            <IdeasTab isAdmin={me?.isAdmin ?? false} signedIn={user != null} userId={user?.id ?? null} />
          )}
          {tab === 'leaderboard' && (
            <Leaderboard
              currentUsername={user?.name ?? null}
              onOpenProfile={name => {
                setProfileUsername(name);
                setTab('players');
              }}
            />
          )}
          {tab === 'settings' && (
            <>
              {queue.inQueue && (
                <p className="home-queue-lock">
                  You are in the queue: class, deck and account changes are locked until you cancel.
                </p>
              )}
              <SettingsTab
                user={user}
                me={me}
                locked={queue.inQueue}
                onMeChange={setMe}
                onAuthChanged={onAuthChanged}
                onAccountDeleted={onAccountDeleted}
              />
            </>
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
          <button type="button" className="home-footer__link" onClick={() => setRulesOpen(true)}>
            How to play
          </button>
          {meta && (
            <button type="button" className="home-footer__link" onClick={() => setChangelogOpen(true)}>
              Changelog
            </button>
          )}
          {meta && <span className="home-footer__version">v{meta.version}</span>}
        </footer>
      </div>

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

      <div className="home-float-dock">
        {(activeMatches?.length ?? 0) > 0 && (
          <MatchPopup matches={activeMatches ?? []} onRejoin={onRejoinMatch} onResign={onResignMatch} />
        )}
        {queue.inQueue && (
          <QueuePopup
            modes={queuedModes}
            waiting={queue.waiting ?? 0}
            elapsedMs={queue.elapsedMs ?? 0}
            canWiden={queue.canWiden ?? false}
            onWiden={handleWiden}
            onCancel={onQueueLeave}
          />
        )}
      </div>

      {deckAuthOpen && <AuthModal onClose={() => setDeckAuthOpen(false)} onAuthChanged={onAuthChanged} />}

      {changelogOpen && meta && (
        <ChangelogModal entries={meta.changelog} version={meta.version} onClose={() => setChangelogOpen(false)} />
      )}
    </div>
  );
}

/* ================= PLAY ================= */

interface PlayTabProps {
  user: SessionUser | null;
  authPending: boolean;
  me: MeResponse | null;
  error: string | null;
  queue: QueueState;
  avatarUrl: string | null;
  classId: ClassId;
  onClassChange: (classId: ClassId) => void;
  clockSeconds: ClockSeconds;
  onClockChange: (clock: ClockSeconds) => void;
  connected: boolean;
  onQueueJoin: (mode: GameMode) => void;
  onQueueJoinModes?: (modes: GameMode[], options?: QueueJoinOptions) => void;
  onPlayBot: (difficulty: BotDifficulty, mode: GameMode) => void;
  onOpenDeckEditor?: () => void;
  onPlayDaily?: () => void;
  onOpenReplay?: (matchId: string) => void;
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
  authPending,
  me,
  error,
  queue,
  avatarUrl,
  classId,
  onClassChange,
  clockSeconds,
  onClockChange,
  connected,
  onQueueJoin,
  onQueueJoinModes,
  onPlayBot,
  onOpenDeckEditor,
  onPlayDaily,
  onOpenReplay,
  onAuthChanged,
}: PlayTabProps) {
  const [botModal, setBotModal] = useState<GameMode | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [selected, setSelected] = useState<GameMode[]>(['quicks']);
  const [practice, setPractice] = useState(false);
  const [widen, setWiden] = useState(false);

  const rating = useApi<RatingPayload>(user ? `/api/rating/${encodeURIComponent(user.name)}` : null);
  const decks = useApi<DecksPayload>(user ? '/api/decks' : null);
  const daily = useApi<DailyPayload>(user ? '/api/daily' : null);
  const dailyBoard = useApi<LeaderboardPayload>(user ? '/api/leaderboard?type=daily' : null);
  const recent = useApi<MatchHistoryPayload>(user ? `/api/matches?user=${encodeURIComponent(user.name)}` : null);

  const queueCounts = queue.queues;
  const queued = queue.inQueue;
  const shownSelected = queued ? queuedModesOf(queue) : selected;
  const rankedSelected = shownSelected.includes('ranked');
  const timedSelected = shownSelected.includes('timed');
  const activeDeckId = decks?.activeDeckId ?? null;
  const activeDeck = activeDeckId ? (decks?.decks.find(deck => deck.id === activeDeckId) ?? null) : null;
  const badge = latestBadge(rating?.badges ?? []);
  const dailyTop = dailyBoard?.entries.slice(0, 3) ?? [];
  const winRate =
    me && me.stats.gamesPlayed > 0 ? `${Math.round((me.stats.wins / me.stats.gamesPlayed) * 100)}%` : '—';

  const chooseBot = (difficulty: BotDifficulty) => {
    if (!botModal) return;
    onPlayBot(difficulty, botModal);
    setBotModal(null);
  };

  const toggleMode = (mode: GameMode) => {
    if (queued) return;
    if (practice) {
      setSelected([practiceModeFor(mode)]);
      return;
    }
    if (mode === 'ranked') {
      setSelected(prev => (prev.includes('ranked') ? [] : ['ranked']));
      return;
    }
    setSelected(prev => {
      const unranked = prev.filter(m => m !== 'ranked');
      return unranked.includes(mode) ? unranked.filter(m => m !== mode) : [...unranked, mode];
    });
  };

  const togglePractice = () => {
    const next = !practice;
    setPractice(next);
    if (next) setSelected(prev => [practiceModeFor(prev[0] ?? 'duels')]);
  };

  const handleQueue = () => {
    if (!connected || queued || shownSelected.length === 0) return;
    if (practice) {
      setBotModal(practiceModeFor(shownSelected[0]));
      return;
    }
    if (onQueueJoinModes) {
      onQueueJoinModes(shownSelected, {
        widen: rankedSelected ? widen : undefined,
        clock: timedSelected ? clockSeconds : undefined,
      });
      return;
    }
    onQueueJoin(shownSelected[0]);
  };

  if (!user) {
    return (
      <div className="home-c">
        <section className="home-c__guest">
          <div className="home-guest-hero">
            <div className="card-fan" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="home-guest-hero__eyebrow">1v1 arena duel</p>
            <h1 className="home-guest-hero__title">Enter the arena</h1>
            <p className="home-guest-hero__sub">
              Sign in to queue for Ranked, Timed, Quick play, Duels and Drafts, build your deck, and keep your
              rating and match history across devices.
            </p>
            <div className="home-guest-hero__actions">
              <button className="gold-btn" type="button" onClick={() => setAuthOpen(true)}>
                {authPending ? 'Checking session…' : 'Sign in or create an account'}
              </button>
            </div>
            <p className="home-guest-hero__note">Free accounts · no download</p>
          </div>
        </section>
        {authOpen && <AuthModal onClose={() => setAuthOpen(false)} onAuthChanged={onAuthChanged} />}
      </div>
    );
  }

  return (
    <div className="home-c">
      <div className="home-c__top">
        <section className="home-widget home-profile" aria-label="Your profile">
          <div className="home-profile__head">
            <span className="home-profile__avatar">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="home-profile__id">
              <span className="home-profile__name">{user.name}</span>
              {badge && (
                <span
                  className={`home-season-badge home-season-badge--${badge.theme}`}
                  title={`${badge.label} · ${badge.season}`}
                >
                  {badge.rank != null && <CrownIcon />}
                  {badge.label}
                </span>
              )}
            </div>
          </div>
          <div className="home-profile__meta">
            <span className="home-profile__class">
              <span
                className="home-class-emblem"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[classId] }}
              />
              {CLASSES[classId].name}
            </span>
            <span className="home-profile__rating" aria-label="Rating and rank">
              <b>{rating?.rating ?? '—'}</b>
              <span className="home-profile__rank">
                {rating?.rank != null ? `#${rating.rank}` : 'Unranked'}
              </span>
            </span>
          </div>
          <div className="home-profile__record" aria-label="Career record">
            <span className="home-profile__record-item">
              <b>{me ? me.stats.gamesPlayed : '—'}</b>
              <span>games</span>
            </span>
            <span className="home-profile__record-item">
              <b>{winRate}</b>
              <span>win rate</span>
            </span>
            <span className="home-profile__record-item">
              <b>{me ? me.stats.wins : '—'}</b>
              <span>wins</span>
            </span>
          </div>
          {recent && recent.matches.length > 0 && (
            <div className="home-profile__form" aria-label="Recent form">
              <span className="home-profile__form-label">Form</span>
              {recent.matches.slice(0, 6).map(match => (
                <span
                  key={match.matchId}
                  className={`home-profile__form-pip home-profile__form-pip--${match.result}`}
                  title={`${match.result === 'win' ? 'Win' : match.result === 'loss' ? 'Loss' : 'Draw'} vs ${match.opponent}`}
                >
                  {match.result === 'win' ? 'W' : match.result === 'loss' ? 'L' : 'D'}
                </span>
              ))}
            </div>
          )}
          <span className="home-profile__peak">
            {rating ? `${seasonLabel(rating.season)} · peak ${rating.peak}` : 'Placements start at 1000'}
          </span>
        </section>

        <section className="home-widget home-class" aria-label="Class and deck">
          <div className="home-class__head">
            <h2 className="home-widget__title">Your arena</h2>
            <button
              className="ghost-btn ghost-btn--sm"
              type="button"
              onClick={onOpenDeckEditor}
              disabled={queued || !onOpenDeckEditor}
            >
              Deck editor
            </button>
          </div>
          <div className="home-class__picker" role="radiogroup" aria-label="Active class">
            {CLASS_IDS.map(id => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={classId === id}
                aria-label={CLASSES[id].name}
                title={`${CLASSES[id].name} · ${CLASSES[id].title}`}
                className={`home-class-emblem-btn${classId === id ? ' home-class-emblem-btn--active' : ''}`}
                disabled={queued}
                onClick={() => onClassChange(id)}
              >
                <span
                  className="home-class-emblem"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[id] }}
                />
              </button>
            ))}
          </div>
          <p className="home-class__passive">
            <b>{CLASSES[classId].name}</b> · {CLASSES[classId].passive}
          </p>
          <p className="home-class__numbers">{CLASSES[classId].numbers}</p>
          <div className="home-class__deck">
            <span className="home-class__deck-label">Deck</span>
            <span className="home-class__deck-name">{activeDeck ? activeDeck.name : 'No active deck'}</span>
            {activeDeck && <span className="home-class__deck-power">Power {activeDeck.power}</span>}
            {decks && (
              <span className="home-class__deck-count" title="Saved deck slots">
                {decks.decks.length}/{decks.maxDecks} decks
              </span>
            )}
          </div>
          {queued && <p className="home-class__locked">Locked while in queue</p>}
        </section>

        <section className="home-widget home-daily" aria-label="Daily challenge">
          <div className="home-daily__head">
            <h2 className="home-widget__title">Daily challenge</h2>
            <span className="home-daily__date">{daily?.date ?? 'Today'}</span>
          </div>
          {daily ? (
            <>
              <div className="home-daily__matchup">
                <span
                  className="home-class-emblem"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[daily.classes[0]] }}
                />
                <span className="home-daily__class-name">{CLASSES[daily.classes[0]].name}</span>
                <span className="home-daily__vs">vs</span>
                <span
                  className="home-class-emblem"
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[daily.classes[1]] }}
                />
                <span className="home-daily__class-name">{CLASSES[daily.classes[1]].name}</span>
              </div>
              <p className="home-daily__meta">
                {daily.bestScore != null ? `Best ${daily.bestScore}` : 'No attempt yet'} · {daily.attempts}{' '}
                {daily.attempts === 1 ? 'attempt' : 'attempts'}
              </p>
            </>
          ) : (
            <p className="home-daily__meta">Today’s challenge appears once the daily endpoint is live.</p>
          )}
          <div className="home-daily__board">
            <span className="home-daily__board-title">Top 3</span>
            <ol className="home-daily__list">
              {dailyTop.map(entry => (
                <li key={entry.userId}>
                  <span className="home-daily__rank">#{entry.rank}</span>
                  <span className="home-daily__player">{entry.username}</span>
                  <b>{entry.value}</b>
                </li>
              ))}
              {dailyTop.length === 0 && <li className="home-daily__empty">No scores yet — take the first.</li>}
            </ol>
          </div>
          <button
            className="gold-btn home-daily__play"
            type="button"
            onClick={onPlayDaily}
            disabled={!daily || !onPlayDaily}
          >
            Play
          </button>
        </section>
      </div>

      <section className="home-c__play" aria-label="Play">
        <div className="home-play-panel__head">
          <h2 className="home-play-panel__title">Play</h2>
          <span className="home-play-panel__hint">
            {queued
              ? 'In queue: cancel from the popup'
              : practice
                ? 'Practice vs bot · instant match'
                : 'Ranked is its own queue · the rest can be combined'}
          </span>
        </div>

        <div className="home-mode-row">
          <div className="home-mode-chips" role="group" aria-label="Game modes">
            {MODE_CHIPS.map(mode => {
              const active = shownSelected.includes(mode);
              const count = queueCounts[mode] ?? 0;
              return (
                <button
                  key={mode}
                  type="button"
                  className={`home-mode-chip${active ? ' home-mode-chip--active' : ''}`}
                  aria-pressed={active}
                  title={MODE_INFO[mode].description}
                  disabled={queued}
                  onClick={() => toggleMode(mode)}
                >
                  <span className="home-mode-chip__name">{MODE_INFO[mode].name}</span>
                  <span className="home-mode-chip__count" aria-label={`${count} in queue`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <label
            className={`home-play-check home-play-check--practice${practice ? ' home-play-check--on' : ''}${
              queued ? ' home-play-check--disabled' : ''
            }`}
          >
            <input type="checkbox" checked={practice} disabled={queued} onChange={togglePractice} />
            Practice vs bot
          </label>
        </div>
        <p className="home-mode-row__desc">
            {shownSelected.length > 0 && !practice
              ? shownSelected.map(mode => `${MODE_INFO[mode].name}: ${MODE_INFO[mode].description}`).join('  ·  ')
              : 'Pick a mode to see what it plays like.'}
        </p>

        {!practice && (rankedSelected || timedSelected) && (
          <div className="home-play-panel__options">
            {rankedSelected && <span className="home-clock-fixed">Clock 30:00 · rated</span>}
            {timedSelected && (
              <div className="home-clock-select" role="radiogroup" aria-label="Match clock">
                <span className="home-clock-select__label">Clock</span>
                {CLOCK_OPTIONS.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={clockSeconds === option.value}
                    className={`home-clock-chip${clockSeconds === option.value ? ' home-clock-chip--active' : ''}`}
                    disabled={queued}
                    onClick={() => onClockChange(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
            {rankedSelected && (
              <label className={`home-play-check${queued ? ' home-play-check--disabled' : ''}`}>
                <input
                  type="checkbox"
                  checked={widen}
                  disabled={queued}
                  onChange={event => setWiden(event.target.checked)}
                />
                Widen search immediately
              </label>
            )}
          </div>
        )}

        <button
          className="gold-btn home-play-panel__queue"
          type="button"
          disabled={!connected || queued || shownSelected.length === 0}
          onClick={handleQueue}
        >
          {queued
            ? 'Searching for an opponent…'
            : practice
              ? `Play vs bot${shownSelected.length === 1 ? ` · ${MODE_INFO[practiceModeFor(shownSelected[0])].name}` : ''}`
              : 'Queue'}
        </button>

        {!connected && <div className="connection-note">Connecting to the arena…</div>}

        {error && (
          <div className="lobby__error" role="alert">
            {error}
          </div>
        )}
      </section>

      <section className="home-recent-strip" aria-label="Recent matches">
        <div className="home-recent-strip__head">
          <h2 className="home-recent-strip__title">Recent matches</h2>
          <span className="home-recent-strip__sub">Last five</span>
        </div>
        {recent && recent.matches.length > 0 ? (
          <div className="home-recent-strip__rail">
            {recent.matches.slice(0, 5).map(match => (
              <article key={match.matchId} className={`home-recent-match home-recent-match--${match.result}`}>
                <span className="home-recent-match__result">
                  {match.result === 'win' ? 'Win' : match.result === 'loss' ? 'Loss' : 'Draw'}
                </span>
                <span className="home-recent-match__mode">{MODE_INFO[match.mode].name}</span>
                <span className="home-recent-match__opp">vs {match.opponent}</span>
                <span className="home-recent-match__meta">{formatAgo(match.endedAt)}</span>
                {match.replayId && onOpenReplay && (
                  <button
                    className="home-recent-match__replay"
                    type="button"
                    onClick={() => onOpenReplay?.(match.matchId)}
                  >
                    Watch replay
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="home-recent-strip__empty">
            {recent ? 'No matches yet — your first duel will show here.' : 'No recent matches.'}
          </p>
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
                <p className="bot-modal__sub">
                  Choose the difficulty. The bot takes the second seat and plays on its own.
                </p>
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
