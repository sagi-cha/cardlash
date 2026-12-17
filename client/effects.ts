import { CARDS } from '../shared/cards';
import { asideHolderSeat, queuedAsideHolderSeat } from '../shared/view';
import type { CardId, CardInstance, GameEvent, GameSnapshot, PlayerIndex, Ward } from '../shared/types';
import type { ArenaDom } from './arenaDom';
import { buildCardEl } from './cardDom';
import {
  ASIDE_MAT_FOE,
  ASIDE_MAT_SELF,
  ASIDE_STEP,
  ASIDE_W,
  FIELD_W,
  QUEUE_W,
  TIMING,
  WARD_GAP,
  WARD_W,
  captureHandSource,
  centerOf,
  chargeCard,
  crackOpacity,
  createBackClone,
  createFlyCard,
  createGhostWard,
  dealHandIn,
  flashScreen,
  floatText,
  landCard,
  opponentSource,
  pulseFlash,
  queueSlotCenter,
  rectCenter,
  rectInStage,
  reducedMotion,
  shatterCard,
  shake,
  sleep,
  spawnBolt,
  spawnRing,
  throwCard,
  type Point,
  type Rect,
} from './fx';

export interface FxContext {
  dom: ArenaDom;
  me: PlayerIndex;
  /** Snapshot currently on screen (before the incoming update is adopted). */
  shown: GameSnapshot;
}

type Side = 'self' | 'foe';

const sideOf = (ctx: FxContext, seat: PlayerIndex): Side => (seat === ctx.me ? 'self' : 'foe');
const otherSeat = (seat: PlayerIndex): PlayerIndex => (seat === 0 ? 1 : 0);

function wardRow(dom: ArenaDom, side: Side): HTMLElement | null {
  return side === 'foe' ? dom.foeWards : dom.selfWards;
}

function wardEl(dom: ArenaDom, side: Side, uid: string): HTMLElement | null {
  return wardRow(dom, side)?.querySelector<HTMLElement>(`[data-ward="${uid}"]`) ?? null;
}

function anchor(dom: ArenaDom, side: Side, kind: 'hp' | 'hud' | 'wards'): Point {
  const stage = dom.stage;
  if (!stage) return { x: 800, y: 450 };
  if (kind === 'hp') {
    const el = side === 'foe' ? dom.foeHpTrack : dom.selfHpTrack;
    if (el) return centerOf(stage, el);
  }
  if (kind === 'hud') {
    const el = side === 'foe' ? dom.foeHud : dom.selfHud;
    if (el) return centerOf(stage, el);
  }
  if (kind === 'wards') {
    const row = wardRow(dom, side);
    const first = row?.firstElementChild;
    if (row && first) return centerOf(stage, first);
    if (row) return centerOf(stage, row);
  }
  const el = side === 'foe' ? dom.foeHud : dom.selfHud;
  return el ? centerOf(stage, el) : { x: 800, y: 450 };
}

function wardSlotCenter(dom: ArenaDom, side: Side, index: number, count: number): Point {
  const stage = dom.stage;
  const row = wardRow(dom, side);
  if (!stage || !row) return { x: 800, y: 450 };
  const zc = centerOf(stage, row);
  const total = count * WARD_W + (count - 1) * WARD_GAP;
  return { x: zc.x - total / 2 + index * (WARD_W + WARD_GAP) + WARD_W / 2, y: zc.y };
}

function patchWardEl(el: HTMLElement, hp: number, maxHp: number): void {
  const value = el.querySelector('.card__pill-value');
  if (value) value.textContent = String(hp);
  const cracks = el.querySelector<HTMLElement>('.card__cracks');
  if (cracks) cracks.style.opacity = String(crackOpacity(hp, maxHp));
}

interface HudValues {
  hp: number;
  maxHp: number;
  wards: number;
}

function setTextNode(el: Element, text: string): void {
  const first = el.firstChild;
  if (first && first.nodeType === Node.TEXT_NODE) first.nodeValue = text;
  else el.textContent = text;
}

/** Imperatively repaint an HP HUD track so damage/heal events read live during animation. */
function patchHud(dom: ArenaDom, side: Side, hud: HudValues): void {
  const track = side === 'foe' ? dom.foeHpTrack : dom.selfHpTrack;
  if (!track) return;
  const hp = Math.max(0, hud.hp);
  const wards = Math.max(0, hud.wards);
  const barMax = Math.max(hud.maxHp, hp + wards);
  const hpPct = Math.max(0, (hp / barMax) * 100);
  const fill = track.querySelector<HTMLElement>('.hp-fill');
  if (fill) fill.style.width = `${hpPct}%`;
  const shieldFill = track.querySelector<HTMLElement>('.hp-shield-fill');
  if (shieldFill) {
    shieldFill.classList.toggle('is-empty', wards === 0);
    shieldFill.style.left = `${hpPct}%`;
    shieldFill.style.width = `${(wards / barMax) * 100}%`;
  }
  const current = track.querySelector('[data-hp-current]');
  if (current) setTextNode(current, String(hp));
  const shieldText = track.querySelector('.hp-shield-text');
  if (shieldText) {
    shieldText.classList.toggle('is-empty', wards === 0);
    setTextNode(shieldText, wards > 0 ? `+${wards}` : '+');
  }
}

function setHudResolving(dom: ArenaDom, resolving: boolean): void {
  for (const track of [dom.selfHpTrack, dom.foeHpTrack]) {
    if (track) track.classList.toggle('is-resolving', resolving);
  }
}

