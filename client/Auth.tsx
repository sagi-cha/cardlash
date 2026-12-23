import { useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';

import type { LegalConfig } from '../shared/legal';
import { authClient } from './auth';
import { LegalPage, type LegalPageId } from './Legal';

const EMPTY_LEGAL: LegalConfig = { entity: '', contactEmail: '', address: '', jurisdiction: '', lastUpdated: '' };

export function AuthModal({ onClose, onAuthChanged }: { onClose: () => void; onAuthChanged: () => void }) {
  return (
    <div className="bot-overlay" role="presentation" onClick={onClose}>
      <div
        className="bot-modal auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="bot-modal__head">
          <div>
            <h2 id="auth-modal-title">Sign in or create an account</h2>
            <p className="bot-modal__sub">Queues, bot matches and leaderboard wins need an account.</p>
          </div>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <AuthPanel
          onAuthChanged={() => {
            onAuthChanged();
            onClose();
          }}
        />
      </div>
    </div>
  );
}

export function AuthPanel({ onAuthChanged }: { onAuthChanged: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(null);
  const [legalConfig, setLegalConfig] = useState<LegalConfig | null>(null);

  const openLegal = (page: LegalPageId) => {
    setLegalPage(page);
    if (legalConfig) return;
    void fetch('/api/legal')
      .then(res => (res.ok ? (res.json() as Promise<LegalConfig>) : null))
      .then(config => {
        if (config) setLegalConfig(config);
      })
      .catch(() => undefined);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result =
        mode === 'signin'
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({ email, password, name: displayName.trim() });
      if (result.error) {
        setMessage(result.error.message ?? 'Authentication failed.');
      } else {
        setPassword('');
        onAuthChanged();
      }
    } catch {
      setMessage('Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-panel">
      <div className="auth-panel__tabs">
        <button
          type="button"
          className={`auth-panel__tab${mode === 'signin' ? ' auth-panel__tab--active' : ''}`}
          onClick={() => {
            setMode('signin');
            setMessage(null);
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          className={`auth-panel__tab${mode === 'signup' ? ' auth-panel__tab--active' : ''}`}
          onClick={() => {
            setMode('signup');
            setMessage(null);
          }}
        >
          Create account
        </button>
      </div>
      <form onSubmit={e => void submit(e)}>
        {mode === 'signup' && (
          <div className="lobby__field">
            <label className="lobby__label" htmlFor="authName">
              Display name
            </label>
            <input
              id="authName"
              className="lobby__input"
              type="text"
              value={displayName}
              maxLength={32}
              required
              autoComplete="nickname"
              onChange={e => setDisplayName(e.target.value)}
            />
          </div>
        )}
        <div className="lobby__field">
          <label className="lobby__label" htmlFor="authEmail">
            Email
          </label>
          <input
            id="authEmail"
            className="lobby__input"
            type="email"
            value={email}
            required
            autoComplete="email"
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div className="lobby__field">
          <label className="lobby__label" htmlFor="authPassword">
            Password
          </label>
          <input
            id="authPassword"
            className="lobby__input"
            type="password"
            value={password}
            required
            minLength={8}
            maxLength={128}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            onChange={e => setPassword(e.target.value)}
          />
          {mode === 'signup' && <div className="auth-panel__hint">At least 8 characters.</div>}
        </div>
        <button className="gold-btn gold-btn--block" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
        <p className="auth-panel__hint">
          By continuing you agree to our{' '}
          <button type="button" className="home-footer__link" onClick={() => openLegal('terms')}>
            Terms of Service
          </button>{' '}
          and acknowledge our{' '}
          <button type="button" className="home-footer__link" onClick={() => openLegal('privacy')}>
            Privacy Policy
          </button>
          .
        </p>
        {message && <div className="lobby__error" role="alert">{message}</div>}
      </form>
      {legalPage &&
        createPortal(
          <LegalPage page={legalPage} onClose={() => setLegalPage(null)} config={legalConfig ?? EMPTY_LEGAL} />,
          document.body,
        )}
    </div>
  );
}
