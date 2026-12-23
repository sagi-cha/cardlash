import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CARDS } from '../shared/cards';
import { CLASSES, CLASS_CARDS, isClassId } from '../shared/classes';
import {
  DECK_CLASS_CARDS,
  DECK_MAX_COPIES,
  DECK_NAME_MAX,
  DECK_POWER_CAP,
  DECK_SIZE,
  type DeckCard,
  type DeckCodePayload,
  type DeckSummary,
  type DeckWritePayload,
  type DecksPayload,
} from '../shared/competitive';
import { STANDARD_POOL } from '../shared/pools';
import type { CardId, CardType, ClassId } from '../shared/types';

import { CardView } from './cards';
import { CLASS_ICON_SVG } from './classIcons';
import './deckEditor.css';

const DECKS_API = '/api/decks';

const TYPE_ORDER: readonly CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];
const TYPE_LABEL: Record<CardType, string> = {
  attack: 'Attack',
  skill: 'Skill',
  power: 'Power',
  aside: 'Aside',
  instant: 'Instant',
};
const COST_VALUES: readonly number[] = Array.from(new Set(Object.values(CARDS).map(def => def.cost))).sort(
  (a, b) => a - b,
);
const ALL_CLASS_CARDS: ReadonlySet<CardId> = new Set(Object.values(CLASS_CARDS).flat());

interface DeckEditorProps {
  /** The account's active class from App state. New decks start as this class. */
  classId: ClassId;
  /** Deck storage is per account; guests only see the sign-in prompt. */
  signedIn: boolean;
  /** Opens the sign-in modal from the guest prompt. */
  onSignIn?: () => void;
  /** True while the account is queued: the server rejects deck writes, so the editor disables them. */
  locked?: boolean;
}

interface DeckDraft {
  /** Saved deck id, or null for an unsaved deck. */
  id: string | null;
  name: string;
  classId: ClassId;
  isPublic: boolean;
  cards: Partial<Record<CardId, number>>;
}

interface DraftStats {
  total: number;
  classCards: number;
  poolCards: number;
  power: number;
  overCopies: CardId[];
  foreignCards: CardId[];
}

interface ExportedCode {
  /** Signature of the draft the code was exported from; a changed draft hides the stale code. */
  signature: string;
  code: string;
}

type BusyAction = 'save' | 'delete' | 'export' | 'import' | 'privacy' | 'active';

function draftFromSummary(deck: DeckSummary): DeckDraft {
  const cards: Partial<Record<CardId, number>> = {};
  for (const entry of deck.cards) {
    cards[entry.cardId] = (cards[entry.cardId] ?? 0) + entry.copies;
  }
  return { id: deck.id, name: deck.name, classId: deck.classId, isPublic: deck.isPublic, cards };
}

function draftEntries(draft: DeckDraft): DeckCard[] {
  const entries = Object.entries(draft.cards) as Array<[CardId, number | undefined]>;
  return entries
    .filter((entry): entry is [CardId, number] => (entry[1] ?? 0) > 0)
    .map(([cardId, copies]) => ({ cardId, copies }));
}

function statsFor(draft: DeckDraft): DraftStats {
  const classSet = new Set<CardId>(CLASS_CARDS[draft.classId]);
  const stats: DraftStats = { total: 0, classCards: 0, poolCards: 0, power: 0, overCopies: [], foreignCards: [] };
  for (const { cardId, copies } of draftEntries(draft)) {
    stats.total += copies;
    stats.power += CARDS[cardId].cost * copies;
    if (copies > DECK_MAX_COPIES) stats.overCopies.push(cardId);
    if (classSet.has(cardId)) stats.classCards += copies;
    else if (ALL_CLASS_CARDS.has(cardId)) stats.foreignCards.push(cardId);
    else stats.poolCards += copies;
  }
  return stats;
}

function problemsFor(draft: DeckDraft, stats: DraftStats): string[] {
  const problems: string[] = [];
  const className = CLASSES[draft.classId].name;
  if (!draft.name.trim()) problems.push(`Deck name must be 1-${DECK_NAME_MAX} characters.`);
  if (stats.foreignCards.length > 0) {
    problems.push(
      `${stats.foreignCards.map(id => CARDS[id].name).join(', ')} ${stats.foreignCards.length === 1 ? 'is' : 'are'} not in the global pool or your class.`,
    );
  }
  if (stats.total !== DECK_SIZE) {
    problems.push(`Decks need exactly ${DECK_SIZE} cards (got ${stats.total}).`);
  } else if (stats.poolCards !== DECK_SIZE - DECK_CLASS_CARDS) {
    problems.push(`Decks need ${DECK_SIZE - DECK_CLASS_CARDS} cards from the global pool (got ${stats.poolCards}).`);
  }
  if (stats.classCards !== DECK_CLASS_CARDS) {
    problems.push(`${className} cards: ${stats.classCards}/${DECK_CLASS_CARDS}. Decks need exactly ${DECK_CLASS_CARDS} from your class.`);
  }
  if (stats.overCopies.length > 0) {
    problems.push(stats.overCopies.map(id => `${CARDS[id].name} has ${draft.cards[id] ?? 0} copies (max ${DECK_MAX_COPIES}).`).join(' '));
  }
  if (stats.power > DECK_POWER_CAP) problems.push(`Deck power ${stats.power} exceeds the ${DECK_POWER_CAP} cap.`);
  return problems;
}

