import { useEffect, useState } from 'react';

import type { PlayerSearchEntry, PlayerSearchPayload } from '../shared/competitive';
import type { ClassId } from '../shared/types';
import { ClassEmblem, PlayerAvatar } from './Profile';
import './players.css';

/** Search rows may carry optional class/rank fields alongside the frozen contract. */
interface PlayerSearchRow extends PlayerSearchEntry {
  classId?: ClassId | null;
  rank?: number | null;
}

export interface PlayersProps {
  /** Signed-in account's username, marked as "You" in results. */
  currentUsername?: string | null;
  /** Pre-filled search text when the tab opens from elsewhere. */
  initialQuery?: string;
  /** Opens a player's public profile. */
  onOpenProfile: (username: string) => void;
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16.5 16.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Players({ currentUsername = null, initialQuery = '', onOpenProfile }: PlayersProps) {
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery.trim());
  const [players, setPlayers] = useState<PlayerSearchEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setSearch(query.trim()), 250);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!search) {
      setPlayers(null);
      setError(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setPlayers(null);
    setError(null);
    setLoading(true);
    void fetch(`/api/players?q=${encodeURIComponent(search)}`, { signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error('Could not search players.');
        return (await res.json()) as PlayerSearchPayload;
      })
      .then(data => {
        if (!controller.signal.aborted) setPlayers(data.players);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setPlayers(null);
        setError(err instanceof Error ? err.message : 'Could not search players.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [search]);

  const needle = search.toLowerCase();
  const rows: PlayerSearchRow[] = (players ?? []).filter(entry =>
    entry.username.toLowerCase().startsWith(needle),
  );

  return (
    <div className="players-page">
      <section className="home-panel players-page__search-panel">
        <h1 className="home-panel__title">Players</h1>
        <p className="home-panel__sub">Search by username, then open a profile for ratings, decks and match history.</p>
        <div className="players-search">
          <span className="players-search__icon">
            <SearchIcon />
          </span>
          <input
            className="lobby__input players-search__input"
            type="search"
            value={query}
            placeholder="Search players…"
            aria-label="Search players by username"
            autoComplete="off"
            spellCheck={false}
            onChange={event => setQuery(event.target.value)}
          />
        </div>
        {error && (
          <p className="lobby__error" role="alert">
            {error}
          </p>
        )}
      </section>

      <section className="home-panel players-page__results" aria-live="polite">
        {!search && <p className="home-panel__sub players-page__hint">Type a username to find players.</p>}
        {search && loading && <p className="home-panel__sub">Searching…</p>}
        {search && !loading && !error && players != null && rows.length === 0 && (
          <p className="home-panel__sub">No players match “{search}”.</p>
        )}
        {rows.length > 0 && (
          <>
            <div className="players-list__head" aria-hidden="true">
              <span>Player</span>
              <span>Class</span>
              <span>Rating</span>
              <span>Rank</span>
              <span />
            </div>
            <ul className="players-list">
              {rows.map(entry => (
                <li key={entry.userId}>
                  <button className="players-row" type="button" onClick={() => onOpenProfile(entry.username)}>
                    <span className="players-row__player">
                      <PlayerAvatar name={entry.username} avatarUrl={entry.avatarUrl} size="sm" />
                      <span className="players-row__name">{entry.username}</span>
                      {currentUsername && entry.username.toLowerCase() === currentUsername.toLowerCase() && (
                        <span className="players-row__you">You</span>
                      )}
                    </span>
                    <span className="players-row__class">
                      <ClassEmblem classId={entry.classId ?? null} size="sm" />
                    </span>
                    <span className="players-row__rating">{entry.rating ?? 'Unrated'}</span>
                    <span className="players-row__rank">{entry.rank != null ? `#${entry.rank}` : '–'}</span>
                    <span className="players-row__chevron" aria-hidden="true">
                      ›
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
