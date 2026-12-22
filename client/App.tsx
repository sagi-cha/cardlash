import { useEffect, useRef, useState } from 'react';

import { ROOM_CODE_LENGTH } from '../shared/cards';
import type { LegalConfig } from '../shared/legal';
import type { BotDifficulty, ClientMessage, DraftView, QueueCounts, ServerMessage } from '../shared/protocol';
import { isClassId } from '../shared/classes';
import type { ClassId, GameEvent, GameMode, GameSnapshot } from '../shared/types';
import { createArenaDom, type ArenaDom } from './arenaDom';
import { authClient } from './auth';
import { BugReportLauncher } from './BugReport';
import { CookieBanner } from './CookieBanner';
import { buildDemoSnapshot, wantsDemo } from './demoSnapshot';
import { Draft } from './Draft';

import { SvgDefs } from './cards';
import { playAdopted, playEvents } from './effects';
import { Home, type SessionUser } from './Home';
import { LegalPage, type LegalPageId } from './Legal';
import { WaitingRoom } from './Lobby';
import { Match } from './Match';
import { GameSocket, type ConnectionStatus } from './net';
import { clearSession, loadClass, loadName, loadSession, saveClass, saveName, saveSession, type StoredSession } from './storage';
import { SurveyModal } from './SurveyModal';

const EMPTY_QUEUES: QueueCounts = { total: 0, quicks: 0, duels: 0, drafts: 0 };

interface QueueState {
  inQueue: boolean;
  mode: GameMode | null;
  queues: QueueCounts;
}

interface QueuedUpdate {
  snapshot: GameSnapshot;
  events: GameEvent[];
  initial: boolean;
}

interface PresenceState {
  connected: [boolean, boolean];
  graceDeadline: number | null;
}

function initialRoomCode(): string {
  try {
    return new URLSearchParams(window.location.search).get('room')?.toUpperCase() ?? '';
  } catch {
    return '';
  }
}

