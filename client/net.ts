import type { ClientMessage, ServerMessage } from '../shared/protocol';

export type ConnectionStatus = 'connecting' | 'open' | 'reconnecting' | 'closed';

interface SocketCallbacks {
  onMessage: (msg: ServerMessage) => void;
  onOpen: () => void;
  onStatus: (status: ConnectionStatus) => void;
  /** Server closed the socket with a terminal app code (4xxx); it will not reconnect. */
  onTerminalClose?: (message: string) => void;
}

const RETRY_DELAYS_MS = [400, 800, 1500, 2500];

function socketUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

function terminalCloseMessage(event: CloseEvent): string {
  if (event.code === 4001) return 'Session resumed in another tab or device.';
  return event.reason || `The server closed this connection (code ${event.code}).`;
}

/**
 * WebSocket wrapper with automatic reconnect. App owns the session logic: when the socket
 * reopens, App restarts a pending queue search and rejoins a live match by account.
 */
export class GameSocket {
  private ws: WebSocket | null = null;
  private status: ConnectionStatus = 'connecting';
  private attempt = 0;
  private retryTimer: number | null = null;
  private disposed = false;
  private terminal = false;

  constructor(private readonly callbacks: SocketCallbacks) {}

  start(): void {
    this.disposed = false;
    this.open();
  }

  send(msg: ClientMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }

  dispose(): void {
    this.disposed = true;
    if (this.retryTimer != null) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.setStatus('closed');
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = null;
      ws.onclose = null;
      ws.onerror = null;
      ws.onmessage = null;
      try {
        ws.close();
      } catch {
        // already closed
      }
    }
  }

  private setStatus(next: ConnectionStatus): void {
    if (this.status === next) return;
    this.status = next;
    this.callbacks.onStatus(next);
  }

  private open(): void {
    if (this.disposed || this.terminal) return;
    this.setStatus(this.attempt === 0 && !this.ws ? 'connecting' : 'reconnecting');
    let ws: WebSocket;
    try {
      ws = new WebSocket(socketUrl());
    } catch {
      this.scheduleRetry();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.attempt = 0;
      this.setStatus('open');
      this.callbacks.onOpen();
    };
    ws.onmessage = event => {
      if (this.ws !== ws) return;
      let msg: ServerMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerMessage;
      } catch {
        return;
      }
      this.callbacks.onMessage(msg);
    };
    ws.onerror = () => {
      // 'close' follows and schedules the reconnect.
    };
    ws.onclose = event => {
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.disposed) return;
      if (event.code >= 4000 && event.code < 5000) {
        this.terminal = true;
        this.setStatus('closed');
        this.callbacks.onTerminalClose?.(terminalCloseMessage(event));
        return;
      }
      this.scheduleRetry();
    };
  }

  private scheduleRetry(): void {
    if (this.disposed || this.terminal || this.retryTimer != null) return;
    this.setStatus('reconnecting');
    const delay = RETRY_DELAYS_MS[Math.min(this.attempt, RETRY_DELAYS_MS.length - 1)];
    this.attempt += 1;
    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      this.open();
    }, delay);
  }
}
