import type { FormEvent } from 'react';
import { MAX_NAME_LENGTH, ROOM_CODE_LENGTH } from '../shared/cards';
import type { ConnectionStatus } from './net';

interface LobbyProps {
  name: string;
  code: string;
  error: string | null;
  status: ConnectionStatus;
  onNameChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onCreate: () => void;
  onJoin: () => void;
}

export function Lobby({ name, code, error, status, onNameChange, onCodeChange, onCreate, onJoin }: LobbyProps) {
  const connected = status === 'open';
  const nameValid = name.trim().length > 0;
  const codeValid = code.trim().length === ROOM_CODE_LENGTH;

  const submitCreate = (e: FormEvent) => {
    e.preventDefault();
    if (connected && nameValid) onCreate();
  };
  const submitJoin = (e: FormEvent) => {
    e.preventDefault();
    if (connected && nameValid && codeValid) onJoin();
  };

  return (
    <div className="viewport screen-viewport">
      <div className="lobby-card">
        <div className="lobby__title">CARDLASH</div>
        <p className="lobby__sub">
          A 1v1 arena duel. Queue cards onto the mat, raise wards, and break your opponent down to 0 HP. The host
          moves first — turns are 120 seconds.
        </p>

        <form onSubmit={submitCreate}>
          <div className="lobby__field">
            <label className="lobby__label" htmlFor="playerName">
              Your name
            </label>
            <input
              id="playerName"
              className="lobby__input"
              type="text"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              placeholder="Enter your name"
              autoComplete="nickname"
              onChange={e => onNameChange(e.target.value)}
            />
          </div>
          <button className="gold-btn" type="submit" disabled={!connected || !nameValid} style={{ width: '100%' }}>
            Create duel
          </button>
        </form>

        <div className="lobby__divider">OR JOIN</div>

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
          <button className="gold-btn" type="submit" disabled={!connected || !nameValid || !codeValid} style={{ width: '100%' }}>
            Join duel
          </button>
        </form>

        {status !== 'open' && <div className="connection-note">Connecting to the arena…</div>}
        {error && <div className="lobby__error" role="alert">{error}</div>}
        <p className="lobby__hint">
          Fixed 30-card deck: one of each unique card. Defend cards stay on the table as wards — they soak hits and
          crumble at the start of your next turn. Drag cards onto the mat to queue them, then End Turn to resolve.
        </p>
      </div>
    </div>
  );
}

interface WaitingProps {
  code: string;
  status: ConnectionStatus;
  onCancel: () => void;
}

export function WaitingRoom({ code, status, onCancel }: WaitingProps) {
  const inviteLink = `${window.location.origin}${window.location.pathname}?room=${code}`;
  const copyLink = () => {
    void navigator.clipboard?.writeText(inviteLink).catch(() => undefined);
  };

  return (
    <div className="viewport screen-viewport">
      <div className="lobby-card">
        <div className="lobby__title" style={{ fontSize: 32 }}>
          WAITING FOR OPPONENT
        </div>
        <p className="lobby__sub" style={{ marginBottom: 4 }}>
          Share this room code or invite link with your opponent. The duel starts the moment they join.
        </p>
        <div className="waiting-code">{code}</div>
        <div className="waiting-link">{inviteLink}</div>
        <div className="waiting-actions">
          <button className="gold-btn" type="button" onClick={copyLink}>
            Copy invite link
          </button>
          <button className="ghost-btn" type="button" onClick={onCancel}>
            Cancel duel
          </button>
        </div>
        {status !== 'open' && <div className="connection-note">Connection lost — reconnecting…</div>}
      </div>
    </div>
  );
}
