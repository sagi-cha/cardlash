import type { ConnectionStatus } from './net';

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