export function App() {
  const { data: authSession, isPending: authPending, refetch: refetchAuth } = authClient.useSession();
  const user: SessionUser | null = authSession?.user
    ? { id: authSession.user.id, name: authSession.user.name, email: authSession.user.email }
    : null;
  const authUserId = user?.id ?? null;

  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [name, setNameState] = useState<string>(() => loadName());
  const [classId, setClassId] = useState<ClassId>(() => loadClass());
  const [code, setCode] = useState<string>(() => initialRoomCode());
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());
  const [waitingCode, setWaitingCode] = useState<string | null>(() => loadSession()?.code ?? null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [presence, setPresence] = useState<PresenceState | null>(null);
  const [rematch, setRematch] = useState<{ offered: boolean; accepted: boolean }>({ offered: false, accepted: false });
  const [queue, setQueue] = useState<QueueState>({ inQueue: false, mode: null, queues: EMPTY_QUEUES });
  const [draft, setDraft] = useState<DraftView | null>(null);
  const [surveyPrompt, setSurveyPrompt] = useState<{ mandatory: boolean } | null>(null);
  const [legalPage, setLegalPage] = useState<LegalPageId | null>(null);
  const [legalConfig, setLegalConfig] = useState<LegalConfig | null>(null);
  const [cookieConsent, setCookieConsent] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cardlash.cookieConsent') === 'accepted';
    } catch {
      return false;
    }
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const domRef = useRef<ArenaDom>(createArenaDom());
  const socketRef = useRef<GameSocket | null>(null);
  const nameRef = useRef(name);
  const classRef = useRef<ClassId>(classId);
  const userRef = useRef<SessionUser | null>(user);
  const sessionRef = useRef<StoredSession | null>(session);
  const snapshotRef = useRef<GameSnapshot | null>(null);
  const queueRef = useRef<QueuedUpdate[]>([]);
  const processingRef = useRef(false);
  const pendingRef = useRef(false);
  const busyRef = useRef(false);
  const queuedModeRef = useRef<GameMode | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const handleMessageRef = useRef<(msg: ServerMessage) => void>(() => undefined);

  userRef.current = user;
  classRef.current = classId;

  // The account's saved class wins over this browser's stored one on sign-in.
  useEffect(() => {
    if (!authUserId) return;
    let cancelled = false;
    void fetch('/api/me')
      .then(res => (res.ok ? res.json() : null))
      .then((data: { activeClass?: unknown } | null) => {
        if (cancelled || !isClassId(data?.activeClass)) return;
        setClassId(data.activeClass);
        saveClass(data.activeClass);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authUserId]);

  const setBusyBoth = (value: boolean) => {
    busyRef.current = value;
    setBusy(value);
  };

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  };

  const drainQueue = async (): Promise<void> => {
    if (processingRef.current) return;
    processingRef.current = true;
    try {
      while (queueRef.current.length > 0) {
        const upd = queueRef.current.shift();
        if (!upd) break;
        const shown = snapshotRef.current;
        if (!upd.initial && shown && upd.snapshot.seq < shown.seq) continue;
        const ctx = { dom: domRef.current, me: upd.snapshot.you, shown: shown ?? upd.snapshot };
        if (upd.initial || !shown) {
          snapshotRef.current = upd.snapshot;
          setSnapshot(upd.snapshot);
          pendingRef.current = false;
          await playAdopted(ctx, upd.events, true);
        } else {
          await playEvents(ctx, upd.events);
          snapshotRef.current = upd.snapshot;
          setSnapshot(upd.snapshot);
          pendingRef.current = false;
          await playAdopted({ ...ctx, shown: upd.snapshot }, upd.events, false);
        }
      }
    } finally {
      processingRef.current = false;
      setBusyBoth(pendingRef.current || queueRef.current.length > 0);
      if (queueRef.current.length > 0) void drainQueue();
    }
  };

  handleMessageRef.current = (msg: ServerMessage) => {
    switch (msg.type) {
      case 'session': {
        const stored: StoredSession = {
          code: msg.code,
          you: msg.you,
          token: msg.token,
          name: msg.name,
        };
        sessionRef.current = stored;
        saveSession(stored);
        setSession(stored);
        setWaitingCode(msg.code);
        setError(null);
        queuedModeRef.current = null;
        setQueue(prev => ({ inQueue: false, mode: null, queues: prev.queues }));
        break;
      }
      case 'waiting':
        setWaitingCode(msg.code);
        break;
      case 'queueState':
        queuedModeRef.current = msg.inQueue ? msg.mode : null;
        setQueue({ inQueue: msg.inQueue, mode: msg.mode, queues: msg.queues });
        break;
      case 'draftState':
        setDraft(msg.draft);
        pendingRef.current = false;
        setBusyBoth(false);
        break;
      case 'matchUpdate': {
        if (msg.initial) {
          setRematch({ offered: false, accepted: false });
          setDraft(null);
        }
        queueRef.current.push({ snapshot: msg.snapshot, events: msg.events, initial: msg.initial });
        setBusyBoth(true);
        void drainQueue();
        break;
      }
      case 'presence':
        setPresence({ connected: msg.connected, graceDeadline: msg.graceDeadline });
        break;
      case 'rematchState':
        setRematch({ offered: msg.offered, accepted: msg.accepted });
        break;
      case 'error': {
        setError(msg.message);
        if (msg.code === 'NOT_AUTHENTICATED') showToast(msg.message);
        if (msg.code === 'ROOM_NOT_FOUND' && !snapshotRef.current) {
          clearSession();
          sessionRef.current = null;
          setSession(null);
          setWaitingCode(null);
        }
        break;
      }
      case 'actionRejected': {
        pendingRef.current = false;
        showToast(msg.message);
        if (queueRef.current.length === 0 && !processingRef.current) setBusyBoth(false);
        break;
      }
      default:
        break;
    }
  };

  useEffect(() => {
    const socket = new GameSocket({
      onMessage: msg => handleMessageRef.current(msg),
      onOpen: () => {
        const stored = loadSession();
        if (stored) {
          sessionRef.current = stored;
          setSession(stored);
          setWaitingCode(stored.code);
          socketRef.current?.send({ type: 'joinRoom', code: stored.code, name: stored.name, token: stored.token, classId: classRef.current });
        } else if (queuedModeRef.current) {
          socketRef.current?.send({ type: 'queueJoin', mode: queuedModeRef.current, classId: classRef.current });
        }
      },
      onStatus: setStatus,
    });
    socketRef.current = socket;
    socket.start();
    return () => {
      socket.dispose();
      socketRef.current = null;
      queueRef.current = [];
      processingRef.current = false;
      pendingRef.current = false;
      queuedModeRef.current = null;
      setQueue({ inQueue: false, mode: null, queues: EMPTY_QUEUES });
      setDraft(null);
    };
  }, [authUserId]);

  useEffect(() => {
    let cancelled = false;
    void fetch('/api/legal')
      .then(res => (res.ok ? (res.json() as Promise<LegalConfig>) : null))
      .then(data => {
        if (!cancelled && data) setLegalConfig(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const checkSurvey = () => {
    if (!userRef.current) return;
    const userId = userRef.current.id;
    void fetch('/api/survey/status')
      .then(res => (res.ok ? (res.json() as Promise<{ shouldPrompt: boolean; mandatory: boolean }>) : null))
      .then(data => {
        if (!data || userRef.current?.id !== userId) return;
        if (data.shouldPrompt) setSurveyPrompt({ mandatory: data.mandatory });
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    if (!user) {
      setSurveyPrompt(null);
      return;
    }
    if (snapshot) {
      if (snapshot.status === 'over') checkSurvey();
      else setSurveyPrompt(null);
      return;
    }
    if (!session && !waitingCode) checkSurvey();
  }, [user?.id, snapshot?.status, session, waitingCode]);

  const send = (msg: ClientMessage): boolean => {
    const ok = socketRef.current?.send(msg) ?? false;
    if (!ok) showToast('Not connected — your action was not sent.');
    return ok;
  };

  const setName = (value: string) => {
    nameRef.current = value;
    setNameState(value);
  };

  const handleClassChange = (value: ClassId) => {
    setClassId(value);
    saveClass(value);
    if (userRef.current) {
      void fetch('/api/profile/class', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ classId: value }),
      }).catch(() => undefined);
    }
  };

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!userRef.current && !trimmed) {
      setError('Enter a name before creating a duel.');
      return;
    }
    if (trimmed) saveName(trimmed);
    setError(null);
    send({ type: 'createRoom', name: trimmed || userRef.current?.name || '', classId: classRef.current });
  };

  const handleJoin = () => {
    const trimmed = name.trim();
    const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
    if (!userRef.current && !trimmed) {
      setError('Enter a name before joining.');
      return;
    }
    if (normalized.length !== ROOM_CODE_LENGTH) {
      setError('Enter the 5-character room code.');
      return;
    }
    if (trimmed) saveName(trimmed);
    setError(null);
    send({ type: 'joinRoom', code: normalized, name: trimmed || userRef.current?.name || '', classId: classRef.current });
  };

  const handleQueueJoin = (mode: GameMode) => {
    if (!userRef.current) {
      setError('Sign in to join the queue.');
      return;
    }
    setError(null);
    send({ type: 'queueJoin', mode, classId: classRef.current });
  };

  const handleQueueLeave = () => {
    send({ type: 'queueLeave' });
  };

  const handlePlayBot = (difficulty: BotDifficulty, mode: GameMode) => {
    if (!userRef.current) {
      setError('Sign in to play the bot.');
      return;
    }
    setError(null);
    send({ type: 'playBot', difficulty, mode, classId: classRef.current });
  };

  const handleDraftPick = (cardIds: string[]) => {
    if (busyRef.current || pendingRef.current) return;
    if (!send({ type: 'draftPick', cardIds })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handlePauseBot = () => {
    send({ type: 'pauseBot' });
  };

  const handleResumeBot = () => {
    send({ type: 'resumeBot' });
  };

  const canActNow = (snap: GameSnapshot): boolean =>
    snap.status !== 'over' &&
    !snap.paused &&
    (snap.planning ? !snap.ready[snap.you] : snap.active === snap.you);

  const handlePlace = (uid: string): boolean => {
    if (busyRef.current || pendingRef.current) return false;
    const snap = snapshotRef.current;
    if (!snap || !canActNow(snap)) return false;
    if (!send({ type: 'placeCard', cardUid: uid })) return false;
    pendingRef.current = true;
    setBusyBoth(true);
    return true;
  };

  const handleUnplace = (uid: string): void => {
    if (busyRef.current || pendingRef.current) return;
    const snap = snapshotRef.current;
    if (!snap || !canActNow(snap)) return;
    if (!send({ type: 'unplaceCard', cardUid: uid })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handleMulligan = (cardUids: string[]): void => {
    if (busyRef.current || pendingRef.current) return;
    const snap = snapshotRef.current;
    if (!snap || !canActNow(snap)) return;
    if (!send({ type: 'mulliganHand', cardUids })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handleMoveQueued = (uid: string, toIndex: number): void => {
    if (busyRef.current || pendingRef.current) return;
    const snap = snapshotRef.current;
    if (!snap || !canActNow(snap)) return;
    if (!send({ type: 'moveQueued', cardUid: uid, toIndex })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handleEndTurn = () => {
    if (busyRef.current || pendingRef.current) return;
    const snap = snapshotRef.current;
    if (!snap || !canActNow(snap)) return;
    if (!send({ type: 'endTurn' })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handleSurrender = () => {
    if (pendingRef.current) return;
    const snap = snapshotRef.current;
    if (!snap || snap.status === 'over') return;
    if (!send({ type: 'surrender' })) return;
    pendingRef.current = true;
    setBusyBoth(true);
  };

  const handleLeave = () => {
    send({ type: 'leaveRoom' });
    clearSession();
    sessionRef.current = null;
    setSession(null);
    setWaitingCode(null);
    snapshotRef.current = null;
    setSnapshot(null);
    setDraft(null);
    queueRef.current = [];
    setPresence(null);
    setRematch({ offered: false, accepted: false });
    setError(null);
    pendingRef.current = false;
    setBusyBoth(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore
    }
  };

  const handleRematch = () => {
    if (rematch.offered) return;
    if (!send({ type: 'rematch' })) return;
    setRematch(prev => ({ ...prev, offered: true }));
  };

  // Re-queue: leave the finished room and join the matchmaking queue for the same game mode.
  const handleRequeue = () => {
    const mode = snapshotRef.current?.mode ?? 'duels';
    handleLeave();
    handleQueueJoin(mode);
  };

  const handleAuthChanged = () => {
    void refetchAuth();
  };

  const handleAccountDeleted = () => {
    clearSession();
    sessionRef.current = null;
    setSession(null);
    setWaitingCode(null);
    snapshotRef.current = null;
    setSnapshot(null);
    setSurveyPrompt(null);
    setLegalPage(null);
    void refetchAuth();
  };

  const acceptCookies = () => {
    try {
      localStorage.setItem('cardlash.cookieConsent', 'accepted');
    } catch {
      // storage can be unavailable
    }
    setCookieConsent(true);
  };

  const openCookieSettings = () => {
    try {
      localStorage.removeItem('cardlash.cookieConsent');
    } catch {
      // storage can be unavailable
    }
    setCookieConsent(false);
  };

  // ?demo=1 wins over any live socket snapshot so QA captures are stable.
  const demoSnap = wantsDemo() ? buildDemoSnapshot() : null;
  const content =
    snapshot || demoSnap ? (
      <Match
        snapshot={demoSnap ?? snapshot!}
        dom={domRef.current}
        busy={busy}
        connection={status}
        presence={presence}
        rematch={rematch}
        onRematch={handleRematch}
        onRequeue={handleRequeue}
        onPlace={handlePlace}
        onUnplace={handleUnplace}
        onMoveQueued={handleMoveQueued}
        onMulligan={handleMulligan}
        onEndTurn={handleEndTurn}
        onSurrender={handleSurrender}
        onLeave={handleLeave}
        onPauseBot={handlePauseBot}
        onResumeBot={handleResumeBot}
      />
    ) : draft && (session || waitingCode) ? (
      <Draft draft={draft} busy={busy} status={status} onPick={handleDraftPick} onLeave={handleLeave} />
    ) : session || waitingCode ? (
      <WaitingRoom code={waitingCode ?? session?.code ?? ''} status={status} onCancel={handleLeave} />
    ) : (
      <Home
        user={user}
        authPending={authPending}
        name={name}
        code={code}
        error={error}
        status={status}
        queue={queue}
        classId={classId}
        onClassChange={handleClassChange}
        onNameChange={setName}
        onCodeChange={setCode}
        onCreate={handleCreate}
        onJoin={handleJoin}
        onQueueJoin={handleQueueJoin}
        onQueueLeave={handleQueueLeave}
        onPlayBot={handlePlayBot}
        onAuthChanged={handleAuthChanged}
        onOpenLegal={setLegalPage}
        onOpenCookieSettings={openCookieSettings}
        onAccountDeleted={handleAccountDeleted}
      />
    );

  return (
    <>
      <SvgDefs />
      {content}
      {surveyPrompt && <SurveyModal mandatory={surveyPrompt.mandatory} onClose={() => setSurveyPrompt(null)} />}
      {legalPage && (
        <LegalPage
          page={legalPage}
          onClose={() => setLegalPage(null)}
          config={legalConfig ?? { entity: '', contactEmail: '', address: '', jurisdiction: '', lastUpdated: '' }}
        />
      )}
      {!cookieConsent && <CookieBanner onAccept={acceptCookies} onOpenPolicy={() => setLegalPage('cookies')} />}
      {toast && (
        <div className="toast" role="alert">
          {toast}
        </div>
      )}
      <div className="disclaimer">Proof of concept. All assets temporary</div>
      <BugReportLauncher user={user} />
    </>
  );
}
