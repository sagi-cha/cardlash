import { useEffect, useMemo, useState } from 'react';
import type { RulesetId } from '../shared/types';
import { AdminAnalytics } from './AdminAnalytics';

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
  ruleset: RulesetId;
}

interface Respondent {
  userId: string;
  name: string;
  completedAt: number;
  answers: Record<string, number | string>;
}

type AdminSection = 'survey' | 'analytics' | 'users' | 'reports';
type BugReportStatus = 'open' | 'in_progress' | 'planned' | 'resolved' | 'rejected';

interface AdminBugReport {
  id: number;
  authorId: string;
  authorName: string;
  authorEmail: string;
  body: string;
  status: BugReportStatus;
  createdAt: number;
  updatedAt: number;
}

const BUG_STATUS_OPTIONS: Array<{ value: BugReportStatus; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'planned', label: 'Planned' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
];

const BUG_STATUS_LABELS: Record<BugReportStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  planned: 'Planned',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

const RATING_COLORS: Record<string, string> = {
  q1: '#ffe294',
  q2: '#8fc6ff',
  q7: '#7fe0a0',
};

function formatDate(value: string | number): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function getAvg(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatAvg(avg: number | null): string {
  if (avg === null) return '—';
  return Number.isInteger(avg) ? String(avg) : avg.toFixed(1).replace(/\.0$/, '');
}

/** Smooth Gaussian KDE curve on the 0..10 scale, mapped to a 1000x56 SVG viewBox. */
function buildDensityPath(votes: number[]): string {
  const width = 1000;
  const height = 56;
  if (votes.length === 0) return `M 0,${height} L ${width},${height} Z`;

  const steps = 100;
  const sigma = 0.65;
  const raw: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const xValue = (i / steps) * 10;
    let density = 0;
    for (const vote of votes) {
      const z = (xValue - vote) / sigma;
      density += Math.exp(-0.5 * z * z);
    }
    raw.push(density);
  }

  const maxDensity = Math.max(...raw, 0.0001);
  const points = raw.map((density, i) => {
    const x = (i / steps) * width;
    const y = height - (density / maxDensity) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return `M 0,${height} L ${points.join(' L ')} L ${width},${height} Z`;
}

export function AdminPanel({ currentUserId }: { currentUserId: string }) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [view, setView] = useState<'question' | 'respondent'>('question');
  const [hideEmpty, setHideEmpty] = useState(false);
  const [textOnly, setTextOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [section, setSection] = useState<AdminSection>('survey');
  const [reports, setReports] = useState<AdminBugReport[] | null>(null);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [reportBusyId, setReportBusyId] = useState<number | null>(null);
  const [rulesetBusy, setRulesetBusy] = useState(false);

  const load = () => {
    void fetch('/api/admin/overview')
      .then(async res => {
        if (!res.ok) throw new Error('Could not load admin data.');
        return (await res.json()) as AdminOverview;
      })
      .then(setData)
      .catch(() => setError('Could not load admin data.'));
  };

  const loadReports = () => {
    void fetch('/api/admin/bug-reports')
      .then(async res => {
        if (!res.ok) throw new Error('Could not load bug reports.');
        return (await res.json()) as { reports: AdminBugReport[] };
      })
      .then(payload => {
        setReports(payload.reports);
        setReportsError(null);
      })
      .catch(() => setReportsError('Could not load bug reports.'));
  };

  useEffect(() => {
    load();
    loadReports();
  }, []);

  const changeRuleset = async (ruleset: RulesetId) => {
    if (rulesetBusy) return;
    setRulesetBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/ruleset', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ruleset }),
      });
      if (!res.ok) throw new Error('Could not change ruleset.');
      setData(prev => (prev ? { ...prev, ruleset } : prev));
    } catch {
      setError('Could not change ruleset.');
    } finally {
      setRulesetBusy(false);
    }
  };

  const updateReportStatus = async (reportId: number, status: BugReportStatus) => {
    if (reportBusyId !== null) return;
    setReportBusyId(reportId);
    setReportsError(null);
    try {
      const res = await fetch(`/api/admin/bug-reports/${reportId}/status`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? 'Could not update bug report.');
      loadReports();
    } catch {
      setReportsError('Could not update bug report.');
    } finally {
      setReportBusyId(null);
    }
  };

  const deleteReport = async (report: AdminBugReport) => {
    if (reportBusyId !== null) return;
    if (!window.confirm(`Delete the bug report from ${report.authorName} (${report.authorEmail}) permanently?`)) return;
    setReportBusyId(report.id);
    setReportsError(null);
    try {
      const res = await fetch(`/api/admin/bug-reports/${report.id}`, { method: 'DELETE' });
      const payload = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(payload.error ?? 'Could not delete bug report.');
      loadReports();
    } catch {
      setReportsError('Could not delete bug report.');
    } finally {
      setReportBusyId(null);
    }
  };

  const respondents = useMemo<Respondent[]>(() => {
    if (!data) return [];
    const map = new Map<string, Respondent>();
    for (const question of data.questions) {
      for (const answer of question.answers) {
        let respondent = map.get(answer.userId);
        if (!respondent) {
          respondent = {
            userId: answer.userId,
            name: answer.name,
            completedAt: answer.completedAt,
            answers: {},
          };
          map.set(answer.userId, respondent);
        }
        respondent.answers[question.id] = answer.value;
      }
    }
    return [...map.values()].sort((a, b) => b.completedAt - a.completedAt);
  }, [data]);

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
  const completed = stats.completedSurveys;
  const pending = Math.max(0, stats.registeredUsers - completed - stats.skippedSurveys);
  const completedPct = stats.registeredUsers ? Math.round((completed / stats.registeredUsers) * 100) : 0;
  const skippedPct = stats.registeredUsers ? Math.round((stats.skippedSurveys / stats.registeredUsers) * 100) : 0;
  const ratingQuestions = questions.filter(question => question.type === 'rating');
  const textQuestions = questions.filter(question => question.type === 'freehand');
  const query = search.trim().toLowerCase();

  const filteredQuestions = questions
    .map(question => ({
      ...question,
      answers: question.answers.filter(answer => answer.value !== '' && answer.value != null),
    }))
    .filter(question => {
      if (hideEmpty && question.answers.length === 0) return false;
      if (textOnly && question.type !== 'freehand') return false;
      if (!query) return true;
      const matchQuestion = question.label.toLowerCase().includes(query) || question.id.toLowerCase().includes(query);
      const matchAnswer = question.answers.some(
        answer =>
          answer.name.toLowerCase().includes(query) ||
          String(answer.value).toLowerCase().includes(query),
      );
      return matchQuestion || matchAnswer;
    });

  const filteredRespondents = respondents.filter(respondent => {
    if (!query) return true;
    const matchUser = respondent.name.toLowerCase().includes(query);
    const matchText = Object.values(respondent.answers).some(value => String(value).toLowerCase().includes(query));
    return matchUser || matchText;
  });

  return (
    <div className="admin-panel">
      <div className="admin-subtabs" role="tablist" aria-label="Admin sections">
        <div className="admin-segmented">
          {(
            [
              ['survey', 'Survey'],
              ['analytics', 'Analytics'],
              ['users', 'Users'],
              ['reports', 'Reports'],
            ] as Array<[AdminSection, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={section === id}
              className={`admin-seg-btn${section === id ? ' active' : ''}`}
              onClick={() => setSection(id)}
            >
              {label}
              {id === 'reports' && reports ? ` (${reports.length})` : ''}
            </button>
          ))}
        </div>
        <div className="admin-segmented" role="group" aria-label="Ruleset for new games">
          {(['classic', 'experimental'] as const).map(id => (
            <button
              key={id}
              type="button"
              aria-pressed={data.ruleset === id}
              className={`admin-seg-btn${data.ruleset === id ? ' active' : ''}`}
              disabled={rulesetBusy}
              onClick={() => void changeRuleset(id)}
            >
              {id === 'classic' ? 'Classic rules' : 'Experimental rules'}
            </button>
          ))}
        </div>
      </div>

      {section === 'survey' && (
        <>
      <section className="home-panel">
        <h2 className="home-panel__title">Admin overview</h2>
        <p className="home-panel__sub">Cardlash playtest survey funnel and headline scores.</p>
        {error && <div className="lobby__error" role="alert">{error}</div>}
        <div className="admin-overview-groups">
          <div>
            <div className="admin-group-label">Participation</div>
            <div className="admin-kpi-grid">
              <div className="admin-kpi">
                <span className="admin-kpi__label">Registered</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{stats.registeredUsers}</span>
                </div>
                <span className="admin-kpi__hint">{pending} pending response</span>
              </div>
              <div className="admin-kpi">
                <span className="admin-kpi__label">Completed</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{completed}</span>
                  <span className="admin-kpi__unit">({completedPct}%)</span>
                </div>
                <span className="admin-kpi__hint">Submitted survey</span>
              </div>
              <div className="admin-kpi">
                <span className="admin-kpi__label">Skipped</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{stats.skippedSurveys}</span>
                  <span className="admin-kpi__unit">({skippedPct}%)</span>
                </div>
                <span className="admin-kpi__hint">Opted out</span>
              </div>
            </div>
          </div>
          <div>
            <div className="admin-group-label">Average ratings (0–10 scale)</div>
            <div className="admin-kpi-grid">
              <div className="admin-kpi">
                <span className="admin-kpi__label">Q1 · Enjoyment</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{formatAvg(stats.averageRatings.q1)}</span>
                  <span className="admin-kpi__unit">/ 10</span>
                </div>
                <span className="admin-kpi__hint">Enjoyed Cardlash</span>
              </div>
              <div className="admin-kpi">
                <span className="admin-kpi__label">Q2 · Core idea</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{formatAvg(stats.averageRatings.q2)}</span>
                  <span className="admin-kpi__unit">/ 10</span>
                </div>
                <span className="admin-kpi__hint">1v1 PvP card battler</span>
              </div>
              <div className="admin-kpi">
                <span className="admin-kpi__label">Q7 · Full game</span>
                <div className="admin-kpi__value-row">
                  <span className="admin-kpi__value">{formatAvg(stats.averageRatings.q7)}</span>
                  <span className="admin-kpi__unit">/ 10</span>
                </div>
                <span className="admin-kpi__hint">Likely to play</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-panel">
        <h2 className="home-panel__title">Rating distributions</h2>
        <p className="home-panel__sub">Smoothed distribution and average score. Hover along 0–10 for exact counts.</p>
        <div className="admin-menti">
          <div className="admin-menti__rows">
            {ratingQuestions.map(question => {
              const votes = question.answers
                .map(answer => answer.value)
                .filter((value): value is number => typeof value === 'number');
              const avg = getAvg(votes);
              const avgPct = avg !== null ? (avg / 10) * 100 : 0;
              const counts = Array.from({ length: 11 }, () => 0);
              for (const vote of votes) {
                if (vote >= 0 && vote <= 10) counts[vote] += 1;
              }
              const color = RATING_COLORS[question.id] ?? '#ffe294';
              const gradientId = `admin-menti-grad-${question.id}`;
              return (
                <div key={question.id} className="admin-menti__row">
                  <div className="admin-menti__head">
                    <div className="admin-menti__label">
                      <span className="admin-menti__tag">Q{question.id.slice(1)}</span>
                      {question.label}
                    </div>
                    <div className="admin-menti__meta">
                      {votes.length} response{votes.length === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div className="admin-track">
                    <svg className="admin-track__density" viewBox="0 0 1000 56" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
                          <stop offset="100%" stopColor={color} stopOpacity="0.04" />
                        </linearGradient>
                      </defs>
                      <path d={buildDensityPath(votes)} fill={`url(#${gradientId})`} />
                    </svg>
                    <div className="admin-track__base" />
                    <div className="admin-track__fill" style={{ width: `${avgPct}%`, background: color }} />
                    {avg !== null && (
                      <div className="admin-track__avg" style={{ left: `${avgPct}%`, background: color }}>
                        {avg.toFixed(1)}
                      </div>
                    )}
                    <div className="admin-track__zones">
                      {counts.map((count, score) => {
                        const pct = votes.length ? Math.round((count / votes.length) * 100) : 0;
                        return (
                          <div
                            key={score}
                            className={`admin-track__zone${score === 0 ? ' edge-left' : ''}${score === 10 ? ' edge-right' : ''}`}
                            style={{ left: `${score * 10}%` }}
                            data-tip={`Score ${score}: ${count} vote${count === 1 ? '' : 's'} (${pct}%)`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="admin-menti__axis">
            <div className="admin-axis__ticks">
              {Array.from({ length: 11 }, (_, tick) => (
                <span key={tick} className="admin-axis__tick" style={{ left: `${tick * 10}%` }}>
                  {tick}
                </span>
              ))}
            </div>
            <div className="admin-axis__anchors">
              <span>Not at all / Unlikely</span>
              <span>Neutral</span>
              <span>Extremely / Very likely</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-panel">
        <h2 className="home-panel__title">Survey answers</h2>
        <p className="home-panel__sub">Inspect feedback by question or per individual player.</p>
        <div className="admin-toolbar">
          <div className="admin-toolbar__left">
            <div className="admin-segmented">
              <button
                type="button"
                className={`admin-seg-btn${view === 'question' ? ' active' : ''}`}
                onClick={() => setView('question')}
              >
                By Question ({questions.length})
              </button>
              <button
                type="button"
                className={`admin-seg-btn${view === 'respondent' ? ' active' : ''}`}
                onClick={() => setView('respondent')}
              >
                By Respondent ({respondents.length})
              </button>
            </div>
            {view === 'question' && (
              <>
                <button
                  type="button"
                  className={`admin-chip${hideEmpty ? ' active' : ''}`}
                  onClick={() => setHideEmpty(value => !value)}
                >
                  Hide unanswered
                </button>
                <button
                  type="button"
                  className={`admin-chip${textOnly ? ' active' : ''}`}
                  onClick={() => setTextOnly(value => !value)}
                >
                  Open-ended only
                </button>
              </>
            )}
          </div>
          <div className="admin-toolbar__right">
            <input
              type="search"
              className="admin-search"
              placeholder="Search questions, users, text..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>
        </div>

        {view === 'question' ? (
          filteredQuestions.length === 0 ? (
            <div className="admin-empty">No questions match the current filters.</div>
          ) : (
            <div className="admin-questions">
              {filteredQuestions.map(question => {
                const hasAnswers = question.answers.length > 0;
                const matchQuestion =
                  !query ||
                  question.label.toLowerCase().includes(query) ||
                  question.id.toLowerCase().includes(query);
                const visibleAnswers = matchQuestion
                  ? question.answers
                  : question.answers.filter(
                      answer =>
                        answer.name.toLowerCase().includes(query) ||
                        String(answer.value).toLowerCase().includes(query),
                    );
                return (
                  <div key={question.id} className={`admin-q-card${hasAnswers ? '' : ' is-empty'}`}>
                    <div className="admin-q-head">
                      <div className="admin-q-title">
                        <span className="admin-q-num">Q{question.id.slice(1)}</span>
                        <span>{question.label}</span>
                      </div>
                      <div className="admin-q-badges">
                        <span className="admin-badge">
                          {question.type === 'rating' ? 'Rating 0–10' : 'Open text'}
                        </span>
                        <span className={`admin-badge${hasAnswers ? ' has-data' : ''}`}>
                          {question.answers.length} {question.answers.length === 1 ? 'answer' : 'answers'}
                        </span>
                      </div>
                    </div>
                    {hasAnswers && (
                      <div className="admin-answer-list">
                        {visibleAnswers.map((answer, index) =>
                          question.type === 'rating' ? (
                            <div key={`${answer.userId}-${index}`} className="admin-answer-row">
                              <div className="admin-answer-meta">
                                <strong>{answer.name}</strong> · {formatDate(answer.completedAt)}
                              </div>
                              <div className="admin-score-pill">{String(answer.value)} / 10</div>
                            </div>
                          ) : (
                            <div key={`${answer.userId}-${index}`} className="admin-answer-row is-text">
                              <div className="admin-answer-meta">
                                <strong>{answer.name}</strong> · {formatDate(answer.completedAt)}
                              </div>
                              <div className="admin-answer-body">{String(answer.value)}</div>
                            </div>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : filteredRespondents.length === 0 ? (
          <div className="admin-empty">No respondents match “{search}”.</div>
        ) : (
          <div className="admin-respondents">
            {filteredRespondents.map(respondent => (
              <div key={respondent.userId} className="admin-respondent">
                <div className="admin-respondent__top">
                  <div className="admin-answer-meta">
                    <strong>{respondent.name}</strong> · {formatDate(respondent.completedAt)}
                  </div>
                  <div className="admin-respondent__scores">
                    {ratingQuestions.map(question => (
                      <div key={question.id} className="admin-mini-score">
                        Q{question.id.slice(1)}:
                        <strong>
                          {respondent.answers[question.id] != null
                            ? `${respondent.answers[question.id]}/10`
                            : '—'}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="admin-respondent__grid">
                  {textQuestions.map(question => {
                    const value = respondent.answers[question.id];
                    return (
                      <div key={question.id} className="admin-respondent__qa">
                        <div className="admin-respondent__q">
                          Q{question.id.slice(1)} · {question.label}
                        </div>
                        <div className={`admin-respondent__a${value ? '' : ' is-empty'}`}>
                          {value ? String(value) : 'Skipped / no comment'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
        </>
      )}

      {section === 'analytics' && <AdminAnalytics />}

      {section === 'users' && (
      <section className="home-panel">
        <h2 className="home-panel__title">Registered users</h2>
        {error && <div className="lobby__error" role="alert">{error}</div>}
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
      )}

      {section === 'reports' && (
        <section className="home-panel">
          <h2 className="home-panel__title">Bug reports</h2>
          <p className="home-panel__sub">
            Reports submitted by signed-in players. Change a status as you triage them.
          </p>
          {reportsError && <div className="lobby__error" role="alert">{reportsError}</div>}
          {!reports && !reportsError && <div className="admin-empty">Loading bug reports…</div>}
          {reports && reports.length === 0 && (
            <div className="admin-empty">No bug reports yet. The arena is suspiciously calm.</div>
          )}
          {reports && reports.length > 0 && (
            <div className="admin-reports">
              {reports.map(report => (
                <article key={report.id} className="admin-report">
                  <div className="admin-report__top">
                    <div className="admin-report__meta">
                      <strong>{report.authorName}</strong>
                      <span>{report.authorEmail}</span>
                      <span>· {formatDate(report.createdAt)}</span>
                      <span className={`bug-status bug-status--${report.status}`}>
                        {BUG_STATUS_LABELS[report.status]}
                      </span>
                    </div>
                    <div className="admin-report__actions">
                      <select
                        className="admin-search admin-select"
                        aria-label={`Status for ${report.authorName}'s report`}
                        value={report.status}
                        disabled={reportBusyId === report.id}
                        onChange={event => void updateReportStatus(report.id, event.target.value as BugReportStatus)}
                      >
                        {BUG_STATUS_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <button
                        className="danger-btn admin-delete-btn"
                        type="button"
                        disabled={reportBusyId === report.id}
                        onClick={() => void deleteReport(report)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="admin-report__body">{report.body}</div>
                  <div className="admin-report__dates">Updated {formatDate(report.updatedAt)}</div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
