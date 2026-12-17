import type { CardId, CardType } from '../shared/types';
import { buildCardEl } from './cardDom';
import { TYPE_PALETTE } from './cardArt';

/** Stage coordinates and timing constants ported from the Arena prototype. */

export const STAGE_W = 1600;
export const STAGE_H = 900;
export const WARD_W = 104;
export const FIELD_W = 130;
export const WARD_GAP = 8;

export const TIMING = {
  throwMs: 330,
  landMs: 200,
  chargeMs: 240,
  shatterMs: 110,
  boltMs: 175,
  wardAbsorbMs: 170,
  hpHitMs: 130,
  blockedMs: 90,
  matchEndMs: 750,
} as const;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CardSource {
  cx: number;
  cy: number;
  w: number;
  rot: number;
}

export interface StageLayers {
  stage: HTMLElement;
  fx: HTMLElement;
  fly: HTMLElement;
  flash: HTMLElement;
}

export const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

export function reducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a);

/** Opacity of the crack overlay for a damaged card, 0 when undamaged. */
export function crackOpacity(hp: number, maxHp: number): number {
  if (hp >= maxHp || maxHp <= 0) return 0;
  return 0.45 + 0.55 * (1 - hp / maxHp);
}

export function scaleNow(stage: HTMLElement): number {
  return stage.getBoundingClientRect().width / STAGE_W;
}

export function rectInStage(stage: HTMLElement, el: Element): Rect {
  const s = scaleNow(stage) || 1;
  const r = el.getBoundingClientRect();
  const st = stage.getBoundingClientRect();
  return { x: (r.left - st.left) / s, y: (r.top - st.top) / s, w: r.width / s, h: r.height / s };
}

