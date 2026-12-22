import { CARDS, CARD_IDS } from '../shared/cards';
import type { CardTag } from '../shared/procs';
import type { CardId, CardType } from '../shared/types';
import { CARD_ICON_ART } from './cardIconArt';

/**
 * Generated card art for cards without a hand-drawn entry. Each icon is a
 * deterministic composition: a glyph for every mechanic the card text mentions,
 * layered over a palette taken from its reaction tags, with a per-card accent ring.
 * Every card id maps to a distinct composition (see the uniqueness test).
 */

interface Palette {
  base: string;
  main: string;
  light: string;
}

type Glyph = (p: Palette) => string;

const GLYPHS: Record<string, Glyph> = {
  sword: p => `<path d="M60 8 66 18v26H54V18z" fill="${p.light}"/><path d="M60 10v34" stroke="#fff" stroke-width="1" opacity=".45"/><rect x="46" y="44" width="28" height="5" rx="2.5" fill="${p.main}"/><rect x="57" y="49" width="6" height="10" rx="2" fill="${p.light}"/><circle cx="60" cy="62" r="3.6" fill="${p.main}"/>`,
  dagger: p => `<g transform="rotate(-28 60 40)"><path d="M60 14 65 22v20H55V22z" fill="${p.light}"/><rect x="49" y="42" width="22" height="4.5" rx="2" fill="${p.main}"/><rect x="57.5" y="46.5" width="5" height="8" rx="1.8" fill="${p.light}"/><circle cx="60" cy="57" r="3" fill="${p.main}"/></g>`,
  shield: p => `<path d="M60 10 86 20v13c0 12-10 21-26 27-16-6-26-15-26-27V20z" fill="${p.main}" stroke="${p.light}" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 18 79 25v8c0 8.6-7.4 15.4-19 20-11.6-4.6-19-11.4-19-20v-8z" fill="none" stroke="${p.light}" stroke-width="1.4" opacity=".6"/><path d="M60 30 66 39 60 48 54 39z" fill="${p.light}" opacity=".9"/>`,
  crackedShield: p => `<path d="M60 10 86 20v13c0 12-10 21-26 27-16-6-26-15-26-27V20z" fill="${p.main}" stroke="${p.light}" stroke-width="2.6" stroke-linejoin="round"/><path d="M62 12 55 30l8 6-6 12 7 5" fill="none" stroke="#1c1020" stroke-width="2.6" stroke-linejoin="round"/><path d="M60 30 66 39 60 48 54 39z" fill="${p.light}" opacity=".8"/>`,
  flame: p => `<path d="M60 10c8 10 16 18 16 28 0 10-7 17-16 17s-16-7-16-17c0-7 4-12 8-17 1 5 3 8 6 10 0-7 2-14 2-21z" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><path d="M60 34c4 5 7 9 7 13 0 5-3 8-7 8s-7-3-7-8c0-4 3-8 7-13z" fill="${p.light}" opacity=".85"/>`,
  droplet: p => `<path d="M60 10c10 14 17 22 17 31 0 9-7 15-17 15s-17-6-17-15c0-9 7-17 17-31z" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><path d="M54 40c0 5 2 9 5 11" stroke="${p.light}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>`,
  skull: p => `<path d="M60 12c-14 0-23 10-23 22 0 8 4 14 10 17v7h26v-7c6-3 10-9 10-17 0-12-9-22-23-22z" fill="${p.light}" stroke="${p.main}" stroke-width="2"/><circle cx="51" cy="36" r="4.4" fill="${p.main}"/><circle cx="69" cy="36" r="4.4" fill="${p.main}"/><path d="M57 48h6v8h-6z" fill="${p.main}"/><path d="M52 58v6M60 58v6M68 58v6" stroke="${p.main}" stroke-width="2"/>`,
  leaf: p => `<path d="M88 12C55 14 32 34 30 68c22-1 41-12 51-29 8-13 9-20 7-27z" fill="${p.main}" stroke="${p.light}" stroke-width="2.4" stroke-linejoin="round"/><path d="M33 66C45 49 60 33 84 16" stroke="${p.light}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M47 53l-9 2M55 43l-2-10M64 33l9 4" stroke="${p.light}" stroke-width="1.8" stroke-linecap="round"/>`,
  bolt: p => `<path d="M66 8 36 44h18l-6 28 32-38H62z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2" stroke-linejoin="round"/>`,
  crown: p => `<path d="M36 56 40 30l12 11 8-15 8 15 12-11 4 26z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 56h48v7H36z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2"/><circle cx="40" cy="26" r="2.4" fill="${p.light}"/><circle cx="60" cy="21" r="2.4" fill="${p.light}"/><circle cx="80" cy="26" r="2.4" fill="${p.light}"/>`,
  eye: p => `<path d="M26 40c10-13 21-19 34-19s24 6 34 19c-10 13-21 19-34 19s-24-6-34-19z" fill="${p.light}" fill-opacity=".16" stroke="${p.light}" stroke-width="2.2"/><circle cx="60" cy="40" r="10" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><circle cx="60" cy="40" r="4" fill="${p.light}"/><circle cx="63" cy="36" r="1.8" fill="#fff"/>`,
  hourglass: p => `<path d="M44 12h32M44 68h32" stroke="${p.light}" stroke-width="3" stroke-linecap="round"/><path d="M46 13h28v6c0 9-9 14-14 21 5 7 14 12 14 21v6H46v-6c0-9 9-14 14-21-5-7-14-12-14-21z" fill="${p.main}" stroke="${p.light}" stroke-width="2" stroke-linejoin="round"/>`,
  chain: p => `<g fill="none" stroke="${p.light}" stroke-width="3.4"><rect x="30" y="28" width="27" height="15" rx="7.5" transform="rotate(-25 43 35)"/><rect x="60" y="37" width="27" height="15" rx="7.5" transform="rotate(-25 73 44)"/></g>`,
  fang: p => `<path d="M50 16c0 14 4 26 10 36 6-10 10-22 10-36-3 3-6 5-10 5s-7-2-10-5z" fill="${p.light}" stroke="${p.main}" stroke-width="2"/>`,
  gem: p => `<path d="M60 12 82 30 60 68 38 30z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 30h44M60 12 52 30l8 38 8-38z" fill="none" stroke="${p.light}" stroke-width="1.3" opacity=".6"/>`,
  heart: p => `<path d="M60 66C44 55 30 45 30 32c0-8 6-14 14-14 6 0 11 3 16 9 5-6 10-9 16-9 8 0 14 6 14 14 0 13-14 23-30 34z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2"/>`,
  scroll: p => `<rect x="38" y="16" width="46" height="46" rx="4" fill="${p.light}" stroke="${p.main}" stroke-width="2"/><path d="M38 22c-6 0-6 10 0 10M84 46c6 0 6 10 0 10" fill="none" stroke="${p.main}" stroke-width="2"/><path d="M46 30h30M46 38h30M46 46h20" stroke="${p.main}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`,
  mask: p => `<path d="M32 22c18-6 38-6 56 0-2 20-12 34-28 38-16-4-26-18-28-38z" fill="${p.main}" stroke="${p.light}" stroke-width="2.2"/><path d="M42 34c5-3 11-3 16 0M62 34c5-3 11-3 16 0" stroke="${p.light}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  arrow: p => `<g transform="rotate(45 60 40)"><path d="M60 10v44" stroke="${p.light}" stroke-width="3.2" stroke-linecap="round"/><path d="M60 10 66 22H54z" fill="${p.light}"/><path d="M48 54 60 46l12 8" fill="none" stroke="${p.main}" stroke-width="3"/></g>`,
  hammer: p => `<g transform="rotate(-30 60 40)"><rect x="46" y="12" width="28" height="18" rx="3" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><rect x="56.5" y="30" width="7" height="32" rx="3" fill="${p.light}"/></g>`,
  star: p => `<path d="M60 8 65 33 90 40 65 47 60 72 55 47 30 40 55 33z" fill="${p.light}" stroke="${p.main}" stroke-width="1.6"/>`,
  moon: p => `<path d="M68 12a28 28 0 1 0 0 56 24 24 0 0 1 0-56z" fill="${p.main}" stroke="${p.light}" stroke-width="2"/>`,
  sun: p => `<circle cx="60" cy="40" r="14" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><g stroke="${p.light}" stroke-width="2.4" stroke-linecap="round"><path d="M60 13v7M60 60v7M33 40h7M80 40h7M41 21l5 5M74 54l5 5M79 21l-5 5M46 54l-5 5"/></g>`,
  wind: p => `<path d="M22 34h34c6 0 6-10 0-10-3 0-5 2-5 4M22 46h48c6 0 6 10 0 10-3 0-5-2-5-4M30 40h20" fill="none" stroke="${p.light}" stroke-width="3" stroke-linecap="round"/>`,
  mirror: p => `<ellipse cx="60" cy="38" rx="20" ry="26" fill="${p.main}" stroke="${p.light}" stroke-width="2.4"/><path d="M60 12v52" stroke="${p.light}" stroke-width="1.2" opacity=".5"/><rect x="56" y="64" width="8" height="10" rx="2" fill="${p.main}"/>`,
  rune: p => `<path d="M60 12v56M60 24l14 10M60 40l-14 10M60 52l14 8" stroke="${p.light}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  claw: p => `<path d="M42 16c-6 12-6 26 2 40M56 14c-6 14-6 28 2 42M70 16c-6 12-6 26 2 40" fill="none" stroke="${p.light}" stroke-width="3.4" stroke-linecap="round"/>`,
  feather: p => `<path d="M80 10c-24 4-36 20-40 44 10-2 18-6 24-12 10-10 16-22 16-32z" fill="${p.main}" stroke="${p.light}" stroke-width="2"/><path d="M40 54 76 14" stroke="${p.light}" stroke-width="1.8"/>`,
};

