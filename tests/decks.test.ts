import { describe, expect, it } from 'vitest';

import { DECK_POWER_CAP, MAX_DECKS } from '../shared/competitive';
import {
  createDeck,
  decodeDeckCode,
  deleteDeck,
  deleteUserDecks,
  encodeDeckCode,
  expandDeckForMatch,
  getActiveDeck,
  getDeck,
  getDecksPayload,
  listDecks,
  listPublicDecks,
  normalizeDeckName,
  parseDeckVisibility,
  parseDeckWrite,
  setActiveDeck,
  updateDeck,
  updateDeckVisibility,
  validateDeck,
  type DeckWriteInput,
} from '../server/decks';
import { openDatabase } from '../server/db';
import type { DeckCard } from '../shared/competitive';
import { CARD_ID_LIST } from '../shared/cardIds';
import { CARDS } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import { STANDARD_POOL } from '../shared/pools';
import type { CardId, ClassId } from '../shared/types';

function testDb() {
  return openDatabase(':memory:').db;
}

function cheapest(cards: readonly CardId[], count: number): CardId[] {
  return [...cards].sort((a, b) => CARDS[a].cost - CARDS[b].cost || a.localeCompare(b)).slice(0, count);
}

/** A legal 40-card deck: the 36 cheapest pool cards plus 4 copies of class cards. */
function validCards(classId: ClassId = 'warden'): DeckCard[] {
  const global = cheapest(STANDARD_POOL, 36).map(cardId => ({ cardId, copies: 1 }));
  const [first, second] = cheapest(CLASS_CARDS[classId], 2);
  return [...global, { cardId: first, copies: 2 }, { cardId: second, copies: 2 }];
}

/** 40 legal-shaped cards whose power is far above the cap. */
function expensiveCards(classId: ClassId = 'warden'): DeckCard[] {
  const byCost = [...STANDARD_POOL].sort((a, b) => CARDS[b].cost - CARDS[a].cost);
  const global = byCost.slice(0, 36).map(cardId => ({ cardId, copies: 1 }));
  const classCards = [...CLASS_CARDS[classId]].sort((a, b) => CARDS[b].cost - CARDS[a].cost).slice(0, 2);
  return [...global, { cardId: classCards[0], copies: 2 }, { cardId: classCards[1], copies: 2 }];
}

function validInput(overrides: Partial<DeckWriteInput> = {}): DeckWriteInput {
  return { name: 'Test deck', classId: 'warden', cards: validCards(), isPublic: false, ...overrides };
}

function totalCopies(cards: readonly DeckCard[]): number {
  return cards.reduce((sum, card) => sum + card.copies, 0);
}

function countsOf(cards: readonly DeckCard[]): Map<CardId, number> {
  const counts = new Map<CardId, number>();
  for (const card of cards) counts.set(card.cardId, (counts.get(card.cardId) ?? 0) + card.copies);
  return counts;
}

function errorCodes(result: { ok: boolean; errors?: Array<{ code: string }> }): string[] {
  return result.ok || !result.errors ? [] : result.errors.map(error => error.code);
}