function sameAsSummary(draft: DeckDraft, deck: DeckSummary): boolean {
  if (draft.name !== deck.name || draft.classId !== deck.classId || draft.isPublic !== deck.isPublic) return false;
  const entries = draftEntries(draft);
  if (entries.length !== deck.cards.length) return false;
  const saved = new Map<CardId, number>(deck.cards.map(entry => [entry.cardId, entry.copies] as const));
  return entries.every(entry => saved.get(entry.cardId) === entry.copies);
}

function isDirty(draft: DeckDraft, saved: DeckSummary | null): boolean {
  if (draft.id == null) return draft.name.trim() !== '' || draft.isPublic || draftEntries(draft).length > 0;
  return saved == null || !sameAsSummary(draft, saved);
}

function counterClass(value: number, limit: number): string {
  if (value === limit) return ' deck-stat--ok';
  return value > limit ? ' deck-stat--over' : '';
}

function deckSignature(draft: DeckDraft): string {
  const cards = draftEntries(draft)
    .map(entry => `${entry.cardId}x${entry.copies}`)
    .sort()
    .join(',');
  return `${draft.classId}|${draft.name}|${draft.isPublic ? 1 : 0}|${cards}`;
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function failedBody(data: unknown): boolean {
  return typeof data === 'object' && data !== null && (data as { ok?: unknown }).ok === false;
}

/** Server messages from `{ error }` or the decks module's `{ errors: [{ message }] }`. */
function bodyErrorMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return null;
  const record = data as { error?: unknown; errors?: unknown };
  if (typeof record.error === 'string' && record.error) return record.error;
  if (Array.isArray(record.errors)) {
    const messages: string[] = [];
    for (const entry of record.errors) {
      if (typeof entry !== 'object' || entry === null) continue;
      const { message } = entry as { message?: unknown };
      if (typeof message === 'string' && message) messages.push(message);
    }
    if (messages.length > 0) return messages.join(' ');
  }
  return null;
}

/** Parse a response body and throw with the server's message on HTTP or body-level failure. */
async function ensureOk(res: Response, fallback: string): Promise<unknown> {
  const data = await readJson(res);
  if (!res.ok || failedBody(data)) throw new Error(bodyErrorMessage(data) ?? fallback);
  return data;
}

function readSavedDeck(value: unknown): DeckSummary | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  const nested = record.deck;
  const deck = (typeof nested === 'object' && nested !== null ? nested : record) as Record<string, unknown>;
  const { id, name, classId, cards, isPublic } = deck;
  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    !isClassId(classId) ||
    !Array.isArray(cards) ||
    typeof isPublic !== 'boolean'
  ) {
    return null;
  }
  const parsedCards: DeckCard[] = [];
  for (const entry of cards) {
    if (typeof entry !== 'object' || entry === null) return null;
    const { cardId, copies } = entry as Record<string, unknown>;
    if (typeof cardId !== 'string' || typeof copies !== 'number') return null;
    parsedCards.push({ cardId: cardId as CardId, copies });
  }
  return {
    id,
    name,
    classId,
    cards: parsedCards,
    power: typeof deck.power === 'number' ? deck.power : 0,
    isPublic,
    updatedAt: typeof deck.updatedAt === 'number' ? deck.updatedAt : 0,
  };
}

function newestDeck(decks: DeckSummary[]): DeckSummary | null {
  return decks.reduce<DeckSummary | null>(
    (newest, deck) => (!newest || deck.updatedAt > newest.updatedAt ? deck : newest),
    null,
  );
}

interface DecodedDeck {
  classId: ClassId;
  cards: DeckCard[];
}

/** Decoded deck code: the decks module's `{ classId, cards }` success shape. */
function readDecodedDeck(value: unknown): DecodedDeck | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  if (!isClassId(record.classId) || !Array.isArray(record.cards)) return null;
  const cards: DeckCard[] = [];
  for (const entry of record.cards) {
    if (typeof entry !== 'object' || entry === null) return null;
    const { cardId, copies } = entry as Record<string, unknown>;
    if (typeof cardId !== 'string' || typeof copies !== 'number') return null;
    cards.push({ cardId: cardId as CardId, copies });
  }
  return { classId: record.classId, cards };
}

