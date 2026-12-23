import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

import { MAX_NAME_LENGTH } from '../shared/cards';
import { CLASSES } from '../shared/classes';
import { GAME_MODES, MODE_INFO } from '../shared/modes';
import { AuthPanel } from './Auth';
import { authClient } from './auth';
import type { MeResponse, SessionUser } from './me';
import { loadTheme, setTheme, THEMES, type ThemeId } from './theme';

/* ================= SETTINGS ================= */

export function SettingsTab({
  user,
  me,
  onMeChange,
  onAuthChanged,
  onAccountDeleted,
  locked = false,
}: {
  user: SessionUser | null;
  me: MeResponse | null;
  onMeChange: (me: MeResponse | null) => void;
  onAuthChanged: () => void;
  onAccountDeleted: () => void;
  /** True while queued: identity and account changes are locked server-side too. */
  locked?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [surveyMessage, setSurveyMessage] = useState<string | null>(null);
  const [nameValue, setNameValue] = useState(user?.name ?? '');
  const [emailValue, setEmailValue] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fieldBusy, setFieldBusy] = useState<null | 'name' | 'email' | 'password'>(null);
  const [theme, setThemeState] = useState<ThemeId>(() => loadTheme());

  useEffect(() => {
    setNameValue(user?.name ?? '');
  }, [user?.name]);
  useEffect(() => {
    setEmailValue(user?.email ?? '');
  }, [user?.email]);

  const chooseTheme = (id: ThemeId) => {
    setTheme(id);
    setThemeState(id);
  };

  const appearance = (
    <section className="settings-section" aria-labelledby="settingsAppearance">
      <h3 className="settings-section__title" id="settingsAppearance">
        Appearance
      </h3>
      <p className="settings-section__sub">Choose a color theme. It is saved in this browser.</p>
      <div className="theme-grid" role="radiogroup" aria-label="Color theme">
        {THEMES.map(entry => (
          <label key={entry.id} className={`theme-option${theme === entry.id ? ' theme-option--active' : ''}`}>
            <input
              type="radio"
              name="theme"
              value={entry.id}
              checked={theme === entry.id}
              onChange={() => chooseTheme(entry.id)}
            />
            <span className="theme-option__preview" style={{ background: entry.swatch[0] }} aria-hidden="true">
              <span className="theme-option__sheet" style={{ background: entry.swatch[1] }} />
              <span className="theme-option__accent" style={{ background: entry.swatch[2] }} />
            </span>
            <span className="theme-option__label">{entry.label}</span>
          </label>
        ))}
      </div>
    </section>
  );

  if (!user) {
    return (
      <section className="home-panel settings-panel">
        <h2 className="home-panel__title">Settings</h2>
        <p className="home-panel__sub">Choose a look for the arena, or sign in to manage your account.</p>
        {appearance}
        <AuthPanel onAuthChanged={onAuthChanged} />
      </section>
    );
  }

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
      setMessage('Only PNG, JPEG, WebP or GIF images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image is too large (max 5 MB).');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        headers: { 'content-type': file.type },
        body: file,
      });
      const data = (await res.json()) as { avatarUrl?: string; error?: string };
      if (!res.ok || !data.avatarUrl) {
        setMessage(data.error ?? 'Upload failed.');
      } else {
        setMessage('Profile picture updated.');
        const meRes = await fetch('/api/me');
        if (meRes.ok) onMeChange((await meRes.json()) as MeResponse);
      }
    } catch {
      setMessage('Upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const downloadData = async () => {
    if (accountBusy) return;
    setAccountBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/account/export');
      if (!res.ok) {
        setMessage('Could not export your data.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'cardlash-account.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setMessage('Could not export your data.');
    } finally {
      setAccountBusy(false);
    }
  };

  const withdrawSurvey = async () => {
    if (accountBusy) return;
    setAccountBusy(true);
    setSurveyMessage(null);
    try {
      const res = await fetch('/api/survey/response', { method: 'DELETE' });
      const data = (await res.json()) as { deleted?: boolean; error?: string };
      if (!res.ok) {
        setSurveyMessage(data.error ?? 'Could not withdraw survey consent.');
        return;
      }
      setSurveyMessage(data.deleted ? 'Survey response deleted.' : 'No survey response to delete.');
    } catch {
      setSurveyMessage('Could not withdraw survey consent.');
    } finally {
      setAccountBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (accountBusy) return;
    setAccountBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMessage(data.error ?? 'Could not delete your account.');
        return;
      }
      setConfirmDelete(false);
      onAccountDeleted();
    } catch {
      setMessage('Could not delete your account.');
    } finally {
      setAccountBusy(false);
    }
  };

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    if (fieldBusy) return;
    const name = nameValue.trim();
    if (!name) {
      setMessage('Display name cannot be empty.');
      return;
    }
    setFieldBusy('name');
    setMessage(null);
    try {
      const result = await authClient.updateUser({ name });
      if (result.error) {
        setMessage(result.error.message ?? 'Could not update display name.');
        return;
      }
      setMessage('Display name updated.');
      onAuthChanged();
    } catch {
      setMessage('Could not update display name.');
    } finally {
      setFieldBusy(null);
    }
  };

  const saveEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (fieldBusy) return;
    const newEmail = emailValue.trim();
    if (!newEmail || newEmail.toLowerCase() === (user?.email ?? '').toLowerCase()) {
      setMessage('Enter a new email address.');
      return;
    }
    setFieldBusy('email');
    setMessage(null);
    try {
      const result = await authClient.changeEmail({ newEmail });
      if (result.error) {
        setMessage(result.error.message ?? 'Could not update email.');
        return;
      }
      const session = await authClient.getSession();
      if ((session.data?.user?.email ?? '').toLowerCase() === newEmail.toLowerCase()) {
        setMessage('Email updated.');
        onAuthChanged();
      } else {
        setMessage('That email could not be used.');
        setEmailValue(user?.email ?? '');
      }
    } catch {
      setMessage('Could not update email.');
    } finally {
      setFieldBusy(null);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (fieldBusy) return;
    if (newPassword.length < 8) {
      setMessage('New password must be at least 8 characters.');
      return;
    }
    setFieldBusy('password');
    setMessage(null);
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword });
      if (result.error) {
        setMessage(result.error.message ?? 'Could not change password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password changed.');
    } catch {
      setMessage('Could not change password.');
    } finally {
      setFieldBusy(null);
    }
  };

  const stats = me?.stats ?? { gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 };
  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0;
  const rate = (s: { gamesPlayed: number; wins: number }) =>
    s.gamesPlayed > 0 ? Math.round((s.wins / s.gamesPlayed) * 100) : 0;

  const career = (
    <section className="settings-section" aria-labelledby="settingsCareer">
      <h3 className="settings-section__title" id="settingsCareer">Career</h3>
      <p className="settings-section__sub">Your record across all modes.</p>
      <div className="profile-stats">
        <div className="stat-card"><span>Games played</span><b>{stats.gamesPlayed}</b></div>
        <div className="stat-card"><span>Wins</span><b>{stats.wins}</b></div>
        <div className="stat-card"><span>Win rate</span><b>{winRate}%</b></div>
        <div className="stat-card"><span>Damage dealt</span><b>{stats.damageDealt}</b></div>
        <div className="stat-card"><span>Damage blocked</span><b>{stats.damageBlocked}</b></div>
      </div>
      {me && (
        <>
          <div className="profile-modes">
            {GAME_MODES.map(mode => {
              const m = me.modeStats[mode];
              return (
                <div key={mode} className="stat-card stat-card--mode">
                  <span>{MODE_INFO[mode].name}</span>
                  <b>{m.wins} wins</b>
                  <small>{m.gamesPlayed} {m.gamesPlayed === 1 ? 'game' : 'games'}</small>
                </div>
              );
            })}
          </div>
          {me.classStats.length > 0 && (
            <div className="profile-modes">
              {me.classStats.map(cs => (
                <div key={cs.classId} className="stat-card stat-card--mode">
                  <span>{CLASSES[cs.classId].name}</span>
                  <b>{cs.wins} W / {cs.gamesPlayed - cs.wins} L</b>
                  <small>{rate(cs)}% win rate</small>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );

  return (
    <section className="home-panel settings-panel">
      <h2 className="home-panel__title">Settings</h2>
      <p className="home-panel__sub">Your identity, appearance, career and account in one place.</p>
      <div className="profile-head">
        <div className="profile-avatar">
          {me?.avatarUrl ? <img src={me.avatarUrl} alt="Your profile picture" /> : user.name.slice(0, 1).toUpperCase()}
        </div>
        <div className="profile-info">
          <div className="profile-name">{user.name}</div>
          <div className="profile-email">{user.email}</div>
          <label className="ghost-btn ghost-btn--sm profile-upload">
            <span aria-hidden="true">{busy ? 'Uploading…' : 'Change picture'}</span>
            <input
              aria-label="Change profile picture"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={e => void upload(e)}
              disabled={busy || locked}
            />
          </label>
          <div className="auth-panel__hint">PNG, JPEG, WebP or GIF up to 5 MB. Automatically resized and compressed under 1 MB.</div>
          {message && <div className="profile-message" role="status">{message}</div>}
        </div>
      </div>

      {appearance}

      {career}

      <section className="settings-section" aria-labelledby="settingsAccount">
        <h3 className="settings-section__title" id="settingsAccount">Account</h3>
        <p className="settings-section__sub">
          {locked
            ? 'You are in the queue: identity and account changes are locked until you cancel.'
            : 'Update how you sign in.'}
        </p>
        <form className="profile-form" onSubmit={e => void saveName(e)}>
          <label className="lobby__label" htmlFor="profileName">Display name</label>
          <div className="profile-form__row">
            <input
              id="profileName"
              className="lobby__input"
              type="text"
              value={nameValue}
              maxLength={MAX_NAME_LENGTH}
              disabled={fieldBusy !== null || locked}
              onChange={e => setNameValue(e.target.value)}
            />
            <button className="gold-btn" type="submit" disabled={fieldBusy !== null || locked}>
              {fieldBusy === 'name' ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>

        <form className="profile-form" onSubmit={e => void saveEmail(e)}>
          <label className="lobby__label" htmlFor="profileEmail">Email</label>
          <div className="profile-form__row">
            <input
              id="profileEmail"
              className="lobby__input"
              type="email"
              value={emailValue}
              autoComplete="email"
              disabled={fieldBusy !== null || locked}
              onChange={e => setEmailValue(e.target.value)}
            />
            <button className="gold-btn" type="submit" disabled={fieldBusy !== null || locked}>
              {fieldBusy === 'email' ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>

        <form className="profile-form" onSubmit={e => void savePassword(e)}>
          <label className="lobby__label" htmlFor="profileCurrentPassword">Change password</label>
          <div className="profile-form__row">
            <input
              id="profileCurrentPassword"
              className="lobby__input"
              type="password"
              placeholder="Current password"
              autoComplete="current-password"
              value={currentPassword}
              disabled={fieldBusy !== null || locked}
              onChange={e => setCurrentPassword(e.target.value)}
            />
            <input
              className="lobby__input"
              type="password"
              placeholder="New password (min 8)"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              disabled={fieldBusy !== null || locked}
              onChange={e => setNewPassword(e.target.value)}
            />
            <button className="gold-btn" type="submit" disabled={fieldBusy !== null || locked}>
              {fieldBusy === 'password' ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </section>

      <section className="settings-section" aria-labelledby="settingsData">
        <h3 className="settings-section__title" id="settingsData">Your data</h3>
        <p className="settings-section__sub">
          Download a copy of your account data, withdraw your survey consent, or permanently delete your account and all
          related data.
        </p>
        <div className="profile-account__actions">
          <button className="ghost-btn" type="button" onClick={() => void downloadData()} disabled={accountBusy}>
            Download my data
          </button>
          <button className="ghost-btn" type="button" onClick={() => void withdrawSurvey()} disabled={accountBusy}>
            Withdraw survey consent
          </button>
          {surveyMessage && <div className="profile-message" role="status">{surveyMessage}</div>}
          {!confirmDelete ? (
            <button className="danger-btn" type="button" onClick={() => setConfirmDelete(true)} disabled={accountBusy}>
              Delete account
            </button>
          ) : (
            <div className="profile-delete-confirm">
              <span>Delete your account, stats, avatar and survey responses permanently?</span>
              <div className="profile-delete-confirm__buttons">
                <button className="danger-btn" type="button" onClick={() => void deleteAccount()} disabled={accountBusy}>
                  {accountBusy ? 'Deleting…' : 'Delete permanently'}
                </button>
                <button className="ghost-btn" type="button" onClick={() => setConfirmDelete(false)} disabled={accountBusy}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
