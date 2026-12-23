import { useEffect, useRef, useState } from 'react';

import type { ActiveMatchSummary, ClockSeconds, ClockStateMessage, MatchDeckSummary } from '../shared/competitive';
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
import { Home, type QueueJoinOptions } from './Home';
import type { SessionUser } from './me';
import { LegalPage, type LegalPageId } from './Legal';
import { Match } from './Match';
import { GameSocket, type ConnectionStatus } from './net';
import { Replay } from './Replay';
import { loadClass, saveClass } from './storage';
import { SurveyModal } from './SurveyModal';

const EMPTY_QUEUES: QueueCounts = { total: 0, quicks: 0, duels: 0, drafts: 0, timed: 0, ranked: 0 };

export interface QueueState {
  inQueue: boolean;
  mode: GameMode | null;
  queues: QueueCounts;
  /** Competitive multi-queue fields from the queueState message. */
  modes?: GameMode[];
  waiting?: number;
  elapsedMs?: number;
  canWiden?: boolean;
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

/** Keeps the ?replay= URL parameter in sync with the open replay viewer. */
function syncReplayParam(matchId: string | null): void {
  try {
    const url = new URL(window.location.href);
    if (matchId) url.searchParams.set('replay', matchId);
    else url.searchParams.delete('replay');
    window.history.replaceState(null, '', url.toString());
  } catch {
    // ignore
  }
}

export function App() {
  const { data: authSession, isPending: authPending, refetch: refetchAuth } = authClient.useSession();
  const user: SessionUser | null = authSession?.user
    ? { id: authSession.user.id, name: authSession.user.name, email: authSession.user.email }
    : null;
  const authUserId = user?.id ?? null;

  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [classId, setClassId] = useState<ClassId>(() => loadClass());
  // Kept for the Home private-duel row until it is removed there.
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [presence, setPresence] = useState<PresenceState | null>(null);
  const [rematch, setRematch] = useState<{ offered: boolean; accepted: boolean }>({ offered: false, accepted: false });
  const [queue, setQueue] = useState<QueueState>({ inQueue: false, mode: null, queues: EMPTY_QUEUES });
  const [clock, setClock] = useState<ClockStateMessage | null>(null);
  const [matchDecks, setMatchDecks] = useState<MatchDeckSummary[]>([]);
  const [activeMatches, setActiveMatches] = useState<ActiveMatchSummary[]>([]);
  const [replayMatchId, setReplayMatchId] = useState<string | null>(() => {
    try {
      return new URLSearchParams(window.location.search).get('replay');
    } catch {
      return null;
    }
  });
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
  const classRef = useRef<ClassId>(classId);
  const userRef = useRef<SessionUser | null>(user);
  const snapshotRef = useRef<GameSnapshot | null>(null);
  const draftRef = useRef<DraftView | null>(null);
  const queueRef = useRef<QueuedUpdate[]>([]);
  const processingRef = useRef(false);
  const pendingRef = useRef(false);
  const busyRef = useRef(false);
  const lastQueueRef = useRef<{ modes: GameMode[]; widen?: boolean; clock?: ClockSeconds } | null>(null);
  const lastClockRef = useRef<ClockSeconds | null>(null);
  const pendingRejoinRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const handleMessageRef = useRef<(msg: ServerMessage) => void>(() => undefined);

  userRef.current = user;
  classRef.current = classId;
  draftRef.current = draft;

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

  const dropActiveMatch = (matchId: string | null, mode?: GameMode, opponent?: string) => {
    setActiveMatches(prev =>
      prev.filter(
        match =>
          match.matchId !== matchId && !(mode !== undefined && match.mode === mode && match.opponent === opponent),
      ),
    );
  };

  handleMessageRef.current = (msg: ServerMessage) => {
    switch (msg.type) {
      case 'session':
        setError(null);
        lastQueueRef.current = null;
        setQueue(prev => ({ inQueue: false, mode: null, queues: prev.queues }));
        break;
      case 'queueState':
        if (!msg.inQueue) lastQueueRef.current = null;
        setQueue({
          inQueue: msg.inQueue,
          mode: msg.mode,
          queues: msg.queues,
          modes: msg.modes,
          waiting: msg.waiting,
          elapsedMs: msg.elapsedMs,
          canWiden: msg.canWiden,
        });
        break;
      case 'clockState':
        setClock(msg);
        break;
      case 'matchDecks':
        setMatchDecks(msg.decks);
        break;
      case 'activeMatches': {
        setActiveMatches(msg.matches);
        // A reconnected tab resumes the match it was already showing.
        const current = snapshotRef.current;
        const currentDraft = draftRef.current;
        if ((!current || current.status === 'over') && !currentDraft) break;
        const foeName = current ? current.players[current.you === 0 ? 1 : 0].name : null;
        const match = msg.matches.find(m =>
          current ? m.mode === current.mode && m.opponent === foeName : m.mode === 'drafts',
        );
        if (match && send({ type: 'rejoinMatch', matchId: match.matchId })) {
          pendingRejoinRef.current = match.matchId;
        }
        break;
      }
      case 'ratingUpdate':
        showToast(`Rating ${msg.delta >= 0 ? '+' : ''}${msg.delta} → ${msg.rating} (${msg.season})`);
        break;
      case 'draftState':
        setDraft(msg.draft);
        pendingRef.current = false;
        setBusyBoth(false);
        break;
      case 'matchUpdate': {
        const foeName = msg.snapshot.players[msg.snapshot.you === 0 ? 1 : 0].name;
        if (msg.initial) {
          dropActiveMatch(pendingRejoinRef.current, msg.snapshot.mode, foeName);
          pendingRejoinRef.current = null;
          setRematch({ offered: false, accepted: false });
          setDraft(null);
          setClock(null);
          setMatchDecks([]);
          setReplayMatchId(null);
          syncReplayParam(null);
        } else if (msg.snapshot.status === 'over') {
          dropActiveMatch(null, msg.snapshot.mode, foeName);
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
        // A reconnected tab finds its live match through activeMatches and rejoins it;
        // a pending queue search is simply restarted.
        const pendingQueue = lastQueueRef.current;
        if (pendingQueue) {
          socketRef.current?.send({
            type: 'queueJoin',
            modes: pendingQueue.modes,
            widen: pendingQueue.widen,
            clock: pendingQueue.clock,
            classId: classRef.current,
          });
        }
      },
      onStatus: setStatus,
      onTerminalClose: message => {
        showToast(message);
        setError(message);
      },
    });
    socketRef.current = socket;
    socket.start();
    return () => {
      socket.dispose();
      socketRef.current = null;
      queueRef.current = [];
      processingRef.current = false;
      pendingRef.current = false;
      lastQueueRef.current = null;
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

  const inDraft = draft !== null;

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
    if (!inDraft) checkSurvey();
  }, [user?.id, snapshot?.status, inDraft]);

  const send = (msg: ClientMessage): boolean => {
    const ok = socketRef.current?.send(msg) ?? false;
    if (!ok) showToast('Not connected — your action was not sent.');
    return ok;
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

  const handleQueueJoinModes = (modes: GameMode[], options: QueueJoinOptions = {}) => {
    if (!userRef.current) {
      setError('Sign in to join the queue.');
      return;
    }
    setError(null);
    lastQueueRef.current = { modes, widen: options.widen, clock: options.clock };
    if (options.clock !== undefined) lastClockRef.current = options.clock;
    send({
      type: 'queueJoin',
      modes,
      widen: options.widen,
      clock: options.clock,
      classId: classRef.current,
    });
  };

  const handleQueueJoin = (mode: GameMode) => {
    handleQueueJoinModes([mode]);
  };

  const handleRejoinMatch = (matchId: string) => {
    handleCloseReplay();
    if (send({ type: 'rejoinMatch', matchId })) pendingRejoinRef.current = matchId;
  };

  const handleResignMatch = (matchId: string) => {
    if (!send({ type: 'resignMatch', matchId })) return;
    setActiveMatches(prev => prev.filter(match => match.matchId !== matchId));
  };

  const handlePlayDaily = () => {
    if (!userRef.current) {
      setError('Sign in to play the daily challenge.');
      return;
    }
    setError(null);
    send({ type: 'playDaily' });
  };

  const handleOpenReplay = (matchId: string) => {
    setReplayMatchId(matchId);
    syncReplayParam(matchId);
  };

  const handleCloseReplay = () => {
    setReplayMatchId(null);
    syncReplayParam(null);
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
    snapshotRef.current = null;
    setSnapshot(null);
    setDraft(null);
    setClock(null);
    queueRef.current = [];
    setPresence(null);
    setRematch({ offered: false, accepted: false });
    setError(null);
    pendingRef.current = false;
    setBusyBoth(false);
  };

  const handleRematch = () => {
    if (rematch.offered) return;
    if (!send({ type: 'rematch' })) return;
    setRematch(prev => ({ ...prev, offered: true }));
  };

  // Re-queue: leave the finished room and join the matchmaking queue for the same game mode.
  const handleRequeue = () => {
    const mode = snapshotRef.current?.mode ?? 'duels';
    const clock = mode === 'timed' ? (lastClockRef.current ?? undefined) : undefined;
    handleLeave();
    handleQueueJoinModes([mode], clock === undefined ? {} : { clock });
  };

  const handleAuthChanged = () => {
    void refetchAuth();
  };

  const handleAccountDeleted = () => {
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
  const bugButton = <BugReportLauncher user={user} />;
  const matchBugButton = <BugReportLauncher user={user} showLabel />;
  const content = replayMatchId ? (
    <Replay matchId={replayMatchId} onExit={handleCloseReplay} bugButton={bugButton} />
  ) : snapshot || demoSnap ? (
    <Match
      snapshot={demoSnap ?? snapshot!}
      dom={domRef.current}
      busy={busy}
      connection={status}
      presence={presence}
      rematch={rematch}
      clock={clock}
      decks={matchDecks}
      bugButton={matchBugButton}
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
  ) : draft ? (
    <Draft draft={draft} busy={busy} status={status} onPick={handleDraftPick} onLeave={handleLeave} />
  ) : (
    <Home
      user={user}
      authPending={authPending}
      error={error}
      status={status}
      queue={queue}
      classId={classId}
      activeMatches={activeMatches}
      onClassChange={handleClassChange}
      onQueueJoin={handleQueueJoin}
      onQueueJoinModes={handleQueueJoinModes}
      onQueueLeave={handleQueueLeave}
      onPlayBot={handlePlayBot}
      onPlayDaily={handlePlayDaily}
      onRejoinMatch={handleRejoinMatch}
      onResignMatch={handleResignMatch}
      onOpenReplay={handleOpenReplay}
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
    </>
  );
}
