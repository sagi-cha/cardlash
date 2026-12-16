import { useEffect, useState } from 'react';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
  isAdmin: boolean;
  hasAvatar: boolean;
  avatarUrl: string | null;
}

interface AdminSurveyAnswer {
  userId: string;
  name: string;
  email: string;
  value: number | string;
  completedAt: number;
}

interface AdminQuestion {
  id: string;
  label: string;
  type: 'rating' | 'freehand';
  answers: AdminSurveyAnswer[];
}

interface AdminOverview {
  stats: {
    registeredUsers: number;
    completedSurveys: number;
    skippedSurveys: number;
    averageRatings: Record<'q1' | 'q2' | 'q7', number | null>;
    ratingDistributions: Record<'q1' | 'q2' | 'q7', number[]>;
  };
  questions: AdminQuestion[];
  users: AdminUserRow[];
}

const RATING_IDS: Array<'q1' | 'q2' | 'q7'> = ['q1', 'q2', 'q7'];

function formatDate(value: string | number): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export function AdminPanel({ currentUserId }: { currentUserId: string }) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    void fetch('/api/admin/overview')
      .then(async res => {
        if (!res.ok) throw new Error('Could not load admin data.');
        return (await res.json()) as AdminOverview;
      })
      .then(setData)
      .catch(() => setError('Could not load admin data.'));
  };

  useEffect(() => {
    load();
  }, []);

  const clearAvatar = async (userId: string) => {
    if (busyId) return;
    setBusyId(userId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/clear-avatar`, { method: 'POST' });
      if (!res.ok) throw new Error('Could not clear avatar.');
      load();
    } catch {
      setError('Could not clear avatar.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteUser = async (userId: string, name: string) => {
    if (busyId) return;
    if (!window.confirm(`Delete ${name}'s account, stats, avatar and survey responses permanently?`)) return;
    setBusyId(userId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete user.');
      load();
    } catch {
      setError('Could not delete user.');
    } finally {
      setBusyId(null);
    }
  };

  if (!data) {
    return (
      <section className="home-panel">
        <h2 className="home-panel__title">Admin</h2>
        {error ? <div className="lobby__error" role="alert">{error}</div> : <div className="home-panel__sub">Loading…</div>}
      </section>
    );
  }

  const { stats, questions, users } = data;

  return (
    <div className="admin-panel">
      <section className="home-panel">
        <h2 className="home-panel__title">Admin overview</h2>
        {error && <div className="lobby__error" role="alert">{error}</div>}
        <div className="admin-stats">
          <div className="stat-card"><span>Registered users</span><b>{stats.registeredUsers}</b></div>
          <div className="stat-card"><span>Completed surveys</span><b>{stats.completedSurveys}</b></div>
          <div className="stat-card"><span>Skipped surveys</span><b>{stats.skippedSurveys}</b></div>
          {RATING_IDS.map(id => (
            <div key={id} className="stat-card">
              <span>Avg Q{id.slice(1)}</span>
              <b>{stats.averageRatings[id] ?? '—'}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="home-panel">
        <h2 className="home-panel__title">Rating distributions</h2>
        <div className="admin-distributions">
          {RATING_IDS.map(id => (
            <div key={id} className="admin-distribution">
              <h3>Question {id.slice(1)}</h3>
              <div className="admin-distribution__row">
                {stats.ratingDistributions[id].map((count, rating) => (
                  <div key={rating} className="admin-distribution__cell">
                    <span className="admin-distribution__rating">{rating}</span>
                    <span className="admin-distribution__count">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-panel">
        <h2 className="home-panel__title">Survey answers by question</h2>
        <div className="admin-questions">
          {questions.map(question => (
            <div key={question.id} className="admin-question">
              <h3>
                Q{question.id.slice(1)} · {question.label}
              </h3>
              {question.answers.length === 0 ? (
                <div className="home-panel__sub">No answers yet.</div>
              ) : (
                <ul className="admin-answers">
                  {question.answers.map((answer, index) => (
                    <li key={`${answer.userId}-${index}`}>
                      <span className="admin-answer__meta">
                        {answer.name} ({answer.email}) · {formatDate(answer.completedAt)}
                      </span>
                      <span className="admin-answer__value">{String(answer.value)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="home-panel">
        <h2 className="home-panel__title">Registered users</h2>
        <div className="lb-table-wrap">
          <table className="lb-table admin-users-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Games</th>
                <th>Wins</th>
                <th>Admin</th>
                <th>Avatar</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <span className="lb-player">
                      <span className="lb-avatar">
                        {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : user.name.slice(0, 1).toUpperCase()}
                      </span>
                      {user.name}
                    </span>
                  </td>
                  <td>{user.email}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>{user.gamesPlayed}</td>
                  <td>{user.wins}</td>
                  <td>{user.isAdmin ? 'Yes' : 'No'}</td>
                  <td>{user.hasAvatar ? 'Yes' : 'No'}</td>
                  <td>
                    <div className="admin-user-actions">
                      <button
                        className="ghost-btn ghost-btn--sm"
                        type="button"
                        disabled={!user.hasAvatar || busyId === user.id}
                        onClick={() => void clearAvatar(user.id)}
                      >
                        Clear avatar
                      </button>
                      <button
                        className="danger-btn admin-delete-btn"
                        type="button"
                        disabled={user.id === currentUserId || busyId === user.id}
                        onClick={() => void deleteUser(user.id, user.name)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