const TAG_PALETTE: Partial<Record<CardTag, Palette>> = {
  fire: { base: 'rgba(255,120,60,0.26)', main: '#d9663d', light: '#ffd2b0' },
  poison: { base: 'rgba(90,190,90,0.26)', main: '#3f9e63', light: '#d2ffd9' },
  bleed: { base: 'rgba(200,40,60,0.28)', main: '#c94044', light: '#ffd9d2' },
  frost: { base: 'rgba(90,170,255,0.26)', main: '#4a8fd8', light: '#d6ecff' },
  arcane: { base: 'rgba(160,100,255,0.26)', main: '#9a5fd0', light: '#ecd8ff' },
  physical: { base: 'rgba(160,175,200,0.24)', main: '#8d9bb4', light: '#eef3fc' },
};

const TYPE_PALETTE: Record<CardType, Palette> = {
  attack: { base: 'rgba(201,64,68,0.26)', main: '#c94044', light: '#ffd9d2' },
  skill: { base: 'rgba(47,120,201,0.28)', main: '#3a80c9', light: '#cfe8ff' },
  power: { base: 'rgba(201,154,58,0.3)', main: '#c99a3a', light: '#ffe9a8' },
  aside: { base: 'rgba(63,158,99,0.3)', main: '#3f9e63', light: '#d2ffd9' },
  instant: { base: 'rgba(31,122,122,0.32)', main: '#2a8f8f', light: '#d2fffb' },
};

