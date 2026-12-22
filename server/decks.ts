import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

import { CARD_ID_LIST } from '../shared/cardIds';
import { CARDS } from '../shared/cards';
import { CLASS_CARDS, CLASS_IDS, isClassId } from '../shared/classes';
import {
  DECK_CLASS_CARDS,
  DECK_MAX_COPIES,
  DECK_NAME_MAX,
  DECK_POWER_CAP,
  DECK_SIZE,
  MAX_DECKS,
  type DeckCard,
  type DeckSummary,
  type DeckVisibilityPayload,
  type DecksPayload,
} from '../shared/competitive';
import { STANDARD_POOL } from '../shared/pools';
import { shuffleWithRng } from '../shared/rng';
import type { CardId, ClassId } from '../shared/types';

/** One saved deck row plus its parsed card list. */
export interface SavedDeck {
  id: string;
  userId: string;
  name: string;
  classId: ClassId;
  cards: DeckCard[];
  power: number;
  isPublic: boolean;
  createdAt: number;
  updatedAt: number;
}

/** Body of POST /api/decks and PUT /api/decks/:id (the code path is expanded first). */
export interface DeckWriteInput {
  name: string;
  classId: ClassId;
  cards: readonly DeckCard[];
  isPublic: boolean;
}

export type DeckErrorCode =
  | 'name'
  | 'class'
  | 'size'
  | 'classCount'
  | 'copies'
  | 'power'
  | 'illegal'
  | 'limit'
  | 'notFound'
  | 'code'
  | 'cards'
  | 'visibility';

/** One structured problem so the client can point at the right field or card. */
export interface DeckError {
  code: DeckErrorCode;
  message: string;
  cardId?: CardId;
}

export type DeckResult = { ok: true; deck: SavedDeck } | { ok: false; errors: DeckError[] };
export type DeckCodeResult =
  | { ok: true; classId: ClassId; cards: DeckCard[] }
  | { ok: false; errors: DeckError[] };

const STANDARD_POOL_SET: ReadonlySet<CardId> = new Set(STANDARD_POOL);
const CARD_INDEX: ReadonlyMap<CardId, number> = new Map(CARD_ID_LIST.map((id, index) => [id, index]));
const CARD_BY_INDEX: readonly CardId[] = CARD_ID_LIST;
const CLASS_INDEX: ReadonlyMap<ClassId, number> = new Map(CLASS_IDS.map((id, index) => [id, index]));

const DECK_CODE_VERSION = 1;
const CODE_HEADER_BYTES = 2;
const CODE_ENTRY_BYTES = 3;
/** Keeps the match-order shuffle distinct from the engine's own deck shuffle. */
const DECK_ORDER_SALT = 0x2f6e2b1;

function cardOrder(cardId: CardId): number {
  return CARD_INDEX.get(cardId) ?? CARD_ID_LIST.length;
}

function sortedCards(counts: ReadonlyMap<CardId, number>): DeckCard[] {
  return [...counts.entries()]
    .map(([cardId, copies]) => ({ cardId, copies }))
    .sort((a, b) => cardOrder(a.cardId) - cardOrder(b.cardId));
}

/** Merge duplicate entries and order cards by the canonical card list. */
function normalizeCards(cards: readonly DeckCard[]): DeckCard[] {
  const counts = new Map<CardId, number>();
  for (const card of cards) {
    if (!CARD_INDEX.has(card.cardId)) throw new Error(`Unknown card id: ${card.cardId}`);
    if (!Number.isInteger(card.copies) || card.copies < 1) throw new Error(`Invalid copies for ${card.cardId}`);
    counts.set(card.cardId, (counts.get(card.cardId) ?? 0) + card.copies);
  }
  return sortedCards(counts);
}

/** Total energy cost of a deck (copies included). */
export function deckPower(cards: readonly DeckCard[]): number {
  let power = 0;
  for (const card of cards) {
    if (!CARD_INDEX.has(card.cardId)) continue;
    power += CARDS[card.cardId].cost * card.copies;
  }
  return power;
}

/** Trimmed deck name, or null when it is empty or over the length bound. */
export function normalizeDeckName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.trim();
  return name.length > 0 && name.length <= DECK_NAME_MAX ? name : null;
}

/**
 * Check a card list against the custom-deck rules for one class: 40 cards,
 * exactly 4 class cards, max 2 copies, power <= 52, every card legal.
 * Returns every problem found; an empty array means the deck is legal.
 */