describe('custom deck validation', () => {
  it('accepts a legal 40-card deck with 4 class cards under the power cap', () => {
    const cards = validCards();
    expect(totalCopies(cards)).toBe(40);
    expect(validateDeck('warden', cards)).toEqual([]);
    const power = cards.reduce((sum, card) => sum + CARDS[card.cardId].cost * card.copies, 0);
    expect(power).toBeLessThanOrEqual(DECK_POWER_CAP);
  });

  it('reports a size error unless there are exactly 40 cards', () => {
    expect(validateDeck('warden', validCards().slice(1)).map(error => error.code)).toContain('size');
    const long = [...validCards(), { cardId: STANDARD_POOL[0], copies: 1 }];
    expect(validateDeck('warden', long).map(error => error.code)).toContain('size');
  });

  it('requires exactly four cards from the deck class', () => {
    const five = validCards();
    five[0] = { cardId: CLASS_CARDS.warden[2], copies: 1 };
    expect(validateDeck('warden', five).map(error => error.code)).toContain('classCount');

    const three = validCards();
    const last = three[three.length - 1];
    three[three.length - 1] = { cardId: last.cardId, copies: 1 };
    three.push({ cardId: STANDARD_POOL[5], copies: 1 });
    expect(validateDeck('warden', three).map(error => error.code)).toContain('classCount');
  });

  it('rejects more than two copies of a card, counting duplicate entries together', () => {
    const triple = validCards();
    triple[0] = { cardId: triple[0].cardId, copies: 3 };
    expect(validateDeck('warden', triple)).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'copies', cardId: triple[0].cardId })]),
    );

    const split = validCards();
    const doubled = split[split.length - 1];
    split[split.length - 1] = { cardId: doubled.cardId, copies: 1 };
    split.push({ cardId: doubled.cardId, copies: 1 });
    expect(validateDeck('warden', split)).toEqual([]);
  });

  it('rejects decks over the power cap', () => {
    expect(validateDeck('warden', expensiveCards()).map(error => error.code)).toContain('power');
  });

  it('rejects cards outside the global pool and the deck class', () => {
    const foreign = validCards();
    foreign[0] = { cardId: CLASS_CARDS.assassin[0], copies: 1 };
    expect(validateDeck('warden', foreign)).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'illegal', cardId: CLASS_CARDS.assassin[0] })]),
    );

    const unknown = validCards();
    unknown[0] = { cardId: 'notacard' as CardId, copies: 1 };
    expect(validateDeck('warden', unknown).map(error => error.code)).toContain('illegal');
  });

  it('rejects an unknown class', () => {
    expect(validateDeck('necromancer' as ClassId, validCards())).toEqual([
      expect.objectContaining({ code: 'class' }),
    ]);
  });

  it('trims, bounds and type-checks deck names', () => {
    expect(normalizeDeckName('  Aggro  ')).toBe('Aggro');
    expect(normalizeDeckName('')).toBeNull();
    expect(normalizeDeckName('   ')).toBeNull();
    expect(normalizeDeckName('x'.repeat(40))).toBe('x'.repeat(40));
    expect(normalizeDeckName('x'.repeat(41))).toBeNull();
    expect(normalizeDeckName(42)).toBeNull();
  });
});

describe('deck write bodies', () => {
  it('parses a plain deck write body', () => {
    const parsed = parseDeckWrite({ name: 'Body', classId: 'warden', cards: validCards(), isPublic: true });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.input.classId).toBe('warden');
    expect(parsed.input.isPublic).toBe(true);
    expect(totalCopies(parsed.input.cards)).toBe(40);
  });

  it('expands a deck code and enforces the selected class', () => {
    const code = encodeDeckCode('warden', validCards());
    const parsed = parseDeckWrite({ name: 'Imported', classId: 'warden', code, isPublic: false });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.input.classId).toBe('warden');
    expect(totalCopies(parsed.input.cards)).toBe(40);
    expect(errorCodes(parseDeckWrite({ name: 'Imported', classId: 'assassin', code, isPublic: false }))).toContain(
      'class',
    );
  });

  it('rejects malformed card lists and names', () => {
    expect(
      errorCodes(parseDeckWrite({ name: 'x', classId: 'warden', cards: [{ cardId: 'strike', copies: 0 }] })),
    ).toContain('cards');
    expect(errorCodes(parseDeckWrite({ name: '', classId: 'warden', cards: validCards() }))).toContain('name');
  });

  it('parses a visibility-only patch and rejects anything but a boolean', () => {
    expect(parseDeckVisibility({ isPublic: true })).toEqual({ ok: true, isPublic: true });
    expect(parseDeckVisibility({ isPublic: false })).toEqual({ ok: true, isPublic: false });
    expect(errorCodes(parseDeckVisibility({ isPublic: 'yes' }))).toContain('visibility');
    expect(errorCodes(parseDeckVisibility({}))).toContain('visibility');
    expect(errorCodes(parseDeckVisibility(null))).toContain('visibility');
  });
});