const TYPE_GLYPH: Record<CardType, string> = {
  attack: 'sword',
  skill: 'shield',
  power: 'crown',
  aside: 'leaf',
  instant: 'bolt',
};

/** Name cues first: they carry the card's flavour, the text only its mechanics. */
const NAME_RULES: Array<[RegExp, string]> = [
  [/knife|dagger|stab|assassin|cutthroat|exsanguinate/i, 'dagger'],
  [/cleave|crushing|hammer|colossus|juggernaut|shatter/i, 'hammer'],
  [/frenzy|flurry|thousand|whirl|chain/i, 'claw'],
  [/frost|glacier|\bice\b|chill/i, 'droplet'],
  [/fire|pyre|flame|ember|ignite|cauter/i, 'flame'],
  [/bolt|lance|arrow|shot|volley/i, 'arrow'],
  [/ward|shield|aegis|bulwark|oath|barrier/i, 'shield'],
  [/blood|sanguine|heart|pact|offering/i, 'heart'],
  [/\bomen\b|foresight|insight|oracle|sight/i, 'eye'],
  [/moon|night|shadow/i, 'moon'],
  [/\bsun\b|radiance|dawn/i, 'sun'],
  [/time|temporal|echo|hourglass|lingering/i, 'hourglass'],
  [/poison|venom/i, 'droplet'],
  [/bone|skull|doom|death|gasp/i, 'skull'],
  [/rune|sigil|arcane|hex|spell/i, 'rune'],
  [/star|cosmic|apocalypse|perfect/i, 'star'],
  [/wind|dash|fog/i, 'wind'],
  [/mirror|riposte|counter|echo/i, 'mirror'],
  [/mask|intrigue|shadowstep/i, 'mask'],
  [/feather|\bwing\b/i, 'feather'],
  [/\bgem\b|gemstone|crystal/i, 'gem'],
  [/leaf|regrowth|bloom|reprieve/i, 'leaf'],
];