export function validateDeck(classId: ClassId, cards: readonly DeckCard[]): DeckError[] {
  if (!isClassId(classId)) return [{ code: 'class', message: 'Unknown class.' }];
  const errors: DeckError[] = [];
  const classCards: ReadonlySet<CardId> = new Set(CLASS_CARDS[classId]);
  const counts = new Map<CardId, number>();

  for (const card of cards) {
    if (!Number.isInteger(card.copies) || card.copies < 1) {
      errors.push({ code: 'copies', message: 'Each card needs at least one copy.', cardId: card.cardId });
      continue;
    }
    if (!classCards.has(card.cardId) && !STANDARD_POOL_SET.has(card.cardId)) {
      errors.push({
        code: 'illegal',
        message: `${CARD_INDEX.has(card.cardId) ? CARDS[card.cardId].name : card.cardId} is not in the global pool or your class.`,
        cardId: card.cardId,
      });
      continue;
    }
    counts.set(card.cardId, (counts.get(card.cardId) ?? 0) + card.copies);
  }

  for (const [cardId, copies] of counts) {
    if (copies > DECK_MAX_COPIES) {
      errors.push({
        code: 'copies',
        message: `${CARDS[cardId].name} has ${copies} copies (max ${DECK_MAX_COPIES}).`,
        cardId,
      });
    }
  }

  let classCount = 0;
  let total = 0;
  let power = 0;
  for (const [cardId, copies] of counts) {
    total += copies;
    power += CARDS[cardId].cost * copies;
    if (classCards.has(cardId)) classCount += copies;
  }

  if (classCount !== DECK_CLASS_CARDS) {
    errors.push({
      code: 'classCount',
      message: `Decks need exactly ${DECK_CLASS_CARDS} cards from your class (got ${classCount}).`,
    });
  }
  if (total !== DECK_SIZE) {
    errors.push({ code: 'size', message: `Decks need exactly ${DECK_SIZE} cards (got ${total}).` });
  }
  if (power > DECK_POWER_CAP) {
    errors.push({ code: 'power', message: `Deck power ${power} exceeds the ${DECK_POWER_CAP} cap.` });
  }
  return errors;
}

/** Name, class and card-list validation for a create/update body. */
export function validateDeckInput(input: DeckWriteInput): DeckError[] {
  const errors: DeckError[] = [];
  if (normalizeDeckName(input.name) === null) {
    errors.push({ code: 'name', message: `Deck name must be 1-${DECK_NAME_MAX} characters.` });
  }
  if (!isClassId(input.classId)) {
    errors.push({ code: 'class', message: 'Unknown class.' });
  } else {
    errors.push(...validateDeck(input.classId, input.cards));
  }
  return errors;
}

/* ================= REQUEST BODY ================= */

export type DeckWriteParse =
  | { ok: true; input: DeckWriteInput }
  | { ok: false; errors: DeckError[] };

function parseDeckCards(raw: unknown): DeckCard[] | null {
  if (!Array.isArray(raw)) return null;
  const cards: DeckCard[] = [];
  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) return null;
    const card = entry as { cardId?: unknown; copies?: unknown };
    if (typeof card.cardId !== 'string') return null;
    if (typeof card.copies !== 'number' || !Number.isInteger(card.copies) || card.copies < 1) return null;
    cards.push({ cardId: card.cardId as CardId, copies: card.copies });
  }
  return cards;
}

/**
 * Resolve a DeckWritePayload body: `code` may replace `cards`, and the code's
 * class must agree with the selected class. Runs the full deck validation.
 */
export function parseDeckWrite(raw: unknown): DeckWriteParse {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, errors: [{ code: 'cards', message: 'Invalid deck body.' }] };
  }
  const body = raw as Record<string, unknown>;
  const errors: DeckError[] = [];
  const name = typeof body.name === 'string' ? body.name : '';
  const isPublic = body.isPublic === true;
  let classId = isClassId(body.classId) ? body.classId : null;
  if (classId === null) errors.push({ code: 'class', message: 'Unknown class.' });

  let cards: DeckCard[] | null = null;
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  if (code.length > 0) {
    const decoded = decodeDeckCode(code);
    if (!decoded.ok) return { ok: false, errors: decoded.errors };
    if (classId !== null && classId !== decoded.classId) {
      errors.push({ code: 'class', message: 'Deck code class does not match the selected class.' });
    }
    classId = decoded.classId;
    cards = decoded.cards;
  } else {
    cards = parseDeckCards(body.cards);
    if (cards === null) errors.push({ code: 'cards', message: 'Cards must be a list of card ids with copies.' });
  }

  if (classId === null || cards === null) return { ok: false, errors };
  const input: DeckWriteInput = { name, classId, cards, isPublic };
  errors.push(...validateDeckInput(input));
  return errors.length > 0 ? { ok: false, errors } : { ok: true, input };
}