function handCardEl(dom: ArenaDom, uid: string): HTMLElement | null {
  return dom.playerHand?.querySelector<HTMLElement>(`[data-uid="${uid}"]`) ?? null;
}

function queueCardEl(dom: ArenaDom, uid: string): HTMLElement | null {
  return dom.queueRow?.querySelector<HTMLElement>(`[data-uid="${uid}"]`) ?? null;
}

function pendingWardEl(dom: ArenaDom, uid: string): HTMLElement | null {
  return dom.selfWards?.querySelector<HTMLElement>(`[data-uid="${uid}"]`) ?? null;
}

/** Fly-layer cards representing resolved wards/asides while an event batch animates. */
let tempBoardCards: HTMLElement[] = [];

function trackTempBoardCard(el: HTMLElement): void {
  tempBoardCards.push(el);
}

function clearTempBoardCards(): void {
  for (const el of tempBoardCards) el.remove();
  tempBoardCards = [];
}

const ASIDE_CARD_H = Math.round(ASIDE_W * 1.4);
const ASIDE_GAP = 8;

/** Temporary board aside matching the real side-column card's mat-plane transform. */
function createTempAsideCard(
  fly: HTMLElement,
  stage: HTMLElement,
  row: HTMLElement | null,
  side: Side,
  idx: number,
  cardId: CardId,
  amount: number | null,
): HTMLDivElement {
  const r = row ? rectInStage(stage, row) : null;
  const holder = document.createElement('div');
  holder.className = 'aside-wrap';
  holder.style.position = 'absolute';
  holder.style.left = `${r ? r.x : side === 'foe' ? 264 : 1304}px`;
  holder.style.top = `${r ? r.y : side === 'foe' ? 42 : 392}px`;
  holder.style.width = `${ASIDE_W}px`;
  holder.style.height = `${ASIDE_CARD_H}px`;
  holder.style.transformOrigin = '0 0';
  holder.style.transform = `${side === 'foe' ? ASIDE_MAT_FOE : ASIDE_MAT_SELF} translateY(${side === 'foe' ? idx * ASIDE_STEP : -idx * ASIDE_STEP}px)`;
  holder.style.pointerEvents = 'none';
  const card = buildCardEl(cardId, { pillValue: amount ?? undefined, className: 'aside-card' });
  card.style.setProperty('--card-w', `${ASIDE_W}px`);
  holder.appendChild(card);
  fly.appendChild(holder);
  return holder;
}

/** Approximate slot center for the idx-th aside in a side column (foe top-anchored, self bottom-anchored). */
function asideSlotPoint(dom: ArenaDom, side: Side, idx: number): Point {
  const stage = dom.stage;
  const row = side === 'foe' ? dom.foeAsides : dom.selfAsides;
  if (!stage || !row) return { x: 1470, y: side === 'foe' ? 200 : 620 };
  const r = rectInStage(stage, row);
  const x = r.x + r.w / 2;
  const y =
    side === 'foe'
      ? r.y + ASIDE_CARD_H / 2 + idx * (ASIDE_CARD_H + ASIDE_GAP)
      : r.y + r.h - ASIDE_CARD_H / 2 - idx * (ASIDE_CARD_H + ASIDE_GAP);
  return { x: Math.max(r.x + ASIDE_W / 2, Math.min(x, r.x + Math.max(ASIDE_W / 2, r.w - ASIDE_W / 2))), y };
}

/** Cards currently lying in a side column: resolved asides there plus queued asides targeting that side. */
function sideItemCount(shown: GameSnapshot, rowSeat: PlayerIndex): number {
  // Only the viewer's own queued asides are visible; the foe's are backs.
  const viewer = shown.you;
  const queued = shown.players[viewer].queued;
  const queuedHere = queued.filter(
    (c, i) =>
      CARDS[c.cardId].type === 'aside' &&
      queuedAsideHolderSeat(queued, i, viewer, shown.players[viewer].lastAside) === rowSeat,
  ).length;
  return shown.players[rowSeat].asides.length + queuedHere;
}

function asideSeatFor(card: CardInstance, player: PlayerIndex, shown?: GameSnapshot): PlayerIndex {
  if (card.cardId === 'echo' && shown) {
    const queued = shown.players[player].queued;
    const idx = queued.findIndex(c => c.uid === card.uid);
    if (idx >= 0) return queuedAsideHolderSeat(queued, idx, player, shown.players[player].lastAside);
    const last = shown.players[player].lastAside;
    if (last) return last.onTarget ? (player === 0 ? 1 : 0) : player;
  }
  return asideHolderSeat(card.cardId, player);
}

/** Human label for an aside tick float. */
function asideTickLabel(kind: string): string {
  switch (kind) {
    case 'curseSelf': return 'CURSED!';
    case 'curseTarget': return 'CURSED!';
    case 'thornsSelf': return 'THORNS';
    case 'strengthSelf': return 'STRENGTH';
    case 'healSelf': return 'HEALED';
    default: return 'POISONED';
  }
}

function asideEl(dom: ArenaDom, side: Side, uid: string): HTMLElement | null {
  const row = side === 'foe' ? dom.foeAsides : dom.selfAsides;
  return row?.querySelector<HTMLElement>(`[data-uid="${uid}"]`) ?? null;
}

function queueRowCenter(dom: ArenaDom): Point {
  const stage = dom.stage;
  if (!stage) return { x: 800, y: 450 };
  if (dom.queueRow) return centerOf(stage, dom.queueRow);
  if (dom.field) return centerOf(stage, dom.field);
  return { x: 800, y: 450 };
}

