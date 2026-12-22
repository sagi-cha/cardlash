import { useEffect, useState } from 'react';

import { CARDS } from '../shared/cards';
import { CLASSES } from '../shared/classes';
import type {
  DeckSummary,
  DeckWritePayload,
  MatchHistoryEntry,
  ModeRecord,
  PlayerProfilePayload,
  SeasonBadge,
} from '../shared/competitive';
import { MODE_INFO } from '../shared/modes';
import type { ClassId, GameMode } from '../shared/types';
import { CLASS_ICON_SVG } from './classIcons';
import './players.css';

const ALL_MODES = Object.keys(MODE_INFO) as GameMode[];

type ProfileTab = 'overview' | 'statistics' | 'decks' | 'history';

const TABS: readonly { id: ProfileTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'decks', label: 'Decks' },
  { id: 'history', label: 'History' },
];

const RESULT_LABELS: Record<MatchHistoryEntry['result'], string> = {
  win: 'Win',
  loss: 'Loss',
  draw: 'Draw',
};

/* ================= SHARED ATOMS ================= */

export function formatSeason(season: string): string {
  const [year, name] = season.split('-');
  if (!name) return season;
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

export function PlayerAvatar({
  name,
  avatarUrl,
  size = 'md',
}: {
  name: string;
  avatarUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <span className={`player-avatar player-avatar--${size}`} aria-hidden="true">
      {avatarUrl ? <img src={avatarUrl} alt="" /> : initial}
    </span>
  );
}

export function ClassEmblem({
  classId,
  size = 'md',
}: {
  classId: ClassId | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  if (!classId) {
    return <span className={`class-emblem class-emblem--${size} class-emblem--none`} aria-hidden="true" />;
  }
  const def = CLASSES[classId];
  return (
    <span
      className={`class-emblem class-emblem--${size}`}
      title={`${def.name} - ${def.title}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[classId] }}
    />
  );
}

function CrownIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false">
      <path d="M4 8l4 3 4-6 4 6 4-3-2 10H6L4 8z" fill="currentColor" />
      <path d="M6 20h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SeasonBadgeChip({ badge, showSeason = false }: { badge: SeasonBadge; showSeason?: boolean }) {
  const placement = badge.rank != null;
  return (
    <span
      className={`season-badge season-badge--${badge.theme}${placement ? ' season-badge--placement' : ''}`}
      title={`${formatSeason(badge.season)}: ${placement ? `rank ${badge.label}` : badge.label}`}
    >
      {placement && <CrownIcon />}
      <span className="season-badge__label">{badge.label}</span>
      {showSeason && <span className="season-badge__season">{formatSeason(badge.season)}</span>}
    </span>
  );
}

function latestBadge(badges: SeasonBadge[]): SeasonBadge | null {
  return badges.reduce<SeasonBadge | null>(
    (latest, badge) => (latest && latest.awardedAt >= badge.awardedAt ? latest : badge),
    null,
  );
}

function formatDate(value: number): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '–' : date.toLocaleDateString();
}

function recordWinRate(record: { gamesPlayed: number; wins: number }): string {
  return record.gamesPlayed === 0 ? '–' : `${Math.round((record.wins / record.gamesPlayed) * 100)}%`;
}

function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

/* ================= PROFILE PAGE ================= */

export interface ProfileProps {
  /** Player whose public profile is shown. */
  username: string;
  /** Signed-in account's username; owner-only controls appear when it matches. */
  viewerUsername?: string | null;
  /** True while the viewer is queued, which locks class, deck and account changes. */
  locked?: boolean;
  onBack?: () => void;
  onOpenProfile?: (username: string) => void;
  /** Opens the replay viewer for a finished match. */
  onOpenReplay?: (matchId: string) => void;
}

export function Profile({
  username,
  viewerUsername = null,
  locked = false,
  onBack,
  onOpenProfile,
  onOpenReplay,
}: ProfileProps) {
  const [profile, setProfile] = useState<PlayerProfilePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState<ProfileTab>('overview');
  const [deckBusyId, setDeckBusyId] = useState<string | null>(null);
  const [deckError, setDeckError] = useState<string | null>(null);

  useEffect(() => {
    setTab('overview');
    setDeckError(null);
  }, [username]);

  useEffect(() => {
    const controller = new AbortController();
    setProfile(null);
    setError(null);
    void fetch(`/api/players/${encodeURIComponent(username)}`, { signal: controller.signal })
      .then(async res => {
        if (res.status === 404) throw new Error(`No player named "${username}".`);
        if (!res.ok) throw new Error('Could not load this profile.');
        return (await res.json()) as PlayerProfilePayload;
      })
      .then(data => {
        if (!controller.signal.aborted) setProfile(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Could not load this profile.');
      });
    return () => controller.abort();
  }, [username, reloadKey]);

  const toggleDeckVisibility = (deck: DeckSummary) => {
    if (deckBusyId || locked) return;
    setDeckBusyId(deck.id);
    setDeckError(null);
    const payload: DeckWritePayload = {
      name: deck.name,
      classId: deck.classId,
      cards: deck.cards,
      isPublic: !deck.isPublic,
    };
    void fetch(`/api/decks/${encodeURIComponent(deck.id)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(res => {
        if (!res.ok) throw new Error('Could not update the deck.');
        setProfile(current =>
          current
            ? {
                ...current,
                decks: current.decks.map(entry =>
                  entry.id === deck.id ? { ...entry, isPublic: !entry.isPublic } : entry,
                ),
              }
            : current,
        );
      })
      .catch((err: unknown) => {
        setDeckError(err instanceof Error ? err.message : 'Could not update the deck.');
      })
      .finally(() => setDeckBusyId(null));
  };

  const isOwner =
    profile != null && viewerUsername != null && profile.username.toLowerCase() === viewerUsername.toLowerCase();
  const latest = profile ? latestBadge(profile.badges) : null;

  return (
    <div className="players-page profile-page">
      <div className="players-page__bar">
        {onBack && (
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onBack}>
            ← Players
          </button>
        )}
      </div>

      {error && (
        <section className="home-panel">
          <p className="lobby__error" role="alert">
            {error}
          </p>
          <button className="ghost-btn" type="button" onClick={() => setReloadKey(key => key + 1)}>
            Try again
          </button>
        </section>
      )}

      {!profile && !error && (
        <section className="home-panel">
          <p className="home-panel__sub">Loading profile…</p>
        </section>
      )}

      {profile && (
        <>
          <header className="home-panel profile-page__hero">
            <PlayerAvatar name={profile.username} avatarUrl={profile.avatarUrl} size="lg" />
            <div className="profile-page__identity">
              <div className="profile-page__name-row">
                <h1 className="profile-page__name">{profile.username}</h1>
                {latest && <SeasonBadgeChip badge={latest} />}
              </div>
              <div className="profile-page__meta">
                <span className="profile-page__class">
                  <ClassEmblem classId={profile.favoriteClass} size="sm" />
                  {profile.favoriteClass ? CLASSES[profile.favoriteClass].name : 'No favorite class'}
                </span>
                <span className="profile-page__rating">{profile.rating ? profile.rating.rating : 'Unrated'}</span>
                {profile.rating?.rank != null ? (
                  <span className="profile-page__rank">#{profile.rating.rank}</span>
                ) : (
                  <span className="profile-page__rank profile-page__rank--none">Unranked</span>
                )}
              </div>
              {profile.rating && (
                <p className="profile-page__season">
                  {formatSeason(profile.rating.season.id)} season · peak {profile.rating.peak}
                </p>
              )}
            </div>
          </header>

          <nav className="profile-page__tabs" role="tablist" aria-label="Profile sections">
            {TABS.map(entry => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={tab === entry.id}
                className={`profile-page__tab${tab === entry.id ? ' profile-page__tab--active' : ''}`}
                onClick={() => setTab(entry.id)}
              >
                {entry.label}
              </button>
            ))}
          </nav>

          <section className="home-panel profile-page__panel" role="tabpanel">
            {tab === 'overview' && <OverviewTab profile={profile} />}
            {tab === 'statistics' && <StatisticsTab profile={profile} />}
            {tab === 'decks' && (
              <>
                {deckError && (
                  <p className="lobby__error" role="alert">
                    {deckError}
                  </p>
                )}
                <DecksTab
                  decks={profile.decks}
                  isOwner={isOwner}
                  locked={locked}
                  busyDeckId={deckBusyId}
                  onToggleVisibility={toggleDeckVisibility}
                />
              </>
            )}
            {tab === 'history' && (
              <HistoryTab history={profile.history} onOpenProfile={onOpenProfile} onOpenReplay={onOpenReplay} />
            )}
          </section>
        </>
      )}
    </div>
  );
}

/* ================= TABS ================= */

function OverviewTab({ profile }: { profile: PlayerProfilePayload }) {
  const { rating, stats } = profile;
  const overall = stats.overall;
  return (
    <div className="profile-overview">
      <div className="profile-overview__grid">
        <section className="profile-block">
          <h2 className="profile-block__title">Identity</h2>
          <dl className="profile-facts">
            <div className="profile-facts__row">
              <dt>Favorite class</dt>
              <dd>
                {profile.favoriteClass ? (
                  <span className="profile-facts__class">
                    <ClassEmblem classId={profile.favoriteClass} size="sm" />
                    {CLASSES[profile.favoriteClass].name}
                  </span>
                ) : (
                  'None yet'
                )}
              </dd>
            </div>
            <div className="profile-facts__row">
              <dt>Rating</dt>
              <dd>{rating ? rating.rating : 'Unrated'}</dd>
            </div>
            <div className="profile-facts__row">
              <dt>Peak rating</dt>
              <dd>{rating ? rating.peak : '–'}</dd>
            </div>
            <div className="profile-facts__row">
              <dt>Global rank</dt>
              <dd>{rating?.rank != null ? `#${rating.rank}` : 'Unranked'}</dd>
            </div>
            <div className="profile-facts__row">
              <dt>Season</dt>
              <dd>{rating ? formatSeason(rating.season.id) : '–'}</dd>
            </div>
            <div className="profile-facts__row">
              <dt>Record</dt>
              <dd>
                {overall.wins}W · {overall.losses}L · {overall.gamesPlayed} games
              </dd>
            </div>
          </dl>
        </section>

        <section className="profile-block">
          <h2 className="profile-block__title">Badges</h2>
          {profile.badges.length === 0 ? (
            <p className="profile-empty">No season badges yet. Climb the ladder to earn one.</p>
          ) : (
            <ul className="profile-badge-grid">
              {[...profile.badges]
                .sort((a, b) => b.awardedAt - a.awardedAt)
                .map(badge => (
                  <li key={`${badge.season}-${badge.label}`} className="profile-badge-grid__item">
                    <SeasonBadgeChip badge={badge} />
                    <span className="profile-badge-grid__season">{formatSeason(badge.season)}</span>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      {rating && rating.history.length > 0 && (
        <section className="profile-block profile-block--wide">
          <h2 className="profile-block__title">Season history</h2>
          <div className="lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Season</th>
                  <th>Rating</th>
                  <th>Peak</th>
                  <th>Wins</th>
                  <th>Losses</th>
                </tr>
              </thead>
              <tbody>
                {rating.history.map(entry => (
                  <tr key={entry.season}>
                    <td>{formatSeason(entry.season)}</td>
                    <td className="lb-value">{entry.rating}</td>
                    <td>{entry.peak}</td>
                    <td>{entry.wins}</td>
                    <td>{entry.losses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function StatCard({ label, record }: { label: string; record: ModeRecord }) {
  return (
    <article className="profile-stat-card">
      <span className="profile-stat-card__label">{label}</span>
      <strong className="profile-stat-card__value">{recordWinRate(record)}</strong>
      <span className="profile-stat-card__meta">
        {record.wins}W · {record.losses}L · {record.gamesPlayed} games
      </span>
      <span className="profile-stat-card__meta profile-stat-card__meta--muted">
        {record.damageDealt} damage dealt · {record.damageBlocked} blocked
      </span>
    </article>
  );
}

function StatisticsTab({ profile }: { profile: PlayerProfilePayload }) {
  const { stats } = profile;
  const modeRows = ALL_MODES.flatMap(mode => {
    const record = stats.modes[mode];
    return record ? [{ mode, record }] : [];
  });
  const classes = [...profile.classes].sort((a, b) => b.gamesPlayed - a.gamesPlayed);

  return (
    <div className="profile-statistics">
      <div className="stat-grid">
        <StatCard label="All games" record={stats.overall} />
        <StatCard label="Ranked" record={stats.ranked} />
        <StatCard label="Unranked" record={stats.unranked} />
      </div>

      <section className="profile-block">
        <h2 className="profile-block__title">By mode</h2>
        {modeRows.length === 0 ? (
          <p className="profile-empty">No games recorded yet.</p>
        ) : (
          <div className="lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Mode</th>
                  <th>Win rate</th>
                  <th>Wins</th>
                  <th>Losses</th>
                  <th>Games</th>
                  <th>Damage dealt</th>
                  <th>Damage blocked</th>
                </tr>
              </thead>
              <tbody>
                {modeRows.map(({ mode, record }) => (
                  <tr key={mode}>
                    <td>
                      <span className={`pl-mode-tag pl-mode-tag--${mode}`}>{MODE_INFO[mode].name}</span>
                    </td>
                    <td className="lb-value">{recordWinRate(record)}</td>
                    <td>{record.wins}</td>
                    <td>{record.losses}</td>
                    <td>{record.gamesPlayed}</td>
                    <td>{record.damageDealt}</td>
                    <td>{record.damageBlocked}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="profile-block">
        <h2 className="profile-block__title">By class</h2>
        {classes.length === 0 ? (
          <p className="profile-empty">No class records yet.</p>
        ) : (
          <div className="lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Win rate</th>
                  <th>Wins</th>
                  <th>Losses</th>
                  <th>Games</th>
                </tr>
              </thead>
              <tbody>
                {classes.map(entry => (
                  <tr key={entry.classId}>
                    <td>
                      <span className="profile-class-cell">
                        <ClassEmblem classId={entry.classId} size="sm" />
                        {CLASSES[entry.classId].name}
                      </span>
                    </td>
                    <td className="lb-value">{recordWinRate(entry)}</td>
                    <td>{entry.wins}</td>
                    <td>{entry.losses}</td>
                    <td>{entry.gamesPlayed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function DecksTab({
  decks,
  isOwner,
  locked,
  busyDeckId,
  onToggleVisibility,
}: {
  decks: DeckSummary[];
  isOwner: boolean;
  locked: boolean;
  busyDeckId: string | null;
  onToggleVisibility: (deck: DeckSummary) => void;
}) {
  const visible = isOwner ? decks : decks.filter(deck => deck.isPublic);
  if (visible.length === 0) {
    return <p className="profile-empty">{isOwner ? 'No saved decks yet.' : 'No public decks.'}</p>;
  }
  return (
    <div className="deck-grid">
      {visible.map(deck => {
        const copies = deck.cards.reduce((sum, card) => sum + card.copies, 0);
        return (
          <article key={deck.id} className="deck-summary">
            <header className="deck-summary__head">
              <ClassEmblem classId={deck.classId} size="sm" />
              <h3 className="deck-summary__name">{deck.name}</h3>
              <span className={`deck-summary__vis${deck.isPublic ? ' deck-summary__vis--public' : ''}`}>
                {deck.isPublic ? 'Public' : 'Private'}
              </span>
            </header>
            <p className="deck-summary__meta">
              {CLASSES[deck.classId].name} · {copies} cards · Power {deck.power}
            </p>
            <details className="deck-summary__details">
              <summary>Show cards</summary>
              <ul className="deck-summary__cards">
                {deck.cards.map(card => (
                  <li key={card.cardId}>
                    <span className="deck-summary__copies">{card.copies}×</span>
                    {CARDS[card.cardId].name}
                  </li>
                ))}
              </ul>
            </details>
            <footer className="deck-summary__foot">
              <span className="deck-summary__date">Updated {formatDate(deck.updatedAt)}</span>
              {isOwner && (
                <button
                  className="ghost-btn ghost-btn--sm"
                  type="button"
                  disabled={locked || busyDeckId !== null}
                  title={locked ? 'Unavailable while queued' : undefined}
                  onClick={() => onToggleVisibility(deck)}
                >
                  {busyDeckId === deck.id ? 'Saving…' : deck.isPublic ? 'Make private' : 'Make public'}
                </button>
              )}
            </footer>
          </article>
        );
      })}
    </div>
  );
}

function HistoryTab({
  history,
  onOpenProfile,
  onOpenReplay,
}: {
  history: MatchHistoryEntry[];
  onOpenProfile?: (username: string) => void;
  onOpenReplay?: (matchId: string) => void;
}) {
  if (history.length === 0) return <p className="profile-empty">No matches played yet.</p>;
  return (
    <ul className="history-list">
      {history.map(entry => (
        <li key={entry.matchId} className="history-row">
          <span className={`history-row__result history-row__result--${entry.result}`}>
            {RESULT_LABELS[entry.result]}
          </span>
          <span className={`pl-mode-tag pl-mode-tag--${entry.mode}`}>{MODE_INFO[entry.mode].name}</span>
          <span className="history-row__opponent">
            vs{' '}
            {onOpenProfile ? (
              <button className="history-row__player" type="button" onClick={() => onOpenProfile(entry.opponent)}>
                {entry.opponent}
              </button>
            ) : (
              entry.opponent
            )}
          </span>
          {entry.ratingDelta != null && (
            <span
              className={`history-row__delta${
                entry.ratingDelta >= 0 ? ' history-row__delta--up' : ' history-row__delta--down'
              }`}
            >
              {formatDelta(entry.ratingDelta)}
            </span>
          )}
          <span className="history-row__date">{formatDate(entry.endedAt)}</span>
          {entry.replayId && onOpenReplay && (
            <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => onOpenReplay(entry.matchId)}>
              Replay
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