export type DeckVisibilityParse =
  | ({ ok: true } & DeckVisibilityPayload)
  | { ok: false; errors: DeckError[] };

/** Body of PATCH /api/decks/:id: only the public flag, never the card list. */
export function parseDeckVisibility(raw: unknown): DeckVisibilityParse {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, errors: [{ code: 'visibility', message: 'isPublic must be true or false.' }] };
  }
  const isPublic = (raw as { isPublic?: unknown }).isPublic;
  if (typeof isPublic !== 'boolean') {
    return { ok: false, errors: [{ code: 'visibility', message: 'isPublic must be true or false.' }] };
  }
  return { ok: true, isPublic };
}

/* ================= DECK CODES ================= */

function codeError(message: string): DeckError {
  return { code: 'code', message };
}

/**
 * Encode a deck as base64url: version byte, class index, then (card index,
 * copies) entries. Card and class indices come from the canonical shared lists.
 */
export function encodeDeckCode(classId: ClassId, cards: readonly DeckCard[]): string {
  const classIndex = CLASS_INDEX.get(classId);
  if (classIndex === undefined) throw new Error(`Unknown class: ${classId}`);
  const normalized = normalizeCards(cards);
  const bytes = Buffer.alloc(CODE_HEADER_BYTES + normalized.length * CODE_ENTRY_BYTES);
  bytes.writeUInt8(DECK_CODE_VERSION, 0);
  bytes.writeUInt8(classIndex, 1);
  normalized.forEach((card, i) => {
    const cardIndex = CARD_INDEX.get(card.cardId);
    if (cardIndex === undefined) throw new Error(`Unknown card id: ${card.cardId}`);
    if (card.copies > 255) throw new Error(`Too many copies of ${card.cardId}`);
    const offset = CODE_HEADER_BYTES + i * CODE_ENTRY_BYTES;
    bytes.writeUInt16BE(cardIndex, offset);
    bytes.writeUInt8(card.copies, offset + 2);
  });
  return bytes.toString('base64url');
}

/** Decode a deck code and validate the deck it describes. */
export function decodeDeckCode(code: string): DeckCodeResult {
  if (typeof code !== 'string' || code.length === 0 || !/^[A-Za-z0-9_-]+={0,2}$/.test(code)) {
    return { ok: false, errors: [codeError('Deck code is malformed.')] };
  }
  const unpadded = code.replace(/=+$/, '');
  const bytes = Buffer.from(unpadded, 'base64url');
  if (bytes.length < CODE_HEADER_BYTES || (bytes.length - CODE_HEADER_BYTES) % CODE_ENTRY_BYTES !== 0) {
    return { ok: false, errors: [codeError('Deck code is truncated.')] };
  }
  if (bytes.toString('base64url') !== unpadded) {
    return { ok: false, errors: [codeError('Deck code is malformed.')] };
  }
  if (bytes.readUInt8(0) !== DECK_CODE_VERSION) {
    return { ok: false, errors: [codeError('Unsupported deck code version.')] };
  }
  const classId = CLASS_IDS[bytes.readUInt8(1)];
  if (!classId) return { ok: false, errors: [codeError('Deck code has an unknown class.')] };

  const counts = new Map<CardId, number>();
  for (let offset = CODE_HEADER_BYTES; offset < bytes.length; offset += CODE_ENTRY_BYTES) {
    const cardId = CARD_BY_INDEX[bytes.readUInt16BE(offset)];
    if (!cardId) return { ok: false, errors: [codeError('Deck code has an unknown card.')] };
    const copies = bytes.readUInt8(offset + 2);
    if (copies < 1 || copies > DECK_MAX_COPIES) {
      return { ok: false, errors: [codeError('Deck code has an invalid copy count.')] };
    }
    if (counts.has(cardId)) return { ok: false, errors: [codeError('Deck code lists a card twice.')] };
    counts.set(cardId, copies);
  }

  const cards = sortedCards(counts);
  const errors = validateDeck(classId, cards);
  return errors.length > 0 ? { ok: false, errors } : { ok: true, classId, cards };
}