export function DeckEditor({ classId, signedIn, onSignIn, locked = false }: DeckEditorProps) {
  const [payload, setPayload] = useState<DecksPayload | null>(null);
  const [draft, setDraft] = useState<DeckDraft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<BusyAction | null>(null);
  const [activeBusyId, setActiveBusyId] = useState<string | null>(null);
  const autoActivatedRef = useRef<string | null>(null);
  const [importCode, setImportCode] = useState('');
  const [exported, setExported] = useState<ExportedCode | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all');
  const [costFilter, setCostFilter] = useState<number | 'all'>('all');
  const [deckFilter, setDeckFilter] = useState<'all' | 'in' | 'out'>('all');

  const loadDecks = useCallback(async (): Promise<DecksPayload | null> => {
    try {
      const res = await fetch(DECKS_API);
      if (!res.ok) throw new Error('load failed');
      const data = (await res.json()) as DecksPayload;
      setPayload(data);
      setLoadError(null);
      return data;
    } catch {
      setLoadError('Could not load your decks.');
      return null;
    }
  }, []);

  const activateDeck = useCallback(async (deckId: string, quiet = false): Promise<void> => {
    setBusy('active');
    setActiveBusyId(deckId);
    if (!quiet) {
      setActionError(null);
      setNotice(null);
    }
    try {
      const res = await fetch(`${DECKS_API}/active`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ deckId }),
      });
      await ensureOk(res, 'Could not set the active deck.');
      setPayload(prev => (prev ? { ...prev, activeDeckId: deckId } : prev));
      if (!quiet) setNotice('Active deck updated.');
    } catch (err) {
      if (!quiet) setActionError(err instanceof Error ? err.message : 'Could not set the active deck.');
    } finally {
      setBusy(null);
      setActiveBusyId(null);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) {
      setPayload(null);
      setDraft(null);
      setLoadError(null);
      return;
    }
    let cancelled = false;
    void loadDecks().then(data => {
      if (cancelled || !data) return;
      setDraft(prev => {
        if (prev) return prev;
        const first = data.decks.find(deck => deck.id === data.activeDeckId) ?? data.decks[0];
        return first ? draftFromSummary(first) : null;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [signedIn, loadDecks]);

  useEffect(() => {
    if (locked || !payload || payload.activeDeckId || payload.decks.length === 0) return;
    const listKey = payload.decks.map(deck => deck.id).join(',');
    if (autoActivatedRef.current === listKey) return;
    autoActivatedRef.current = listKey;
    void activateDeck(payload.decks[0].id, true);
  }, [locked, payload, activateDeck]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const savedDeck = draft?.id ? (payload?.decks.find(deck => deck.id === draft.id) ?? null) : null;
  const dirty = draft != null && isDirty(draft, savedDeck);
  const stats = useMemo(() => (draft ? statsFor(draft) : null), [draft]);
  const problems = useMemo(() => (draft && stats ? problemsFor(draft, stats) : []), [draft, stats]);
  const ready = draft != null && problems.length === 0;
  const draftSignature = useMemo(() => (draft ? deckSignature(draft) : ''), [draft]);

  const browserIds = useMemo(() => {
    if (!draft) return [];
    const query = search.trim().toLowerCase();
    return [...STANDARD_POOL, ...CLASS_CARDS[draft.classId]]
      .filter(id => {
        const copies = draft.cards[id] ?? 0;
        if (deckFilter === 'in' && copies === 0) return false;
        if (deckFilter === 'out' && copies > 0) return false;
        const def = CARDS[id];
        if (typeFilter !== 'all' && def.type !== typeFilter) return false;
        if (costFilter !== 'all' && def.cost !== costFilter) return false;
        if (!query) return true;
        return def.name.toLowerCase().includes(query) || def.text.toLowerCase().includes(query);
      })
      .sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  }, [draft, search, typeFilter, costFilter, deckFilter]);

  const deckEntries = useMemo(() => {
    if (!draft) return [];
    const classSet = new Set<CardId>(CLASS_CARDS[draft.classId]);
    return draftEntries(draft)
      .map(entry => ({
        ...entry,
        isClass: classSet.has(entry.cardId),
        isForeign: !classSet.has(entry.cardId) && ALL_CLASS_CARDS.has(entry.cardId),
      }))
      .sort((a, b) => CARDS[a.cardId].cost - CARDS[b.cardId].cost || CARDS[a.cardId].name.localeCompare(CARDS[b.cardId].name));
  }, [draft]);

  const addCard = (cardId: CardId) => {
    setDraft(prev => {
      if (!prev) return prev;
      const copies = prev.cards[cardId] ?? 0;
      if (copies >= DECK_MAX_COPIES) return prev;
      return { ...prev, cards: { ...prev.cards, [cardId]: copies + 1 } };
    });
  };

  const removeCard = (cardId: CardId) => {
    setDraft(prev => {
      if (!prev) return prev;
      const copies = prev.cards[cardId] ?? 0;
      if (copies <= 0) return prev;
      const cards = { ...prev.cards };
      if (copies === 1) delete cards[cardId];
      else cards[cardId] = copies - 1;
      return { ...prev, cards };
    });
  };

  const openDeck = (deck: DeckSummary) => {
    if (dirty && !window.confirm('Discard unsaved changes to this deck?')) return;
    setDraft(draftFromSummary(deck));
    setExported(null);
    setActionError(null);
    setNotice(null);
  };

  const startNewDeck = () => {
    if (payload != null && payload.decks.length >= payload.maxDecks) return;
    if (dirty && !window.confirm('Discard unsaved changes to this deck?')) return;
    setDraft({ id: null, name: '', classId, isPublic: false, cards: {} });
    setExported(null);
    setActionError(null);
    setNotice(null);
  };

  const saveDraft = async () => {
    if (!draft || !ready || busy != null) return;
    const editingId = draft.id;
    setBusy('save');
    setActionError(null);
    setNotice(null);
    setExported(null);
    try {
      const body: DeckWritePayload = {
        name: draft.name.trim(),
        classId: draft.classId,
        cards: draftEntries(draft),
        isPublic: draft.isPublic,
      };
      const res = await fetch(editingId ? `${DECKS_API}/${encodeURIComponent(editingId)}` : DECKS_API, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await ensureOk(res, 'Could not save the deck.');
      const saved = readSavedDeck(data);
      const list = await loadDecks();
      const pool = list?.decks ?? [];
      const fresh =
        (editingId ? pool.find(deck => deck.id === editingId) : undefined) ??
        (saved ? pool.find(deck => deck.id === saved.id) : undefined) ??
        (editingId ? undefined : newestDeck(pool)) ??
        saved ??
        null;
      if (fresh) setDraft(draftFromSummary(fresh));
      setNotice('Deck saved.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save the deck.');
    } finally {
      setBusy(null);
    }
  };

  const deleteDraft = async () => {
    if (!draft?.id || busy != null) return;
    const deckId = draft.id;
    const deckName = draft.name;
    if (!window.confirm(`Delete "${deckName}"? This cannot be undone.`)) return;
    setBusy('delete');
    setActionError(null);
    setNotice(null);
    try {
      const res = await fetch(`${DECKS_API}/${encodeURIComponent(deckId)}`, { method: 'DELETE' });
      await ensureOk(res, 'Could not delete the deck.');
      setDraft(null);
      setExported(null);
      await loadDecks();
      setNotice('Deck deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete the deck.');
    } finally {
      setBusy(null);
    }
  };

  const exportDeck = async () => {
    if (!draft || busy != null) return;
    const signature = deckSignature(draft);
    setBusy('export');
    setActionError(null);
    try {
      const body: DeckWritePayload = {
        name: draft.name.trim() || 'Untitled deck',
        classId: draft.classId,
        cards: draftEntries(draft),
        isPublic: draft.isPublic,
      };
      const res = await fetch(`${DECKS_API}/encode`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await ensureOk(res, 'Could not export this deck.')) as DeckCodePayload | null;
      if (!data || typeof data.code !== 'string' || !data.code) throw new Error('Could not export this deck.');
      setExported({ signature, code: data.code });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not export this deck.');
    } finally {
      setBusy(null);
    }
  };

  const importDeck = async () => {
    const code = importCode.trim();
    if (!code || busy != null) return;
    if (dirty && !window.confirm('Discard unsaved changes to this deck?')) return;
    setBusy('import');
    setActionError(null);
    setNotice(null);
    try {
      const body: DeckCodePayload = { code };
      const res = await fetch(`${DECKS_API}/decode`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await ensureOk(res, 'Could not import that deck code.');
      const decoded = readDecodedDeck(data);
      if (!decoded) throw new Error('Could not import that deck code.');
      const cards: Partial<Record<CardId, number>> = {};
      for (const entry of decoded.cards) {
        cards[entry.cardId] = (cards[entry.cardId] ?? 0) + entry.copies;
      }
      setDraft({ id: null, name: 'Imported deck', classId: decoded.classId, isPublic: false, cards });
      setExported(null);
      setImportCode('');
      setNotice('Deck code loaded. Save the deck to keep it.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not import that deck code.');
    } finally {
      setBusy(null);
    }
  };

  const copyCode = async () => {
    if (!exported) return;
    try {
      await navigator.clipboard.writeText(exported.code);
      setNotice('Deck code copied.');
    } catch {
      setActionError('Could not copy the code. Select it and copy it manually.');
    }
  };

  const togglePrivacy = async (deck: DeckSummary) => {
    if (busy != null) return;
    setBusy('privacy');
    setActionError(null);
    setNotice(null);
    try {
      const res = await fetch(`${DECKS_API}/${encodeURIComponent(deck.id)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ isPublic: !deck.isPublic }),
      });
      if (res.status === 404 || res.status === 405) {
        setNotice('Deck visibility changes are not available yet.');
        return;
      }
      await ensureOk(res, 'Could not update the deck.');
      await loadDecks();
      setDraft(prev => (prev && prev.id === deck.id ? { ...prev, isPublic: !deck.isPublic } : prev));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update the deck.');
    } finally {
      setBusy(null);
    }
  };

  const atCap = payload != null && payload.decks.length >= payload.maxDecks;
  const hasDecks = (payload?.decks.length ?? 0) > 0;
  const activeDeckId = payload?.activeDeckId ?? null;
  const classDef = CLASSES[classId];

  if (!signedIn) {
    return (
      <div className="deck-editor">
        <section className="home-panel deck-editor__guest">
          <h2 className="home-panel__title">Deck workshop</h2>
          <p className="home-panel__sub">
            Sign in to build and save custom decks for Timed and Ranked matches.
          </p>
          {onSignIn && (
            <button className="gold-btn" type="button" onClick={onSignIn}>
              Sign in
            </button>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="deck-editor">
      <section className="home-panel deck-editor__head">
        <div className="deck-editor__head-copy">
          <h2 className="home-panel__title">Deck workshop</h2>
          <p className="home-panel__sub">
            Exactly {DECK_SIZE} cards: {DECK_SIZE - DECK_CLASS_CARDS} from the shared pool and{' '}
            {DECK_CLASS_CARDS} from your class, at most {DECK_MAX_COPIES} copies of each, power {DECK_POWER_CAP} or
            under. New decks start as {classDef.name}.
          </p>
        </div>
        <button className="gold-btn" type="button" disabled={busy != null || atCap || locked} onClick={startNewDeck}>
          New deck
        </button>
      </section>

      {loadError && (
        <div className="deck-editor__notice deck-editor__notice--error" role="alert">
          <span>{loadError}</span>
          <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => void loadDecks()}>
            Retry
          </button>
        </div>
      )}
      {(actionError || notice) && (
        <div
          className={`deck-editor__notice${actionError ? ' deck-editor__notice--error' : ' deck-editor__notice--ok'}`}
          role="status"
        >
          {actionError ?? notice}
        </div>
      )}
      {locked && (
        <div className="deck-editor__notice" role="status">
          You are in the queue. Leave the queue to change or save decks.
        </div>
      )}

      <div className="deck-editor__body">
        <aside className="home-panel deck-editor__slots" aria-label="Saved decks">
          <div className="deck-editor__slots-head">
            <h3 className="deck-editor__section-title">Saved decks</h3>
            <span className="deck-editor__slots-count">
              {payload ? `${payload.decks.length}/${payload.maxDecks}` : '…'}
            </span>
          </div>
          {payload == null && !loadError && <p className="deck-editor__empty">Loading your decks…</p>}
          {payload != null && payload.decks.length === 0 && (
            <p className="deck-editor__empty">No saved decks yet. Start with "New deck".</p>
          )}
          <ul className="deck-slots">
            {payload?.decks.map(deck => {
              const total = deck.cards.reduce((sum, entry) => sum + entry.copies, 0);
              const active = activeDeckId === deck.id;
              const open = draft?.id === deck.id;
              return (
                <li key={deck.id} className={`deck-slot${open ? ' deck-slot--open' : ''}`}>
                  <button className="deck-slot__open" type="button" onClick={() => openDeck(deck)}>
                    <span className="deck-slot__title">
                      <span
                        className="deck-slot__class"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[deck.classId] }}
                      />
                      <span className="deck-slot__name">{deck.name}</span>
                      {active && <span className="deck-slot__active">Active</span>}
                    </span>
                    <span className="deck-slot__meta">
                      {CLASSES[deck.classId].name} · {total} cards · {deck.power} power
                    </span>
                  </button>
                  {!active && (
                    <button
                      className="deck-slot__privacy"
                      type="button"
                      disabled={busy != null || locked}
                      title="Use this deck for Timed and Ranked"
                      onClick={() => void activateDeck(deck.id)}
                    >
                      {activeBusyId === deck.id ? 'Setting…' : 'Set active'}
                    </button>
                  )}
                  <button
                    className={`deck-slot__privacy${deck.isPublic ? ' deck-slot__privacy--public' : ''}`}
                    type="button"
                    aria-pressed={deck.isPublic}
                    disabled={busy != null || locked}
                    title={
                      deck.isPublic
                        ? 'Shown on your profile. Click to make it private.'
                        : 'Private. Click to show it on your profile.'
                    }
                    onClick={() => void togglePrivacy(deck)}
                  >
                    {deck.isPublic ? 'Public' : 'Private'}
                  </button>
                </li>
              );
            })}
          </ul>
          {atCap && (
            <p className="deck-editor__empty">
              All {payload?.maxDecks ?? ''} slots are used. Delete a deck to make room.
            </p>
          )}
        </aside>

        <section className="deck-editor__work">
          {draft && stats ? (
            <>
              <div className="home-panel deck-editor__meta">
                <div className="deck-editor__meta-row">
                  <label className="lobby__field deck-editor__name" htmlFor="deckName">
                    <span className="lobby__label">Deck name</span>
                    <input
                      id="deckName"
                      className="lobby__input"
                      type="text"
                      value={draft.name}
                      maxLength={DECK_NAME_MAX}
                      placeholder="My deck"
                      disabled={locked}
                      onChange={event => setDraft(prev => (prev ? { ...prev, name: event.target.value } : prev))}
                    />
                  </label>
                  <div className="deck-editor__class">
                    <span className="lobby__label">Class</span>
                    <span className="deck-editor__class-chip">
                      <span
                        className="deck-editor__class-icon"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: CLASS_ICON_SVG[draft.classId] }}
                      />
                      {CLASSES[draft.classId].name}
                    </span>
                  </div>
                  <button
                    className={`deck-toggle${draft.isPublic ? ' deck-toggle--on' : ''}`}
                    type="button"
                    aria-pressed={draft.isPublic}
                    disabled={locked}
                    onClick={() => setDraft(prev => (prev ? { ...prev, isPublic: !prev.isPublic } : prev))}
                  >
                    <span className="deck-toggle__dot" />
                    {draft.isPublic ? 'Public' : 'Private'}
                  </button>
                </div>
                {draft.classId !== classId && (
                  <p className="deck-editor__hint">
                    This deck is for {CLASSES[draft.classId].name} while your active class is {classDef.name}. It
                    only queues when your active class matches.
                  </p>
                )}
                <div className="deck-editor__actions">
                  <button
                    className="gold-btn"
                    type="button"
                    disabled={!ready || busy != null || !dirty || locked}
                    onClick={() => void saveDraft()}
                  >
                    {busy === 'save' ? 'Saving…' : draft.id ? 'Save changes' : 'Save deck'}
                  </button>
                  {dirty && draft.id && savedDeck && (
                    <button className="ghost-btn" type="button" disabled={busy != null} onClick={() => openDeck(savedDeck)}>
                      Discard
                    </button>
                  )}
                  {draft.id && (
                    <button className="danger-btn" type="button" disabled={busy != null || locked} onClick={() => void deleteDraft()}>
                      {busy === 'delete' ? 'Deleting…' : 'Delete'}
                    </button>
                  )}
                  <span className="deck-editor__saved-hint">
                    {draft.id ? (dirty ? 'Unsaved changes' : 'Saved to your account') : 'Not saved yet'}
                  </span>
                </div>
              </div>

              <div className="home-panel deck-editor__stats">
                <div className="deck-stats">
                  <div className={`deck-stat${counterClass(stats.total, DECK_SIZE)}`}>
                    <span className="deck-stat__label">Cards</span>
                    <span className="deck-stat__value">
                      {stats.total}
                      <small>/{DECK_SIZE}</small>
                    </span>
                  </div>
                  <div className={`deck-stat${counterClass(stats.classCards, DECK_CLASS_CARDS)}`}>
                    <span className="deck-stat__label">{CLASSES[draft.classId].name} cards</span>
                    <span className="deck-stat__value">
                      {stats.classCards}
                      <small>/{DECK_CLASS_CARDS}</small>
                    </span>
                  </div>
                  <div className={`deck-stat${counterClass(stats.poolCards, DECK_SIZE - DECK_CLASS_CARDS)}`}>
                    <span className="deck-stat__label">Pool cards</span>
                    <span className="deck-stat__value">
                      {stats.poolCards}
                      <small>/{DECK_SIZE - DECK_CLASS_CARDS}</small>
                    </span>
                  </div>
                  <div className={`deck-stat${stats.power > DECK_POWER_CAP ? ' deck-stat--over' : ''}`}>
                    <span className="deck-stat__label">Power</span>
                    <span className="deck-stat__value">
                      {stats.power}
                      <small>/{DECK_POWER_CAP}</small>
                    </span>
                    <div
                      className="deck-power"
                      role="progressbar"
                      aria-label="Power used"
                      aria-valuemin={0}
                      aria-valuemax={DECK_POWER_CAP}
                      aria-valuenow={Math.min(stats.power, DECK_POWER_CAP)}
                    >
                      <div
                        className="deck-power__fill"
                        style={{ width: `${Math.min(100, (stats.power / DECK_POWER_CAP) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
                {problems.length > 0 ? (
                  <ul className="deck-problems" aria-label="Deck problems">
                    {problems.map(problem => (
                      <li key={problem}>{problem}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="deck-ready">
                    {draft.classId === classId
                      ? 'Legal deck. Ready for the Timed and Ranked queues.'
                      : `Legal deck. Set your active class to ${CLASSES[draft.classId].name} to queue it.`}
                  </p>
                )}
              </div>

              <div className="deck-editor__grid">
                <section className="home-panel deck-browser">
                  <div className="deck-browser__head">
                    <h3 className="deck-editor__section-title">Card pool</h3>
                    <span className="deck-browser__count">{browserIds.length} cards</span>
                  </div>
                  <div className="deck-browser__filters">
                    <input
                      className="lobby__input deck-browser__search"
                      type="search"
                      placeholder="Search name or text"
                      aria-label="Search cards"
                      value={search}
                      onChange={event => setSearch(event.target.value)}
                    />
                    <div className="deck-filter-group" role="group" aria-label="Deck contents">
                      <button
                        className={`deck-chip${deckFilter === 'all' ? ' deck-chip--active' : ''}`}
                        type="button"
                        aria-pressed={deckFilter === 'all'}
                        onClick={() => setDeckFilter('all')}
                      >
                        All cards
                      </button>
                      <button
                        className={`deck-chip${deckFilter === 'in' ? ' deck-chip--active' : ''}`}
                        type="button"
                        aria-pressed={deckFilter === 'in'}
                        onClick={() => setDeckFilter('in')}
                      >
                        In deck
                      </button>
                      <button
                        className={`deck-chip${deckFilter === 'out' ? ' deck-chip--active' : ''}`}
                        type="button"
                        aria-pressed={deckFilter === 'out'}
                        onClick={() => setDeckFilter('out')}
                      >
                        Not in deck
                      </button>
                    </div>
                    <div className="deck-filter-group" role="group" aria-label="Card type">
                      <button
                        className={`deck-chip${typeFilter === 'all' ? ' deck-chip--active' : ''}`}
                        type="button"
                        aria-pressed={typeFilter === 'all'}
                        onClick={() => setTypeFilter('all')}
                      >
                        All types
                      </button>
                      {TYPE_ORDER.map(type => (
                        <button
                          key={type}
                          className={`deck-chip${typeFilter === type ? ' deck-chip--active' : ''}`}
                          type="button"
                          aria-pressed={typeFilter === type}
                          onClick={() => setTypeFilter(type)}
                        >
                          {TYPE_LABEL[type]}
                        </button>
                      ))}
                    </div>
                    <div className="deck-filter-group" role="group" aria-label="Energy cost">
                      <button
                        className={`deck-chip${costFilter === 'all' ? ' deck-chip--active' : ''}`}
                        type="button"
                        aria-pressed={costFilter === 'all'}
                        onClick={() => setCostFilter('all')}
                      >
                        Any cost
                      </button>
                      {COST_VALUES.map(cost => (
                        <button
                          key={cost}
                          className={`deck-chip${costFilter === cost ? ' deck-chip--active' : ''}`}
                          type="button"
                          aria-pressed={costFilter === cost}
                          onClick={() => setCostFilter(cost)}
                        >
                          {cost}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="deck-browser__grid">
                    {browserIds.map(id => {
                      const copies = draft.cards[id] ?? 0;
                      const maxed = copies >= DECK_MAX_COPIES;
                      const isClass = CLASS_CARDS[draft.classId].includes(id);
                      return (
                        <div
                          key={id}
                          className={`deck-browser__tile${copies > 0 ? ' deck-browser__tile--in' : ''}${maxed ? ' deck-browser__tile--maxed' : ''}`}
                        >
                          <CardView
                            cardId={id}
                            label={`${CARDS[id].name}. ${copies} of ${DECK_MAX_COPIES} copies. ${maxed ? 'Maximum copies.' : 'Add a copy.'}`}
                            onClick={locked ? undefined : () => addCard(id)}
                            onKeyDown={event => {
                              if (locked) return;
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                addCard(id);
                              }
                            }}
                          />
                          {isClass && (
                            <span className="deck-browser__class" aria-hidden="true">
                              Class
                            </span>
                          )}
                          <div
                            className="deck-browser__pill"
                            role="group"
                            aria-label={`${CARDS[id].name}: ${copies} of ${DECK_MAX_COPIES} copies`}
                          >
                            <button
                              className="deck-browser__pill-btn"
                              type="button"
                              aria-label={`Remove one ${CARDS[id].name}`}
                              disabled={locked || copies === 0}
                              onClick={() => removeCard(id)}
                            >
                              −
                            </button>
                            <span className="deck-browser__pill-count" aria-hidden="true">
                              {copies}/{DECK_MAX_COPIES}
                            </span>
                            <button
                              className="deck-browser__pill-btn"
                              type="button"
                              aria-label={`Add one ${CARDS[id].name}`}
                              disabled={locked || maxed}
                              onClick={() => addCard(id)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {browserIds.length === 0 && <p className="deck-editor__empty">No cards match those filters.</p>}
                  </div>
                </section>

                <div className="deck-side">
                  <section className="home-panel deck-list">
                    <div className="deck-list__head">
                      <h3 className="deck-editor__section-title">Your deck</h3>
                      <span className="deck-list__count">{stats.total} cards</span>
                    </div>
                    {deckEntries.length === 0 ? (
                      <p className="deck-editor__empty">Empty. Use + on a card in the pool to add copies.</p>
                    ) : (
                      <ul className="deck-cards" aria-label="Cards in this deck">
                        {deckEntries.map(entry => (
                          <li
                            key={entry.cardId}
                            className={`deck-cards__row${entry.isClass ? ' deck-cards__row--class' : ''}${entry.isForeign ? ' deck-cards__row--illegal' : ''}`}
                          >
                            <span className="deck-cards__cost">{CARDS[entry.cardId].cost}</span>
                            <span className="deck-cards__name">
                              {CARDS[entry.cardId].name}
                              {entry.isClass && <span className="deck-cards__tag">Class</span>}
                              {entry.isForeign && <span className="deck-cards__tag deck-cards__tag--bad">Other class</span>}
                            </span>
                            <span className="deck-cards__copies">×{entry.copies}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="home-panel deck-code">
                    <h3 className="deck-editor__section-title">Deck code</h3>
                    <p className="home-panel__sub">
                      Import a code to save it as a new deck, or export the saved deck you have open.
                    </p>
                    <div className="deck-code__row">
                      <input
                        className="lobby__input"
                        type="text"
                        placeholder="Paste a deck code"
                        aria-label="Deck code to import"
                        value={importCode}
                        onChange={event => setImportCode(event.target.value)}
                      />
                      <button
                        className="ghost-btn"
                        type="button"
                        disabled={busy != null || !importCode.trim() || locked}
                        onClick={() => void importDeck()}
                      >
                        {busy === 'import' ? 'Importing…' : 'Import'}
                      </button>
                    </div>
                    <div className="deck-code__row">
                      <button
                        className="ghost-btn"
                        type="button"
                        disabled={busy != null}
                        onClick={() => void exportDeck()}
                      >
                        {busy === 'export' ? 'Exporting…' : 'Export current deck'}
                      </button>
                      {stats.total === 0 && <span className="deck-code__hint">Add some cards first.</span>}
                    </div>
                    {exported && exported.signature === draftSignature && (
                      <div className="deck-code__out">
                        <textarea
                          className="deck-code__code"
                          readOnly
                          rows={3}
                          aria-label="Exported deck code"
                          value={exported.code}
                          onFocus={event => event.currentTarget.select()}
                        />
                        <button className="ghost-btn ghost-btn--sm" type="button" onClick={() => void copyCode()}>
                          Copy code
                        </button>
                      </div>
                    )}
                  </section>
                </div>
              </div>
            </>
          ) : (
            <section className="home-panel deck-editor__blank">
              <h2 className="home-panel__title">{hasDecks ? 'Pick a deck' : 'Build your first deck'}</h2>
              <p className="home-panel__sub">
                {hasDecks
                  ? 'Open one from the saved decks or start a new one.'
                  : `Pick ${DECK_SIZE} cards: ${DECK_SIZE - DECK_CLASS_CARDS} from the shared pool and ${DECK_CLASS_CARDS} from the ${classDef.name} arsenal.`}
              </p>
              <button className="gold-btn" type="button" disabled={busy != null || atCap || locked} onClick={startNewDeck}>
                New deck
              </button>
            </section>
          )}
        </section>
      </div>
    </div>
  );
}