describe('saved decks', () => {
  it('creates, lists and reads a deck with its class, cards and power', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput());
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.deck.name).toBe('Test deck');
    expect(created.deck.classId).toBe('warden');
    expect(totalCopies(created.deck.cards)).toBe(40);
    expect(created.deck.power).toBeLessThanOrEqual(DECK_POWER_CAP);
    expect(listDecks(db, 'user-1')).toHaveLength(1);
    expect(getDeck(db, 'user-1', created.deck.id)).toEqual(created.deck);
    expect(getDeck(db, 'user-2', created.deck.id)).toBeNull();
  });

  it('trims the name and rejects empty or oversized names', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput({ name: '  Spiky  ' }));
    expect(created.ok && created.deck.name).toBe('Spiky');
    expect(errorCodes(createDeck(db, 'user-1', validInput({ name: '   ' })))).toContain('name');
    expect(errorCodes(createDeck(db, 'user-1', validInput({ name: 'x'.repeat(41) })))).toContain('name');
  });

  it('caps each account at 10 saved decks', () => {
    const db = testDb();
    for (let i = 0; i < MAX_DECKS; i++) {
      expect(createDeck(db, 'user-1', validInput({ name: `Deck ${i}` })).ok).toBe(true);
    }
    expect(errorCodes(createDeck(db, 'user-1', validInput({ name: 'Deck 11' })))).toContain('limit');
    expect(createDeck(db, 'user-2', validInput()).ok).toBe(true);
  });

  it('updates a deck in place and keeps ownership', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput());
    if (!created.ok) throw new Error('setup failed');
    const updated = updateDeck(db, 'user-1', created.deck.id, validInput({ name: 'Renamed', isPublic: true }));
    expect(updated.ok).toBe(true);
    if (!updated.ok) return;
    expect(updated.deck.id).toBe(created.deck.id);
    expect(updated.deck.name).toBe('Renamed');
    expect(updated.deck.isPublic).toBe(true);
    expect(errorCodes(updateDeck(db, 'user-2', created.deck.id, validInput()))).toContain('notFound');
  });

  it('toggles only the visibility of an owned deck', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput({ name: 'Toggle', isPublic: false }));
    if (!created.ok) throw new Error('setup failed');
    const shown = updateDeckVisibility(db, 'user-1', created.deck.id, true);
    expect(shown.ok).toBe(true);
    if (!shown.ok) return;
    expect(shown.deck).toMatchObject({ id: created.deck.id, name: 'Toggle', isPublic: true });
    expect(shown.deck.cards).toEqual(created.deck.cards);
    expect(getDeck(db, 'user-1', created.deck.id)?.isPublic).toBe(true);
    expect(listPublicDecks(db, 'user-1').map(deck => deck.id)).toEqual([created.deck.id]);
    expect(errorCodes(updateDeckVisibility(db, 'user-2', created.deck.id, false))).toContain('notFound');
  });

  it('rejects an invalid update without touching the saved deck', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput());
    if (!created.ok) throw new Error('setup failed');
    const bad = updateDeck(db, 'user-1', created.deck.id, validInput({ cards: validCards().slice(0, 10) }));
    expect(bad.ok).toBe(false);
    expect(getDeck(db, 'user-1', created.deck.id)?.name).toBe('Test deck');
  });

  it('deletes a deck and clears it as the active deck', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput());
    if (!created.ok) throw new Error('setup failed');
    expect(setActiveDeck(db, 'user-1', created.deck.id)).toBe(true);
    expect(getActiveDeck(db, 'user-1')?.id).toBe(created.deck.id);
    expect(deleteDeck(db, 'user-1', created.deck.id)).toBe(true);
    expect(getDeck(db, 'user-1', created.deck.id)).toBeNull();
    expect(getActiveDeck(db, 'user-1')).toBeNull();
    expect(deleteDeck(db, 'user-1', created.deck.id)).toBe(false);
  });

  it('removes every deck and the active selection on account deletion', () => {
    const db = testDb();
    const first = createDeck(db, 'user-1', validInput());
    expect(createDeck(db, 'user-1', validInput({ name: 'Second' })).ok).toBe(true);
    if (!first.ok) throw new Error('setup failed');
    expect(setActiveDeck(db, 'user-1', first.deck.id)).toBe(true);
    deleteUserDecks(db, 'user-1');
    expect(listDecks(db, 'user-1')).toEqual([]);
    expect(getActiveDeck(db, 'user-1')).toBeNull();
  });

  it('only lets an owner select their own deck as active', () => {
    const db = testDb();
    const created = createDeck(db, 'user-1', validInput());
    if (!created.ok) throw new Error('setup failed');
    expect(setActiveDeck(db, 'user-2', created.deck.id)).toBe(false);
    expect(setActiveDeck(db, 'user-1', created.deck.id)).toBe(true);
    expect(setActiveDeck(db, 'user-1', null)).toBe(true);
    expect(getActiveDeck(db, 'user-1')).toBeNull();
  });

  it('lists only public decks for profiles and builds the decks payload', () => {
    const db = testDb();
    expect(createDeck(db, 'user-1', validInput({ name: 'Private', isPublic: false })).ok).toBe(true);
    expect(createDeck(db, 'user-1', validInput({ name: 'Public', isPublic: true })).ok).toBe(true);
    expect(listDecks(db, 'user-1')).toHaveLength(2);
    expect(listPublicDecks(db, 'user-1').map(deck => deck.name)).toEqual(['Public']);
    const payload = getDecksPayload(db, 'user-1');
    expect(payload.maxDecks).toBe(MAX_DECKS);
    expect(payload.decks).toHaveLength(2);
    expect(payload.activeDeckId).toBeNull();
  });
});