/* ================= MATCH ORDER ================= */

/** Expand copies and shuffle deterministically from the match seed. */
export function expandDeckForMatch(cards: readonly DeckCard[], seed: number): CardId[] {
  const expanded: CardId[] = [];
  for (const card of cards) {
    for (let i = 0; i < card.copies; i++) expanded.push(card.cardId);
  }
  return shuffleWithRng(expanded, (seed ^ DECK_ORDER_SALT) >>> 0).items;
}

/* ================= STORAGE ================= */

interface DeckRow {
  id: string;
  user_id: string;
  name: string;
  class_id: string;
  cards_json: string;
  power: number;
  is_public: number;
  created_at: number;
  updated_at: number;
}

function isDeckCard(value: unknown): value is DeckCard {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as { cardId?: unknown; copies?: unknown };
  return (
    typeof entry.cardId === 'string' &&
    CARD_INDEX.has(entry.cardId as CardId) &&
    typeof entry.copies === 'number' &&
    Number.isInteger(entry.copies) &&
    entry.copies >= 1 &&
    entry.copies <= DECK_MAX_COPIES
  );
}

function parseStoredCards(json: string): DeckCard[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const counts = new Map<CardId, number>();
  for (const entry of parsed) {
    if (!isDeckCard(entry)) continue;
    counts.set(entry.cardId, (counts.get(entry.cardId) ?? 0) + entry.copies);
  }
  return sortedCards(counts);
}