export function centerOf(stage: HTMLElement, el: Element): Point {
  const r = rectInStage(stage, el);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function rectCenter(r: Rect): Point {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Convert client (pointer-event) coordinates into stage coordinates. */
export function pointerToStage(stage: HTMLElement, clientX: number, clientY: number): Point {
  const s = scaleNow(stage) || 1;
  const st = stage.getBoundingClientRect();
  return { x: (clientX - st.left) / s, y: (clientY - st.top) / s };
}

export function pointInRect(p: Point, r: Rect): boolean {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

/* ================= FX PRIMITIVES (stage coordinates) ================= */

export function floatText(fx: HTMLElement, text: string, pos: Point, cls: string, dur = 900, dy = 0): void {
  const el = document.createElement('div');
  el.className = `float ${cls}`;
  el.textContent = text;
  el.style.left = `${pos.x + rand(-8, 8)}px`;
  el.style.top = `${pos.y + dy}px`;
  fx.appendChild(el);
  const anim = el.animate(
    [
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(12px) scale(.7)' },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(-16px) scale(1.14)', offset: 0.22 },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(-34px) scale(1)', offset: 0.7 },
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(-58px) scale(1)' },
    ],
    { duration: dur, easing: 'ease-out', fill: 'forwards' },
  );
  anim.finished.then(() => el.remove()).catch(() => {});
}

export interface RingOptions {
  color?: string;
  from?: number;
  to?: number;
  size?: number;
  duration?: number;
  delay?: number;
  border?: number;
}

export function spawnRing(fx: HTMLElement, pos: Point, opts: RingOptions = {}): void {
  const { color = '#ffe08a', from = 0.4, to = 1.2, size = 140, duration = 380, delay = 0, border = 3 } = opts;
  const el = document.createElement('div');
  el.className = 'ring';
  el.style.setProperty('--ring', color);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.left = `${pos.x - size / 2}px`;
  el.style.top = `${pos.y - size / 2}px`;
  el.style.borderWidth = `${border}px`;
  fx.appendChild(el);
  const anim = el.animate(
    [
      { transform: `scale(${from})`, opacity: 0.85 },
      { transform: `scale(${to})`, opacity: 0 },
    ],
    { duration, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
  );
  anim.finished.then(() => el.remove()).catch(() => {});
}

const SHARD_SHAPES = [
  'polygon(0 0,100% 20%,70% 100%,10% 80%)',
  'polygon(20% 0,100% 40%,40% 100%,0 60%)',
  'polygon(0 30%,80% 0,100% 100%,20% 90%)',
  'polygon(50% 0,100% 100%,0 80%)',
];

export function spawnShards(
  fx: HTMLElement,
  pos: Point,
  type: CardType,
  opts: { count?: number; power?: number; palette?: readonly string[] } = {},
): void {
  if (reducedMotion()) return;
  const { count = 16, power = 1, palette = TYPE_PALETTE[type] ?? TYPE_PALETTE.attack } = opts;
  for (let i = 0; i < count; i++) {
    const sh = document.createElement('div');
    sh.className = 'shard';
    const w = rand(7, 20);
    const h = rand(5, 13);
    sh.style.width = `${w}px`;
    sh.style.height = `${h}px`;
    sh.style.left = `${pos.x - w / 2 + rand(-14, 14)}px`;
    sh.style.top = `${pos.y - h / 2 + rand(-16, 16)}px`;
    sh.style.background = palette[Math.floor(Math.random() * palette.length)] ?? '#fff';
    sh.style.clipPath = SHARD_SHAPES[Math.floor(Math.random() * SHARD_SHAPES.length)] ?? SHARD_SHAPES[0]!;
    fx.appendChild(sh);
    const ang = rand(-Math.PI, 0); // upward hemisphere
    const dist = rand(50, 150) * power;
    const vx = Math.cos(ang) * dist;
    const vy = Math.sin(ang) * dist;
    const rot = rand(-360, 360);
    const dur = rand(460, 760);
    const anim = sh.animate(
      [
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(${vx * 0.62}px, ${vy * 0.62}px) rotate(${rot * 0.55}deg) scale(.95)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${vx}px, ${vy * 0.62 + 130}px) rotate(${rot}deg) scale(.55)`, opacity: 0 },
      ],
      { duration: dur, easing: 'cubic-bezier(.2,.55,.45,1)', fill: 'forwards' },
    );
    anim.finished.then(() => sh.remove()).catch(() => {});
  }
}

export function spawnBolt(fx: HTMLElement, from: Point, to: Point, color: string): void {
  if (reducedMotion()) return;
  const size = 30;
  const el = document.createElement('div');
  el.className = 'bolt';
  el.style.setProperty('--bolt', color);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.left = `${from.x - size / 2}px`;
  el.style.top = `${from.y - size / 2}px`;
  fx.appendChild(el);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const anim = el.animate(
    [
      { transform: 'translate(0,0) scale(.4)', opacity: 0.15 },
      { transform: `translate(${dx * 0.25}px, ${dy * 0.25 - 14}px) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.25)`, opacity: 1 },
    ],
    { duration: TIMING.boltMs, easing: 'cubic-bezier(.45,.05,.85,.6)', fill: 'forwards' },
  );
  anim.finished.then(() => el.remove()).catch(() => {});
}

export function flashScreen(flash: HTMLElement, color: string, alpha = 0.22): void {
  flash.style.background = color;
  flash.animate([{ opacity: 0 }, { opacity: alpha, offset: 0.25 }, { opacity: 0 }], { duration: 340, easing: 'ease-out' });
}

/** Shake via the individual `translate` property so CSS transforms (fan, hover) stay intact. */
export function shake(el: Element | null, amp = 8, dur = 320): void {
  if (!el || reducedMotion()) return;
  el.animate(
    [
      { translate: '0 0' },
      { translate: `${-amp}px 1px`, offset: 0.15 },
      { translate: `${amp * 0.85}px -2px`, offset: 0.32 },
      { translate: `${-amp * 0.6}px 1px`, offset: 0.5 },
      { translate: `${amp * 0.35}px 0`, offset: 0.68 },
      { translate: `${-amp * 0.15}px 0`, offset: 0.84 },
      { translate: '0 0' },
    ],
    { duration: dur, easing: 'ease-out' },
  );
}

export function pulseFlash(el: Element | null, to = 0.95, dur = 240): void {
  const f = el?.querySelector('.card__flash');
  if (!f) return;
  f.animate([{ opacity: 0 }, { opacity: to, offset: 0.35 }, { opacity: 0 }], { duration: dur, easing: 'ease-out' });
}

/* ================= CARD MOTION ================= */

/** Visual center, width and rotation of a hand card in stage coords (hover scale preserved). */
export function captureHandSource(stage: HTMLElement, el: Element): CardSource {
  const c = centerOf(stage, el);
  const tf = getComputedStyle(el).transform;
  const m = new DOMMatrix(tf === 'none' ? '' : tf);
  const sc = Math.hypot(m.a, m.b) || 1;
  const width = (el as HTMLElement).offsetWidth * sc;
  return { cx: c.x, cy: c.y, w: width, rot: (Math.atan2(m.b, m.a) * 180) / Math.PI };
}

export function opponentSource(stage: HTMLElement, oppCards: Element): CardSource {
  const c = centerOf(stage, oppCards);
  return { cx: c.x, cy: c.y, w: 46, rot: rand(-22, -10) };
}

export function createFlyCard(
  fly: HTMLElement,
  cardId: CardId,
  destW: number,
  target: Point,
  opts: { pillValue?: number } = {},
): HTMLDivElement {
  const el = buildCardEl(cardId, { pillValue: opts.pillValue, className: 'fly-card' });
  el.style.setProperty('--card-w', `${destW}px`);
  el.style.left = `${target.x - destW / 2}px`;
  el.style.top = `${target.y - destW * 0.7}px`;
  fly.appendChild(el);
  return el;
}

export interface ThrowOptions {
  arc?: number;
  fromFoe?: boolean;
  duration?: number;
}

export function throwCard(el: HTMLElement, destW: number, src: CardSource, target: Point, opts: ThrowOptions = {}): Promise<void> {
  const { arc = 80, fromFoe = false, duration = TIMING.throwMs } = opts;
  const dx = src.cx - target.x;
  const dy = src.cy - target.y;
  const s0 = Math.max(0.2, src.w / destW);
  const spin = fromFoe ? 1 : -1;
  const frames: Keyframe[] = [
    { transform: `translate(${dx}px, ${dy}px) rotate(${src.rot}deg) scale(${s0})`, opacity: fromFoe ? 0.35 : 1 },
    {
      offset: 0.5,
      transform: `translate(${dx * 0.45}px, ${dy * 0.55 - arc}px) rotate(${src.rot * 0.3 + spin * 7}deg) scale(${((s0 + 1) / 2) * 1.08})`,
      opacity: 1,
    },
    { transform: 'translate(0px, 0px) rotate(0deg) scale(1.05)', opacity: 1 },
  ];
  return el
    .animate(frames, { duration, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' })
    .finished.then(
      () => undefined,
      () => undefined,
    );
}

export function landCard(fx: HTMLElement, el: HTMLElement, center: Point): Promise<void> {
  el.getAnimations().forEach(a => a.cancel());
  const anim = el.animate(
    [
      { transform: 'translate(0,0) scale(1.09)' },
      { transform: 'translate(0,3px) scale(.955)', offset: 0.42 },
      { transform: 'translate(0,0) scale(1)' },
    ],
    { duration: TIMING.landMs, easing: 'ease-out' },
  );
  spawnRing(fx, center, { color: 'rgba(255,225,160,.9)', from: 0.45, to: 1.15, size: 150, duration: 320, border: 2 });
  return anim.finished.then(
    () => undefined,
    () => undefined,
  );
}

export async function chargeCard(el: HTMLElement): Promise<void> {
  el.querySelector('.card__cracks')?.animate(
    [{ opacity: 0 }, { opacity: 0.45, offset: 0.6 }, { opacity: 1 }],
    { duration: TIMING.chargeMs, fill: 'forwards', easing: 'ease-in' },
  );
  pulseFlash(el, 0.9, 230);
  shake(el, 3.5, 240);
  const anim = el.animate(
    [
      { filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,205,100,0))' },
      { filter: 'brightness(1.6) drop-shadow(0 0 18px rgba(255,210,110,.9))', offset: 0.6 },
      { filter: 'brightness(2.1) drop-shadow(0 0 26px rgba(255,230,170,1))' },
    ],
    { duration: TIMING.chargeMs, easing: 'ease-in' },
  );
  await anim.finished.catch(() => undefined);
}

export function shatterCard(
  fx: HTMLElement,
  el: HTMLElement,
  center: Point,
  type: CardType,
  opts: { count?: number; power?: number } = {},
): void {
  const pal = TYPE_PALETTE[type] ?? TYPE_PALETTE.attack;
  pulseFlash(el, 1, 150);
  spawnRing(fx, center, { color: pal[2], from: 0.55, to: 1.45, size: 170, duration: 360, border: 4 });
  spawnShards(fx, center, type, opts);
  const anim = el.animate(
    [
      { opacity: 1, transform: 'scale(1.06)', filter: 'brightness(1.6)' },
      { opacity: 0, transform: 'scale(1.2)', filter: 'brightness(2.4)' },
    ],
    { duration: TIMING.shatterMs, easing: 'ease-out', fill: 'forwards' },
  );
  anim.finished.then(() => el.remove()).catch(() => {});
}

export function celebrateWard(fx: HTMLElement, el: Element, center: Point): void {
  spawnRing(fx, center, { color: '#8fc6ff', from: 0.55, to: 1.35, size: 160, duration: 380, border: 3 });
  el.animate(
    [
      { filter: 'brightness(1.9) drop-shadow(0 0 20px rgba(120,190,255,.9))' },
      { filter: 'brightness(1.15) drop-shadow(0 0 10px rgba(120,190,255,.5))', offset: 0.5 },
      { filter: 'brightness(1) drop-shadow(0 0 0 rgba(120,190,255,0))' },
    ],
    { duration: 420, easing: 'ease-out' },
  );
}

export function denyCard(el: HTMLElement | null, manaEl: Element | null): void {
  shake(el, 6, 280);
  manaEl?.animate(
    [{ opacity: 1 }, { opacity: 0.3, offset: 0.3 }, { opacity: 1 }, { opacity: 0.3, offset: 0.75 }, { opacity: 1 }],
    { duration: 420 },
  );
}

/** Ghost copy of a ward at a captured rect, used to shatter a card that is about to leave React's tree. */
export function createGhostWard(
  fly: HTMLElement,
  cardId: CardId,
  hp: number,
  maxHp: number,
  rect: Rect,
  cracks = crackOpacity(hp, maxHp),
): HTMLDivElement {
  const ghost = buildCardEl(cardId, { pillValue: hp, cracks, className: 'fly-card' });
  ghost.style.setProperty('--card-w', `${rect.w}px`);
  ghost.style.left = `${rect.x}px`;
  ghost.style.top = `${rect.y}px`;
  fly.appendChild(ghost);
  return ghost;
}

/** A face-down card-back clone used for hidden opponent placements/resolutions. */
export function createBackClone(fly: HTMLElement, destW: number, target: Point): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'opp-card-back queue-back fly-card';
  el.style.width = `${destW}px`;
  el.style.height = `${destW * 1.4}px`;
  el.style.left = `${target.x - destW / 2}px`;
  el.style.top = `${target.y - destW * 0.7}px`;
  fly.appendChild(el);
  return el;
}

export const QUEUE_W = 104;
export const QUEUE_GAP = 10;
export const ASIDE_W = 104;
export const ASIDE_STEP = 56;
/** Mat-plane homographies (card rect 104x146 -> quad inside the mat's gold border). */
export const ASIDE_MAT_FOE =
  'matrix3d(0.750095, 0, 0, 0, -0.129061, 0.738812, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)';
export const ASIDE_MAT_SELF =
  'matrix3d(0.865385, 0, 0, 0, 0.148985, 0.852869, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)';

/** Center of the i-th slot of a centered queue row holding `count` cards. */
export function queueSlotCenter(rowCenter: Point, index: number, count: number): Point {
  const total = count * QUEUE_W + (count - 1) * QUEUE_GAP;
  return { x: rowCenter.x - total / 2 + index * (QUEUE_W + QUEUE_GAP) + QUEUE_W / 2, y: rowCenter.y };
}

/** Animate freshly drawn hand cards back into place. Resolves when the deal-in finishes. */
export async function dealHandIn(hand: HTMLElement): Promise<void> {
  if (reducedMotion()) return;
  const cards = [...hand.children];
  cards.forEach((el, i) => {
    el.animate(
      [
        { opacity: 0, translate: '0 80px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 320, delay: 60 + i * 65, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
    );
  });
  await sleep(60 + cards.length * 65 + 260);
}

export interface HandFan {
  ang: number;
  y: number;
}

const FAN_HALF_ANGLES = [0, 5, 8, 10, 12, 13];

/** Rotation and vertical drop for the i-th card of an n-card hand. */
export function handFan(i: number, n: number): HandFan {
  const half = n <= 1 ? 0 : (FAN_HALF_ANGLES[Math.min(n, 6)] ?? 13);
  const ang = n <= 1 ? 0 : -half + (2 * half) * (i / (n - 1));
  return { ang, y: Math.abs(ang) * 1.55 };
}