function rowCenter(dom: ArenaDom, side: Side): Point {
  const stage = dom.stage;
  const row = side === 'self' ? dom.selfRow : dom.foeRow;
  if (!stage || !row) return queueRowCenter(dom);
  return centerOf(stage, row);
}

function rowSlotCenter(dom: ArenaDom, side: Side, index: number, count: number): Point {
  const center = rowCenter(dom, side);
  const spread = 80;
  return { x: center.x + (index - (count - 1) / 2) * spread, y: center.y };
}

/**
 * Replay one server update's events against the snapshot currently on screen.
 * Only imperative DOM patches happen here (fly cards, floats, ward pill/cracks);
 * the authoritative snapshot is adopted by the caller afterwards.
 */
export async function playEvents(ctx: FxContext, events: readonly GameEvent[]): Promise<void> {
  const { dom, me, shown } = ctx;
  if (!dom.stage || !dom.fx || !dom.fly || !dom.flash) return;
  const stage = dom.stage;
  const resolvedCount = new Map<PlayerIndex, number>();
  const wardSum = (seat: PlayerIndex) => shown.players[seat].wards.reduce((sum, ward) => sum + ward.hp, 0);
  const hud: [HudValues, HudValues] = [
    { hp: shown.players[0].hp, maxHp: shown.players[0].maxHp, wards: wardSum(0) },
    { hp: shown.players[1].hp, maxHp: shown.players[1].maxHp, wards: wardSum(1) },
  ];
  const patchSeat = (seat: PlayerIndex) => patchHud(dom, sideOf(ctx, seat), hud[seat]);
  setHudResolving(dom, true);

  // Temporary copies of wards/asides that resolve during this batch, so the board
  // shows them immediately instead of waiting for snapshot adoption. Cleared by
  // playAdopted once the authoritative snapshot renders.
  interface TempWard {
    el: HTMLDivElement;
    hp: number;
    maxHp: number;
  }
  const displayedWards: [number, number] = [shown.players[0].wards.length, shown.players[1].wards.length];
  const tempWards = new Map<string, TempWard>();
  const tempAsides = new Map<string, HTMLDivElement>();
  const pendingSkillClones: [Array<{ el: HTMLDivElement; cardId: CardId }>, Array<{ el: HTMLDivElement; cardId: CardId }>] = [[], []];
  // `null` = the aside is already rendered on the board (own queued aside).
  const pendingAsideClones: [Array<HTMLDivElement | null>, Array<HTMLDivElement | null>] = [[], []];
  const tempAsideCounts: [number, number] = [0, 0];
  const nextAsideIndex = (holder: PlayerIndex) => sideItemCount(shown, holder) + tempAsideCounts[holder];
  const wardKey = (seat: PlayerIndex, uid: string) => `${seat}:${uid}`;
  const registerTempWard = (seat: PlayerIndex, el: HTMLDivElement, ward: Ward): void => {
    el.dataset.ward = ward.uid;
    patchWardEl(el, ward.hp, ward.maxHp);
    trackTempBoardCard(el);
    tempWards.set(wardKey(seat, ward.uid), { el, hp: ward.hp, maxHp: ward.maxHp });
    displayedWards[seat] += 1;
  };
  const takePendingSkill = (seat: PlayerIndex, cardId: CardId): HTMLDivElement | null => {
    const pending = pendingSkillClones[seat];
    const index = pending.findIndex(p => p.cardId === cardId);
    if (index < 0) return null;
    return pending.splice(index, 1)[0]!.el;
  };

  for (let eventIndex = 0; eventIndex < events.length; eventIndex++) {
    const ev = events[eventIndex]!;
    switch (ev.type) {
      case 'cardQueued': {
        const isMe = ev.player === me;
        if (CARDS[ev.card.cardId].type === 'aside' && isMe) {
          // Aside cards lay face-up on the side of the mat from the moment they are placed (owner only).
          const queued = [...shown.players[ev.player].queued, ev.card];
          const rowSeat = queuedAsideHolderSeat(queued, queued.length - 1, ev.player, shown.players[ev.player].lastAside);
          const idx = sideItemCount(shown, rowSeat);
          const target = asideSlotPoint(dom, sideOf(ctx, rowSeat), idx);
          let src;
          if (isMe) {
            const handEl = handCardEl(dom, ev.card.uid);
            src = handEl ? captureHandSource(stage, handEl) : { cx: 800, cy: 800, w: 140, rot: 0 };
            if (handEl) handEl.style.display = 'none';
          } else {
            src = dom.oppCards ? opponentSource(stage, dom.oppCards) : { cx: 1300, cy: 80, w: 46, rot: -14 };
          }
          const clone = createFlyCard(dom.fly, ev.card.cardId, ASIDE_W, target);
          await throwCard(clone, ASIDE_W, src, target, { arc: 55, fromFoe: !isMe, duration: 280 });
          await landCard(dom.fx, clone, target);
          clone.remove();
          await sleep(40);
          break;
        }
        const side = sideOf(ctx, ev.player);
        const cardType = CARDS[ev.card.cardId].type;
        const isMySkill = isMe && cardType === 'skill';
        const before =
          !ev.hidden && ev.player === me
            ? cardType === 'skill'
              ? shown.players[ev.player].wards.length + shown.players[ev.player].queued.filter(c => CARDS[c.cardId].type === 'skill').length
              : shown.players[ev.player].queued.filter(c => {
                  const t = CARDS[c.cardId].type;
                  return t !== 'aside' && t !== 'skill';
                }).length
            : shown.players[ev.player].queuedCount;
        const target = isMySkill
          ? wardSlotCenter(dom, side, before, before + 1)
          : shown.planning
            ? rowSlotCenter(dom, side, before, before + 1)
            : queueSlotCenter(queueRowCenter(dom), before, before + 1);
        if (ev.hidden) {
          const src = dom.oppCards ? opponentSource(stage, dom.oppCards) : { cx: 1300, cy: 80, w: 46, rot: -14 };
          const clone = createBackClone(dom.fly, QUEUE_W, target);
          await throwCard(clone, QUEUE_W, src, target, { arc: 60, fromFoe: true, duration: 260 });
          await landCard(dom.fx, clone, target);
          clone.remove();
        } else if (isMe) {
          const handEl = handCardEl(dom, ev.card.uid);
          const src = handEl
            ? captureHandSource(stage, handEl)
            : { cx: 800, cy: 800, w: 140, rot: 0 };
          if (handEl) handEl.style.display = 'none';
          const width = isMySkill ? WARD_W : QUEUE_W;
          const clone = createFlyCard(dom.fly, ev.card.cardId, width, target);
          await throwCard(clone, width, src, target, { arc: 70, duration: 280 });
          await landCard(dom.fx, clone, target);
          clone.remove();
        }
        await sleep(40);
        break;
      }

      case 'cardUnqueued': {
        const isMe = ev.player === me;
        if (CARDS[ev.card.cardId].type === 'aside' && isMe) {
          const rowSeat = asideSeatFor(ev.card, ev.player, shown);
          const side = sideOf(ctx, rowSeat);
          const srcEl = asideEl(dom, side, ev.card.uid);
          const srcC = srcEl ? centerOf(stage, srcEl) : asideSlotPoint(dom, side, 0);
          const src = { cx: srcC.x, cy: srcC.y, w: ASIDE_W, rot: 0 };
          if (srcEl) srcEl.style.display = 'none';
          const target = isMe
            ? dom.playerHand
              ? centerOf(stage, dom.playerHand)
              : { x: 800, y: 810 }
            : dom.oppCards
              ? centerOf(stage, dom.oppCards)
              : { x: 1300, y: 80 };
          const clone = createFlyCard(dom.fly, ev.card.cardId, ASIDE_W, target);
          await throwCard(clone, ASIDE_W, src, target, { arc: 40, fromFoe: !isMe, duration: 240 });
          clone.remove();
          await sleep(40);
          break;
        }
        if (ev.hidden) {
          const srcC = shown.planning ? rowCenter(dom, sideOf(ctx, ev.player)) : queueRowCenter(dom);
          const src = { cx: srcC.x, cy: srcC.y, w: QUEUE_W, rot: -8 };
          const target = dom.oppCards ? centerOf(stage, dom.oppCards) : { x: 1300, y: 80 };
          const clone = createBackClone(dom.fly, QUEUE_W, srcC);
          await throwCard(clone, QUEUE_W, src, target, { arc: 50, fromFoe: true, duration: 240 });
          clone.remove();
        } else if (isMe) {
          const isSkill = CARDS[ev.card.cardId].type === 'skill';
          const row = shown.planning && !isSkill ? dom.selfRow : null;
          const qEl = row
            ? row.querySelector<HTMLElement>(`[data-uid="${ev.card.uid}"]`)
            : (queueCardEl(dom, ev.card.uid) ?? (isSkill ? pendingWardEl(dom, ev.card.uid) : null));
          const center = isSkill ? anchor(dom, 'self', 'wards') : shown.planning ? rowCenter(dom, 'self') : queueRowCenter(dom);
          const width = isSkill ? WARD_W : QUEUE_W;
          const src = qEl ? captureHandSource(stage, qEl) : { cx: center.x, cy: center.y, w: width, rot: 0 };
          if (qEl) qEl.style.display = 'none';
          const target = dom.playerHand ? centerOf(stage, dom.playerHand) : { x: 800, y: 810 };
          const clone = createFlyCard(dom.fly, ev.card.cardId, width, target);
          await throwCard(clone, width, src, target, { arc: 40, duration: 240 });
          clone.remove();
        }
        await sleep(40);
        break;
      }

      case 'queueReordered':
        await sleep(90);
        break;

      case 'handMulliganed': {
        if (ev.player === me) {
          for (const card of ev.cards) {
            const el = handCardEl(dom, card.uid);
            if (el) el.style.display = 'none';
          }
        }
        await sleep(180);
        break;
      }

      case 'cardPlayed': {
        const side = sideOf(ctx, ev.player);
        const targetSeat = otherSeat(ev.player);
        const targetSide = sideOf(ctx, targetSeat);
        const isMe = ev.player === me;
        const resolveIdx = resolvedCount.get(ev.player) ?? 0;
        resolvedCount.set(ev.player, resolveIdx + 1);

        let src;
        if (ev.cardType === 'instant') {
          if (isMe) {
            const hEl = handCardEl(dom, ev.card.uid);
            if (hEl) {
              src = captureHandSource(stage, hEl);
              hEl.style.display = 'none';
            } else {
              src = { cx: 800, cy: 800, w: 140, rot: 0 };
            }
          } else {
            src = dom.oppCards ? opponentSource(stage, dom.oppCards) : { cx: 1300, cy: 80, w: 46, rot: -14 };
          }
        } else if (shown.planning) {
          if (ev.cardType === 'aside' && isMe) {
            const c = rowCenter(dom, 'self');
            src = { cx: c.x, cy: c.y, w: QUEUE_W, rot: 0 };
          } else {
            const row = ev.player === me ? dom.selfRow : dom.foeRow;
            const pendWard = ev.player === me && ev.cardType === 'skill' ? pendingWardEl(dom, ev.card.uid) : null;
            const rowCard =
              pendWard ??
              row?.querySelector<HTMLElement>(`[data-uid="${ev.card.uid}"]`) ??
              (row?.children[resolveIdx] as HTMLElement | undefined);
            if (rowCard) {
              src = captureHandSource(stage, rowCard);
              rowCard.style.display = 'none';
            } else {
              const c = rowSlotCenter(dom, side, resolveIdx, Math.max(1, shown.players[ev.player].queuedCount));
              src = { cx: c.x, cy: c.y, w: QUEUE_W, rot: 0 };
            }
          }
        } else if (isMe) {
          const qEl = queueCardEl(dom, ev.card.uid) ?? pendingWardEl(dom, ev.card.uid) ?? handCardEl(dom, ev.card.uid);
          if (qEl) {
            src = captureHandSource(stage, qEl);
            qEl.style.display = 'none';
          } else {
            const c = queueSlotCenter(queueRowCenter(dom), resolveIdx, Math.max(1, shown.players[ev.player].queuedCount));
            src = { cx: c.x, cy: c.y, w: QUEUE_W, rot: 0 };
          }
        } else {
          const count = Math.max(1, shown.players[ev.player].queuedCount);
          const c = queueSlotCenter(queueRowCenter(dom), resolveIdx, count);
          src = { cx: c.x, cy: c.y, w: QUEUE_W, rot: -8 };
          const back = dom.queueRow?.children[resolveIdx] as HTMLElement | undefined;
          if (back) back.style.display = 'none';
        }

        if (ev.cardType === 'aside') {
          // The card has been lying on the side since placement; activation is a short
          // settle-in hop from its side slot (no shatter, no trip through the field).
          let rowSeat = asideSeatFor(ev.card, ev.player, shown);
          if (ev.card.cardId === 'echo' && !isMe) {
            // Opponent's queued identities are hidden; the asidePlaced event that follows
            // carries the actual holder seat for an echoed aside.
            const placed = events.slice(eventIndex + 1).find(
              e => e.type === 'asidePlaced' && e.source === ev.player && e.aside.cardId === 'echo',
            );
            if (placed?.type === 'asidePlaced') rowSeat = placed.player;
          }
          const side = sideOf(ctx, rowSeat);
          const idx = nextAsideIndex(rowSeat);
          const target = asideSlotPoint(dom, side, idx);
          const sideEl = asideEl(dom, side, ev.card.uid);
          if (sideEl) {
            // Already visible on the board (own queued aside): celebrate in place. React
            // reuses this node for the resolved aside, so leave its styles untouched.
            pulseFlash(sideEl, 0.9, 260);
            spawnRing(dom.fx, rectCenter(rectInStage(stage, sideEl)), { color: '#7fe0a0', from: 0.4, to: 1.25, size: 110, duration: 320, border: 2 });
            pendingAsideClones[rowSeat].push(null);
            await sleep(120);
          } else {
            // Hidden opponent aside: fly it in, then keep a mat-aligned copy on the board.
            const clone = createFlyCard(dom.fly, ev.card.cardId, ASIDE_W, target);
            await throwCard(clone, ASIDE_W, src, target, { arc: 18, fromFoe: !isMe && rowSeat !== ev.player, duration: 240 });
            await landCard(dom.fx, clone, target);
            spawnRing(dom.fx, target, { color: '#7fe0a0', from: 0.4, to: 1.25, size: 110, duration: 320, border: 2 });
            clone.remove();
            const row = side === 'foe' ? dom.foeAsides : dom.selfAsides;
            const temp = createTempAsideCard(dom.fly, stage, row, side, idx, ev.card.cardId, null);
            trackTempBoardCard(temp);
            pendingAsideClones[rowSeat].push(temp);
            await sleep(120);
          }
        } else if (ev.cardType === 'skill') {
          const idx = displayedWards[ev.player];
          const target = wardSlotCenter(dom, side, idx, idx + 1);
          const clone = createFlyCard(dom.fly, ev.card.cardId, WARD_W, target);
          await throwCard(clone, WARD_W, src, target, { arc: 70, fromFoe: !isMe });
          await landCard(dom.fx, clone, target);
          spawnRing(dom.fx, target, { color: '#8fc6ff', from: 0.55, to: 1.35, size: 160, duration: 380, border: 3 });
          clone.animate(
            [
              { filter: 'brightness(1.9) drop-shadow(0 0 20px rgba(120,190,255,.9))' },
              { filter: 'brightness(1.15) drop-shadow(0 0 10px rgba(120,190,255,.5))', offset: 0.5 },
              { filter: 'brightness(1) drop-shadow(0 0 0 rgba(120,190,255,0))' },
            ],
            { duration: 420, easing: 'ease-out' },
          );
          trackTempBoardCard(clone);
          pendingSkillClones[ev.player].push({ el: clone, cardId: ev.card.cardId });
          await sleep(170);
        } else {
          const fieldC = dom.field ? centerOf(stage, dom.field) : { x: 800, y: 450 };
          const revealC = shown.planning
            ? { x: fieldC.x, y: fieldC.y + (isMe ? 90 : -110) }
            : fieldC;
          const clone = createFlyCard(dom.fly, ev.card.cardId, FIELD_W, revealC);
          await throwCard(clone, FIELD_W, src, revealC, { arc: 95, fromFoe: !isMe });
          await landCard(dom.fx, clone, revealC);
          await sleep(170);
          await chargeCard(clone);
          const isAttack = ev.cardType === 'attack';
          shatterCard(dom.fx, clone, revealC, ev.cardType, {
            count: isAttack ? 18 : 12,
            power: isAttack ? 1.1 : 0.8,
          });
          if (isAttack) {
            const boltColor = isMe ? '#ffb14a' : '#c084fc';
            const impact = anchor(dom, targetSide, shown.players[targetSeat].wards.length > 0 ? 'wards' : targetSide === 'self' ? 'hud' : 'hp');
            spawnBolt(dom.fx, revealC, impact, boltColor);
            await sleep(TIMING.boltMs);
            spawnRing(dom.fx, impact, { color: boltColor, from: 0.3, to: 1.15, size: 120, duration: 300 });
          }
        }
        break;
      }

      case 'poisonTicked': {
        const side = sideOf(ctx, ev.player);
        hud[ev.player].hp = ev.hpAfter;
        patchSeat(ev.player);
        const hudEl = side === 'foe' ? dom.foeHud : dom.selfHud;
        shake(hudEl, 8, 300);
        floatText(dom.fx, `-${ev.amount}`, anchor(dom, side, 'hp'), 'float--poison', 950);
        await sleep(150);
        break;
      }

      case 'regrowthTicked': {
        hud[ev.player].hp = ev.hpAfter;
        patchSeat(ev.player);
        if (ev.amount > 0) {
          const side = sideOf(ctx, ev.player);
          floatText(dom.fx, `+${ev.amount}`, anchor(dom, side, 'hp'), 'float--heal', 900);
        }
        await sleep(90);
        break;
      }

      case 'asidePlaced': {
        const side = sideOf(ctx, ev.player);
        const pending = pendingAsideClones[ev.player].shift();
        let el: HTMLDivElement | null = null;
        if (pending === undefined) {
          // Attack-created copies (Venomstrike, Doomstrike) have no prior aside card on the
          // board; spawn a temporary card at the holder's next side slot immediately.
          const idx = nextAsideIndex(ev.player);
          const row = side === 'foe' ? dom.foeAsides : dom.selfAsides;
          el = createTempAsideCard(dom.fly, stage, row, side, idx, ev.aside.cardId, ev.aside.amount);
          el.animate(
            [
              { opacity: 0, filter: 'brightness(1.6)' },
              { opacity: 1, filter: 'brightness(1.15)', offset: 0.55 },
              { opacity: 1, filter: 'brightness(1)' },
            ],
            { duration: 260, easing: 'ease-out' },
          );
          trackTempBoardCard(el);
        } else if (pending) {
          el = pending;
        }
        if (el) {
          const pillValue = el.querySelector('.card__pill-value');
          if (pillValue) pillValue.textContent = String(ev.aside.amount);
          tempAsides.set(`${ev.player}:${ev.aside.uid}`, el);
          tempAsideCounts[ev.player] += 1;
        }
        const target = el
          ? centerOf(stage, el)
          : (() => {
              const sideEl = asideEl(dom, side, ev.aside.uid);
              return sideEl ? centerOf(stage, sideEl) : asideSlotPoint(dom, side, nextAsideIndex(ev.player) - 1);
            })();
        spawnRing(dom.fx, target, { color: '#7fe0a0', from: 0.4, to: 1.2, size: 110, duration: 320, border: 2 });
        floatText(
          dom.fx,
          asideTickLabel(ev.aside.kind),
          anchor(dom, side, 'hp'),
          ev.aside.kind === 'healSelf' ? 'float--heal' : ev.aside.kind === 'strengthSelf' ? 'float--buff' : 'float--poison',
          850,
          6,
        );
        await sleep(70);
        break;
      }

      case 'asideExpired': {
        const side = sideOf(ctx, ev.player);
        const tempKey = `${ev.player}:${ev.aside.uid}`;
        const temp = tempAsides.get(tempKey);
        const row = side === 'foe' ? dom.foeAsides : dom.selfAsides;
        const el = temp ?? row?.querySelector<HTMLElement>(`[data-uid="${ev.aside.uid}"]`);
        if (el) {
          el.animate(
            [
              { opacity: 1, filter: 'brightness(1) blur(0)' },
              { opacity: 0, filter: 'brightness(1.4) blur(3px)' },
            ],
            { duration: 300, easing: 'ease-in', fill: 'forwards' },
          );
        }
        if (temp) {
          tempAsides.delete(tempKey);
          tempAsideCounts[ev.player] = Math.max(0, tempAsideCounts[ev.player] - 1);
        }
        await sleep(180);
        break;
      }

      case 'healed': {
        const side = sideOf(ctx, ev.player);
        hud[ev.player].hp = ev.hpAfter;
        patchSeat(ev.player);
        if (ev.amount > 0) floatText(dom.fx, `+${ev.amount}`, anchor(dom, side, 'hp'), 'float--heal', 850);
        await sleep(90);
        break;
      }

      case 'weakApplied': {
        const side = sideOf(ctx, ev.target);
        floatText(dom.fx, `${ev.amount} WEAK`, anchor(dom, side, 'hp'), 'float--debuff', 950, 10);
        spawnRing(dom.fx, anchor(dom, side, 'hp'), { color: '#b48ef0', from: 0.35, to: 1.0, size: 150, duration: 340, border: 2 });
        await sleep(110);
        break;
      }

      case 'weakTicked':
        await sleep(60);
        break;

      case 'selfDamaged': {
        const side = sideOf(ctx, ev.player);
        hud[ev.player].hp = ev.hpAfter;
        patchSeat(ev.player);
        const hudEl = side === 'foe' ? dom.foeHud : dom.selfHud;
        shake(hudEl, 8, 300);
        floatText(dom.fx, `-${ev.amount}`, anchor(dom, side, 'hp'), ev.player === me ? 'float--dmg' : 'float--buff', 900);
        await sleep(120);
        break;
      }

      case 'energyGained': {
        const side = sideOf(ctx, ev.player);
        floatText(dom.fx, `+${ev.amount} ENERGY`, anchor(dom, side, 'hud'), 'float--buff', 900);
        await sleep(90);
        break;
      }

      case 'wardShattered': {
        const side = sideOf(ctx, ev.target);
        hud[ev.target].wards = Math.max(0, hud[ev.target].wards - ev.ward.hp);
        patchSeat(ev.target);
        const key = wardKey(ev.target, ev.ward.uid);
        const temp = tempWards.get(key);
        if (temp) {
          shatterCard(dom.fx, temp.el, centerOf(stage, temp.el), 'skill', { count: 14, power: 0.9 });
          tempWards.delete(key);
          displayedWards[ev.target] = Math.max(0, displayedWards[ev.target] - 1);
        } else {
          const el = wardEl(dom, side, ev.ward.uid);
          if (el) {
            const rect = rectInStage(stage, el);
            const ghost = createGhostWard(dom.fly, ev.ward.cardId, ev.ward.hp, ev.ward.maxHp, rect, 1);
            el.style.display = 'none';
            shatterCard(dom.fx, ghost, rectCenter(rect), 'skill', { count: 14, power: 0.9 });
          }
        }
        floatText(dom.fx, 'SHATTERED', anchor(dom, side, 'wards'), 'float--block', 850);
        spawnRing(dom.fx, anchor(dom, side, 'wards'), { color: '#ffd9d2', from: 0.4, to: 1.3, size: 170, duration: 380, border: 3 });
        await sleep(150);
        break;
      }

      case 'wardStolen': {
        const side = sideOf(ctx, ev.to);
        const fromSide = sideOf(ctx, ev.from);
        hud[ev.from].wards = Math.max(0, hud[ev.from].wards - ev.ward.hp);
        hud[ev.to].wards += ev.ward.hp;
        patchSeat(ev.from);
        patchSeat(ev.to);
        // The pilfer card itself is replaced by the stolen ward on the thief's ward line.
        takePendingSkill(ev.to, 'pilfer')?.remove();
        const fromKey = wardKey(ev.from, ev.ward.uid);
        const tempFrom = tempWards.get(fromKey);
        if (tempFrom) {
          tempFrom.el.remove();
          tempWards.delete(fromKey);
          displayedWards[ev.from] = Math.max(0, displayedWards[ev.from] - 1);
        } else {
          const fromEl = wardEl(dom, fromSide, ev.ward.uid);
          if (fromEl) fromEl.style.display = 'none';
        }
        const idx = displayedWards[ev.to];
        const target = wardSlotCenter(dom, side, idx, idx + 1);
        const stolen = createFlyCard(dom.fly, ev.ward.cardId, WARD_W, target, { pillValue: ev.ward.hp });
        registerTempWard(ev.to, stolen, ev.ward);
        floatText(dom.fx, 'PILFERED', anchor(dom, side, 'wards'), 'float--block', 850);
        spawnRing(dom.fx, target, { color: '#8fc6ff', from: 0.4, to: 1.3, size: 170, duration: 380, border: 3 });
        await sleep(150);
        break;
      }

      case 'vulnRemoved': {
        const side = sideOf(ctx, ev.player);
        floatText(dom.fx, 'CURED', anchor(dom, side, 'hp'), 'float--heal', 850);
        await sleep(90);
        break;
      }

      case 'asideTicked': {
        const side = sideOf(ctx, ev.player);
        hud[ev.player].hp = ev.hpAfter;
        patchSeat(ev.player);
        const cls = ev.kind === 'healSelf' ? 'float--heal' : ev.kind === 'strengthSelf' || ev.kind === 'thornsSelf' ? 'float--buff' : 'float--poison';
        const txt = ev.kind === 'healSelf' || ev.kind === 'strengthSelf' ? `+${ev.amount}` : `-${ev.amount}`;
        floatText(dom.fx, txt, anchor(dom, side, 'hp'), cls, 900);
        if (ev.lethal) shake(side === 'foe' ? dom.foeHud : dom.selfHud, 10, 360);
        await sleep(120);
        break;
      }

      case 'wardPlaced': {
        hud[ev.player].wards += ev.ward.hp;
        patchSeat(ev.player);
        const pending = takePendingSkill(ev.player, ev.ward.cardId);
        if (pending) {
          registerTempWard(ev.player, pending, ev.ward);
        } else {
          const idx = displayedWards[ev.player];
          const target = wardSlotCenter(dom, sideOf(ctx, ev.player), idx, idx + 1);
          const el = createFlyCard(dom.fly, ev.ward.cardId, WARD_W, target, { pillValue: ev.ward.hp });
          registerTempWard(ev.player, el, ev.ward);
          spawnRing(dom.fx, target, { color: '#8fc6ff', from: 0.55, to: 1.35, size: 160, duration: 380, border: 3 });
        }
        await sleep(40);
        break;
      }

      case 'wardHit': {
        const side = sideOf(ctx, ev.target);
        hud[ev.target].wards = Math.max(0, hud[ev.target].wards - Math.max(0, ev.hpBefore - ev.hpAfter));
        patchSeat(ev.target);
        const key = wardKey(ev.target, ev.wardUid);
        const temp = tempWards.get(key);
        const el = temp?.el ?? wardEl(dom, side, ev.wardUid);
        const rect: Rect | null = el ? rectInStage(stage, el) : null;
        const center = rect ? rectCenter(rect) : anchor(dom, side, 'wards');
        if (ev.destroyed) {
          if (temp) {
            shatterCard(dom.fx, temp.el, center, 'skill', { count: 14, power: 0.9 });
            tempWards.delete(key);
            displayedWards[ev.target] = Math.max(0, displayedWards[ev.target] - 1);
          } else if (rect && el) {
            const ghost = createGhostWard(dom.fly, ev.cardId, ev.hpBefore, ev.hpBefore, rect, 1);
            el.style.display = 'none';
            shatterCard(dom.fx, ghost, center, 'skill', { count: 14, power: 0.9 });
          }
        } else if (el) {
          const maxHp = temp ? temp.maxHp : ev.hpBefore > ev.hpAfter ? Math.max(ev.hpBefore, 5) : 5;
          patchWardEl(el, ev.hpAfter, maxHp);
          if (temp) temp.hp = ev.hpAfter;
          pulseFlash(el, 0.95, 220);
          shake(el, 9, 340);
        }
        floatText(dom.fx, `-${ev.absorbed}`, center, 'float--block', 650);
        break;
      }

      case 'hpLost': {
        const side = sideOf(ctx, ev.target);
        hud[ev.target].hp = ev.hpAfter;
        patchSeat(ev.target);
        const pos = anchor(dom, side, 'hp');
        if (ev.absorbed > 0) await sleep(TIMING.wardAbsorbMs);
        if (ev.amount > 0) {
          const hudEl = side === 'foe' ? dom.foeHud : dom.selfHud;
          shake(hudEl, 10, 360);
          flashScreen(
            dom.flash,
            ev.target === me
              ? 'radial-gradient(circle at 50% 82%, rgba(255,60,50,.8), rgba(255,60,50,0) 62%)'
              : 'radial-gradient(circle at 22% 16%, rgba(255,210,130,.6), rgba(255,210,130,0) 56%)',
            ev.target === me ? 0.42 : 0.3,
          );
          floatText(dom.fx, `-${ev.amount}`, pos, 'float--dmg', 980);
          await sleep(TIMING.hpHitMs);
        } else {
          if (ev.absorbed > 0) floatText(dom.fx, 'BLOCKED', pos, 'float--absorb', 840);
          await sleep(TIMING.blockedMs);
        }
        break;
      }

      case 'vulnApplied': {
        const side = sideOf(ctx, ev.target);
        const vp = anchor(dom, side, 'hp');
        if (ev.absorbed > 0) vp.x += 150;
        floatText(dom.fx, `${ev.amount} VULNERABLE`, vp, 'float--debuff', 980, 10);
        spawnRing(dom.fx, anchor(dom, side, 'hp'), { color: '#ff7a66', from: 0.35, to: 1.0, size: 150, duration: 340, border: 2 });
        await sleep(110);
        break;
      }

      case 'strengthGained': {
        const side = sideOf(ctx, ev.player);
        floatText(dom.fx, `+${ev.amount} STRENGTH`, anchor(dom, side, 'hp'), 'float--buff', 950);
        spawnRing(dom.fx, anchor(dom, side, 'hud'), { color: '#ffe08a', from: 0.5, to: 1.3, size: 200, duration: 420 });
        await sleep(140);
        break;
      }

      case 'handDiscarded': {
        const wrap = ev.player === me ? dom.playerHand : dom.oppCards;
        if (wrap && ev.count > 0) {
          const cards = [...wrap.children].filter(el => (el as HTMLElement).style.display !== 'none');
          cards.forEach((el, i) => {
            el.animate(
              [
                { opacity: 1 },
                { opacity: 0, translate: '0 70px' },
              ],
              { duration: 240, delay: i * 28, easing: 'ease-in', fill: 'forwards' },
            );
          });
          await sleep(240 + (cards.length - 1) * 28 + 20);
        } else {
          await sleep(120);
        }
        break;
      }

      case 'vulnTicked':
      case 'turnStart':
      case 'shuffle':
        await sleep(60);
        break;

      case 'draw':
        break;

      case 'matchOver':
        await sleep(240);
        break;
    }
  }
}

/** Animations that run after the authoritative snapshot has been adopted. */
export async function playAdopted(ctx: FxContext, events: readonly GameEvent[], initial: boolean): Promise<void> {
  const { dom, me } = ctx;
  // The authoritative snapshot now owns the board; drop temporary copies from the last batch.
  clearTempBoardCards();
  setHudResolving(dom, false);
  if (!dom.stage || !dom.playerHand) return;
  // A redrawn card can reuse a uid hidden during a mulligan animation; make
  // sure every hand node is visible again before dealing in.
  for (const el of [...dom.playerHand.children]) (el as HTMLElement).style.display = '';
  const drewMine = events.some(ev => ev.type === 'draw' && ev.player === me && ev.count > 0);
  if ((drewMine || initial) && !reducedMotion()) {
    await dealHandIn(dom.playerHand);
  }
}