/** Text cues, most specific first. */
const GLYPH_RULES: Array<[RegExp, string]> = [
  [/shatter/i, 'hammer'],
  [/ward|block/i, 'shield'],
  [/bleed/i, 'claw'],
  [/poison|venom/i, 'droplet'],
  [/damage/i, 'sword'],
  [/heal/i, 'heart'],
  [/draw/i, 'scroll'],
  [/energy/i, 'bolt'],
  [/strength/i, 'crown'],
  [/vulnerable/i, 'crackedShield'],
  [/weak/i, 'wind'],
  [/curse/i, 'skull'],
  [/rounds/i, 'hourglass'],
  [/shadow|discard/i, 'mask'],
  [/whenever/i, 'mirror'],
  [/stun|silence/i, 'chain'],
];

function hash(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function paletteFor(id: CardId): Palette {
  const def = CARDS[id];
  for (const tag of def.tags ?? []) {
    const palette = TAG_PALETTE[tag];
    if (palette) return palette;
  }
  return TYPE_PALETTE[def.type];
}

function glyphsFor(id: CardId): string[] {
  const def = CARDS[id];
  const picked: string[] = [];
  const add = (rules: Array<[RegExp, string]>, text: string) => {
    for (const [pattern, glyph] of rules) {
      if (picked.length === 2) return;
      if (!picked.includes(glyph) && pattern.test(text)) picked.push(glyph);
    }
  };
  add(NAME_RULES, def.name);
  add(GLYPH_RULES, def.text);
  if (picked.length === 0) picked.push(TYPE_GLYPH[def.type]);
  return picked;
}

function at(x: number, y: number, scale: number, inner: string): string {
  return `<g transform="translate(${x} ${y}) scale(${scale}) translate(-60 -40)">${inner}</g>`;
}

function accentRing(salt: number, p: Palette): string {
  const ticks = 3 + (salt % 7);
  const rotation = (salt * 47) % 360;
  const dots: string[] = [];
  for (let i = 0; i < ticks; i++) {
    const angle = (i / ticks) * Math.PI * 2;
    const x = (60 + Math.cos(angle) * 44).toFixed(1);
    const y = (40 + Math.sin(angle) * 31).toFixed(1);
    dots.push(`<circle cx="${x}" cy="${y}" r="1.5" fill="${p.light}" opacity=".5"/>`);
  }
  return `<g transform="rotate(${rotation} 60 40)">${dots.join('')}</g>`;
}

const LAYOUTS = [
  { primary: [58, 40, 1], secondary: [92, 58, 0.5] },
  { primary: [52, 40, 1], secondary: [88, 24, 0.46] },
  { primary: [60, 38, 1], secondary: [28, 58, 0.46] },
] as const;

function compose(id: CardId, salt: number): string {
  const p = paletteFor(id);
  const glyphs = glyphsFor(id);
  const layout = LAYOUTS[salt % LAYOUTS.length];
  const [px, py, ps] = layout.primary;
  const [sx, sy, ss] = layout.secondary;
  const primary = at(px, py, ps, GLYPHS[glyphs[0]]!(p));
  const secondary = glyphs[1] ? at(sx, sy, ss, GLYPHS[glyphs[1]]!(p)) : '';
  const ring = `<circle cx="60" cy="40" r="28" fill="none" stroke="${p.main}" stroke-width="1" opacity=".35"/>`;
  return `<svg viewBox="0 0 120 80" width="100%" height="100%"><circle cx="60" cy="40" r="36" fill="${p.base}"/>${ring}${accentRing(salt, p)}${secondary}${primary}</svg>`;
}

function buildArt(): Record<CardId, string> {
  const used = new Set<string>(Object.values(CARD_ICON_ART).filter((art): art is string => art != null));
  const out = {} as Record<CardId, string>;
  for (const id of CARD_IDS) {
    const hand = CARD_ICON_ART[id];
    if (hand) {
      out[id] = hand;
      continue;
    }
    let salt = hash(id);
    let art = compose(id, salt);
    while (used.has(art)) {
      salt += 1;
      art = compose(id, salt);
    }
    used.add(art);
    out[id] = art;
  }
  return out;
}

/** One distinct generated icon per card id. */
export const GENERATED_ART: Record<CardId, string> = buildArt();