describe('deck codes', () => {
  it('roundtrips a deck through its code', () => {
    const cards = validCards();
    const code = encodeDeckCode('warden', cards);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    const decoded = decodeDeckCode(code);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    expect(decoded.classId).toBe('warden');
    expect(totalCopies(decoded.cards)).toBe(40);
    expect(countsOf(decoded.cards)).toEqual(countsOf(cards));
  });

  it('is canonical regardless of entry order and carries the class', () => {
    const cards = validCards();
    expect(encodeDeckCode('warden', [...cards].reverse())).toBe(encodeDeckCode('warden', cards));
    const assassin = decodeDeckCode(encodeDeckCode('assassin', validCards('assassin')));
    expect(assassin.ok && assassin.classId).toBe('assassin');
  });

  it('rejects malformed codes', () => {
    expect(decodeDeckCode('')).toMatchObject({ ok: false });
    expect(decodeDeckCode('!!!!')).toMatchObject({ ok: false });
    expect(decodeDeckCode('a')).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([2, 0]).toString('base64url'))).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([1, 99]).toString('base64url'))).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([1, 0, 0]).toString('base64url'))).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([1, 0, 0xff, 0xff, 1]).toString('base64url'))).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([1, 0, 0, 1, 0]).toString('base64url'))).toMatchObject({ ok: false });
    expect(decodeDeckCode(Buffer.from([1, 0, 0, 1, 3]).toString('base64url'))).toMatchObject({ ok: false });
    expect(
      decodeDeckCode(Buffer.from([1, 0, 0, 1, 1, 0, 1, 1]).toString('base64url')),
    ).toMatchObject({ ok: false });
  });

  it('rejects structurally valid codes that describe an illegal deck', () => {
    const decoded = decodeDeckCode(Buffer.from([1, 0]).toString('base64url'));
    expect(decoded.ok).toBe(false);
    if (decoded.ok) return;
    expect(decoded.errors.map(error => error.code)).toContain('size');
  });
});

describe('match deck order', () => {
  it('expands copies into a deterministic 40-card shuffle', () => {
    const cards = validCards();
    const order = expandDeckForMatch(cards, 42);
    expect(order).toHaveLength(40);
    const expected = cards.flatMap(card => Array.from({ length: card.copies }, () => card.cardId)).sort();
    expect([...order].sort()).toEqual(expected);
    expect(expandDeckForMatch(cards, 42)).toEqual(order);
    expect(expandDeckForMatch(cards, 43)).not.toEqual(order);
  });
});

describe('decks migration', () => {
  it('creates the deck tables and the per-user index', () => {
    const db = testDb();
    const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as Array<{ name: string }>).map(
      row => row.name,
    );
    expect(tables).toEqual(expect.arrayContaining(['decks', 'user_active_deck']));
    const indexes = (
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'decks'").all() as Array<{ name: string }>
    ).map(row => row.name);
    expect(indexes).toContain('decks_user_idx');
    expect(CARD_ID_LIST.length).toBeGreaterThan(0);
  });
});