function rowToDeck(row: DeckRow): SavedDeck | null {
  if (!isClassId(row.class_id)) return null;
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    classId: row.class_id,
    cards: parseStoredCards(row.cards_json),
    power: row.power,
    isPublic: row.is_public === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function selectDeck(db: DatabaseSync, userId: string, deckId: string): SavedDeck | null {
  const row = db
    .prepare('SELECT * FROM decks WHERE id = ? AND user_id = ?')
    .get(deckId, userId) as unknown as DeckRow | undefined;
  return row ? rowToDeck(row) : null;
}

export function getDeck(db: DatabaseSync, userId: string, deckId: string): SavedDeck | null {
  return selectDeck(db, userId, deckId);
}

function listDecksWhere(db: DatabaseSync, userId: string, publicOnly: boolean): SavedDeck[] {
  const rows = db
    .prepare(
      `SELECT * FROM decks WHERE user_id = ?${publicOnly ? ' AND is_public = 1' : ''}
       ORDER BY updated_at DESC, id ASC`,
    )
    .all(userId) as unknown as DeckRow[];
  const decks: SavedDeck[] = [];
  for (const row of rows) {
    const deck = rowToDeck(row);
    if (deck) decks.push(deck);
  }
  return decks;
}

export function listDecks(db: DatabaseSync, userId: string): SavedDeck[] {
  return listDecksWhere(db, userId, false);
}

/** Public decks only, for profile pages. */
export function listPublicDecks(db: DatabaseSync, userId: string): SavedDeck[] {
  return listDecksWhere(db, userId, true);
}

export function createDeck(db: DatabaseSync, userId: string, input: DeckWriteInput): DeckResult {
  const name = normalizeDeckName(input.name);
  const errors = validateDeckInput(input);
  if (errors.length > 0 || name === null) return { ok: false, errors };

  const count = db.prepare('SELECT COUNT(*) AS n FROM decks WHERE user_id = ?').get(userId) as { n: number };
  if (count.n >= MAX_DECKS) {
    return { ok: false, errors: [{ code: 'limit', message: `You can save at most ${MAX_DECKS} decks.` }] };
  }

  const now = Date.now();
  const cards = normalizeCards(input.cards);
  const deck: SavedDeck = {
    id: randomUUID(),
    userId,
    name,
    classId: input.classId,
    cards,
    power: deckPower(cards),
    isPublic: input.isPublic,
    createdAt: now,
    updatedAt: now,
  };
  db.prepare(
    `INSERT INTO decks (id, user_id, name, class_id, cards_json, power, is_public, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    deck.id,
    deck.userId,
    deck.name,
    deck.classId,
    JSON.stringify(deck.cards),
    deck.power,
    deck.isPublic ? 1 : 0,
    deck.createdAt,
    deck.updatedAt,
  );
  return { ok: true, deck };
}

export function updateDeck(
  db: DatabaseSync,
  userId: string,
  deckId: string,
  input: DeckWriteInput,
): DeckResult {
  const existing = selectDeck(db, userId, deckId);
  if (!existing) return { ok: false, errors: [{ code: 'notFound', message: 'Deck not found.' }] };
  const name = normalizeDeckName(input.name);
  const errors = validateDeckInput(input);
  if (errors.length > 0 || name === null) return { ok: false, errors };

  const cards = normalizeCards(input.cards);
  const deck: SavedDeck = {
    ...existing,
    name,
    classId: input.classId,
    cards,
    power: deckPower(cards),
    isPublic: input.isPublic,
    updatedAt: Date.now(),
  };
  db.prepare(
    `UPDATE decks SET name = ?, class_id = ?, cards_json = ?, power = ?, is_public = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`,
  ).run(
    deck.name,
    deck.classId,
    JSON.stringify(deck.cards),
    deck.power,
    deck.isPublic ? 1 : 0,
    deck.updatedAt,
    deck.id,
    userId,
  );
  return { ok: true, deck };
}

/** Change only a deck's visibility, leaving its cards, name and class untouched. */
export function updateDeckVisibility(
  db: DatabaseSync,
  userId: string,
  deckId: string,
  isPublic: boolean,
): DeckResult {
  const existing = selectDeck(db, userId, deckId);
  if (!existing) return { ok: false, errors: [{ code: 'notFound', message: 'Deck not found.' }] };
  const updatedAt = Date.now();
  db.prepare('UPDATE decks SET is_public = ?, updated_at = ? WHERE id = ? AND user_id = ?').run(
    isPublic ? 1 : 0,
    updatedAt,
    deckId,
    userId,
  );
  return { ok: true, deck: { ...existing, isPublic, updatedAt } };
}

/** Delete one of the owner's decks; its active-deck row cascades away. */
export function deleteDeck(db: DatabaseSync, userId: string, deckId: string): boolean {
  const result = db.prepare('DELETE FROM decks WHERE id = ? AND user_id = ?').run(deckId, userId);
  return Number(result.changes) > 0;
}

/** Remove every saved deck and the active selection for an account (GDPR delete). */
export function deleteUserDecks(db: DatabaseSync, userId: string): void {
  db.prepare('DELETE FROM user_active_deck WHERE user_id = ?').run(userId);
  db.prepare('DELETE FROM decks WHERE user_id = ?').run(userId);
}

/** Select an owned deck as active; null clears the selection. */
export function setActiveDeck(db: DatabaseSync, userId: string, deckId: string | null): boolean {
  if (deckId === null) {
    db.prepare('DELETE FROM user_active_deck WHERE user_id = ?').run(userId);
    return true;
  }
  const owned = db.prepare('SELECT 1 AS ok FROM decks WHERE id = ? AND user_id = ?').get(deckId, userId);
  if (!owned) return false;
  db.prepare(
    `INSERT INTO user_active_deck (user_id, deck_id, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET deck_id = excluded.deck_id, updated_at = excluded.updated_at`,
  ).run(userId, deckId, Date.now());
  return true;
}

export function getActiveDeckId(db: DatabaseSync, userId: string): string | null {
  const row = db.prepare('SELECT deck_id FROM user_active_deck WHERE user_id = ?').get(userId) as
    | { deck_id: string }
    | undefined;
  return row?.deck_id ?? null;
}

export function getActiveDeck(db: DatabaseSync, userId: string): SavedDeck | null {
  const deckId = getActiveDeckId(db, userId);
  return deckId === null ? null : selectDeck(db, userId, deckId);
}

export function toDeckSummary(deck: SavedDeck): DeckSummary {
  return {
    id: deck.id,
    name: deck.name,
    classId: deck.classId,
    cards: deck.cards,
    power: deck.power,
    isPublic: deck.isPublic,
    updatedAt: deck.updatedAt,
  };
}

/** GET /api/decks body. */
export function getDecksPayload(db: DatabaseSync, userId: string): DecksPayload {
  return {
    decks: listDecks(db, userId).map(toDeckSummary),
    maxDecks: MAX_DECKS,
    activeDeckId: getActiveDeckId(db, userId),
  };
}
