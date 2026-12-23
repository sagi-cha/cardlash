import { useEffect, useState, type FormEvent } from 'react';

const MAX_BODY = 2000;

type BugStatus = 'open' | 'in_progress' | 'planned' | 'resolved' | 'rejected';

interface BugReport {
  id: number;
  body: string;
  status: BugStatus;
  createdAt: number;
  updatedAt: number;
}

const STATUS_LABELS: Record<BugStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  planned: 'Planned',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

function formatDate(value: number): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function BugIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 8.5a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0z" />
      <path d="M9.5 5.5 8 3.5M14.5 5.5 16 3.5M8 10H4.5M8 13H5M8 16l-2.5 2M16 10h3.5M16 13h3M16 16l2.5 2" />
      <path d="M12 8v8" />
    </svg>
  );
}

export function BugReportLauncher({
  user,
  showLabel = false,
}: {
  user: { id: string; name: string } | null;
  showLabel?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState('');
  const [reports, setReports] = useState<BugReport[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setMessage(null);
    setError(null);
    if (!userId) {
      setReports(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setReports(null);
    void fetch('/api/bug-reports')
      .then(async res => {
        if (!res.ok) throw new Error('Could not load your reports.');
        return (await res.json()) as { reports: BugReport[] };
      })
      .then(data => {
        if (!cancelled) setReports(data.reports);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your reports.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId]);

  const openModal = () => {
    setOpen(true);
    setError(null);
    setMessage(null);
  };

  const closeModal = () => {
    if (submitting) return;
    setOpen(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || submitting) return;
    const trimmed = body.trim();
    if (!trimmed) {
      setError('Describe the bug before submitting.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/bug-reports', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ body: trimmed }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not send the bug report.');
        return;
      }
      setBody('');
      setMessage('Bug report sent.');
      const listRes = await fetch('/api/bug-reports');
      if (listRes.ok) {
        const list = (await listRes.json()) as { reports: BugReport[] };
        setReports(list.reports);
      }
    } catch {
      setError('Could not send the bug report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        className="bug-launcher"
        type="button"
        aria-label="Report a bug"
        title="Report a bug"
        aria-haspopup="dialog"
        onClick={openModal}
      >
        <BugIcon />
        {showLabel && <span className="bug-launcher__label">Report a bug</span>}
      </button>
      {open && (
        <div
          className="bug-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bug-report-title"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="bug-modal">
            <div className="bug-modal__head">
              <div>
                <h2 id="bug-report-title">Report a bug</h2>
                <p className="bug-modal__sub">Tell us what broke and how it happened.</p>
              </div>
              <button className="ghost-btn ghost-btn--sm" type="button" onClick={closeModal} disabled={submitting}>
                Close
              </button>
            </div>

            {!user ? (
              <div className="bug-signin">
                <p>Sign in to send a bug report and follow its status.</p>
                <p className="bug-signin__hint">Use the sign-in form on the Play or Settings tab, then come back here.</p>
              </div>
            ) : (
              <>
                <form className="bug-form" onSubmit={event => void submit(event)}>
                  <label className="lobby__label" htmlFor="bug-report-body">
                    What went wrong?
                  </label>
                  <textarea
                    id="bug-report-body"
                    className="survey-textarea bug-textarea"
                    maxLength={MAX_BODY}
                    value={body}
                    autoFocus
                    placeholder="What did you do, what happened, and what did you expect?"
                    onChange={event => setBody(event.target.value)}
                  />
                  <div className="bug-form__footer">
                    <span className="bug-counter">
                      {body.length} / {MAX_BODY}
                    </span>
                    <button
                      className="gold-btn bug-submit"
                      type="submit"
                      disabled={submitting || body.trim().length === 0}
                    >
                      {submitting ? 'Sending…' : 'Send report'}
                    </button>
                  </div>
                </form>
                {error && (
                  <div className="lobby__error" role="alert">
                    {error}
                  </div>
                )}
                {message && (
                  <div className="bug-message" role="status">
                    {message}
                  </div>
                )}

                <div className="bug-reports">
                  <h3>Your reports</h3>
                  {loading && <p className="bug-reports__empty">Loading…</p>}
                  {!loading && reports && reports.length === 0 && (
                    <p className="bug-reports__empty">No bug reports yet.</p>
                  )}
                  {!loading &&
                    reports?.map(report => (
                      <article key={report.id} className="bug-report">
                        <div className="bug-report__meta">
                          <span className={`bug-status bug-status--${report.status}`}>
                            {STATUS_LABELS[report.status]}
                          </span>
                          <span className="bug-report__date">{formatDate(report.createdAt)}</span>
                        </div>
                        <div className="bug-report__body">{report.body}</div>
                      </article>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
