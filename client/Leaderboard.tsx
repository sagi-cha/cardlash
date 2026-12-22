import { useEffect, useState } from 'react';

import type { LeaderboardPayload, LeaderboardType } from '../shared/competitive';
import { GAME_MODES, MODE_INFO } from '../shared/modes';
import type { GameMode } from '../shared/types';
import { formatSeason, PlayerAvatar } from './Profile';
import './players.css';

const BOARDS: readonly { id: LeaderboardType; label: string }[] = [
  { id: 'rating', label: 'Rating' },
  { id: 'wins', label: 'Wins' },
  { id: 'daily', label: 'Daily' },
];

const VALUE_LABELS: Record<LeaderboardType, string> = {
  rating: 'Rating',
  wins: 'Wins',
  daily: 'Score',
};

const EMPTY_TEXT: Record<LeaderboardType, string> = {
  rating: 'No ranked players yet this season.',
  wins: 'No wins recorded in this mode yet.',
  daily: 'No daily scores yet today.',
};

const BOARD_SUBTITLE: Record<LeaderboardType, string> = {
  rating: 'Top 50 of the current season',
  wins: 'Most wins per game mode',
  daily: 'Best daily challenge scores',
};

export interface LeaderboardProps {
  /** Signed-in account's username, highlighted in the table. */
  currentUsername?: string | null;
  /** Opens a player's public profile. */
  onOpenProfile: (username: string) => void;
}

export function Leaderboard({ currentUsername = null, onOpenProfile }: LeaderboardProps) {
  const [type, setType] = useState<LeaderboardType>('rating');
  const [mode, setMode] = useState<GameMode>(GAME_MODES[0] ?? 'duels');
  const [payload, setPayload] = useState<LeaderboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const modeParam = type === 'wins' ? mode : null;

  useEffect(() => {
    const controller = new AbortController();
    setPayload(null);
    setError(null);
    const params = new URLSearchParams({ type });
    if (modeParam) params.set('mode', modeParam);
    void fetch(`/api/leaderboard?${params.toString()}`, { signal: controller.signal })
      .then(async res => {
        if (!res.ok) throw new Error('Could not load the leaderboard.');
        return (await res.json()) as LeaderboardPayload;
      })
      .then(data => {
        if (!controller.signal.aborted) setPayload(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Could not load the leaderboard.');
      });
    return () => controller.abort();
  }, [type, modeParam]);

  const isMe = (username: string) =>
    currentUsername != null && username.toLowerCase() === currentUsername.toLowerCase();

  return (
    <section className="home-panel lb-page">
      <h2 className="home-panel__title">Leaderboard</h2>
      <p className="home-panel__sub">
        {BOARD_SUBTITLE[type]}
        {payload?.season ? ` · ${formatSeason(payload.season)}` : ''}
      </p>

      <div className="lb-metrics" role="tablist" aria-label="Leaderboard type">
        {BOARDS.map(board => (
          <button
            key={board.id}
            type="button"
            role="tab"
            aria-selected={type === board.id}
            className={`lb-metric${type === board.id ? ' lb-metric--active' : ''}`}
            onClick={() => setType(board.id)}
          >
            {board.label}
          </button>
        ))}
      </div>

      {type === 'wins' && (
        <div className="lb-metrics lb-metrics--modes" role="tablist" aria-label="Game mode">
          {GAME_MODES.map(gameMode => (
            <button
              key={gameMode}
              type="button"
              role="tab"
              aria-selected={mode === gameMode}
              className={`lb-metric${mode === gameMode ? ' lb-metric--active' : ''}`}
              onClick={() => setMode(gameMode)}
            >
              {MODE_INFO[gameMode].name}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="lobby__error" role="alert">
          {error}
        </p>
      )}
      {!payload && !error && <p className="home-panel__sub">Loading…</p>}
      {payload && payload.entries.length === 0 && <p className="home-panel__sub">{EMPTY_TEXT[type]}</p>}
      {payload && payload.entries.length > 0 && (
        <div className="lb-table-wrap">
          <table className="lb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>{VALUE_LABELS[type]}</th>
                <th>Games</th>
              </tr>
            </thead>
            <tbody>
              {payload.entries.map(entry => (
                <tr key={entry.userId} className={isMe(entry.username) ? 'lb-row--me' : undefined}>
                  <td className={`lb-rank${entry.rank <= 3 ? ' lb-rank--top' : ''}`}>{entry.rank}</td>
                  <td>
                    <button
                      className="lb-player lb-player--link"
                      type="button"
                      onClick={() => onOpenProfile(entry.username)}
                    >
                      <PlayerAvatar name={entry.username} avatarUrl={entry.avatarUrl} size="sm" />
                      <span>{entry.username}</span>
                      {isMe(entry.username) && <span className="lb-you">You</span>}
                    </button>
                  </td>
                  <td className="lb-value">{entry.value}</td>
                  <td>{entry.gamesPlayed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
