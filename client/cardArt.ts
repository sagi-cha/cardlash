import { CARDS } from '../shared/cards';
import type { CardId, CardType } from '../shared/types';
import { GENERATED_ART } from './cardIcons';
import { CLASSIC_ART } from './classicArt';

/** Card presentation constants: rules-text HTML, pills, cracks and type palettes (no image assets). */

export const CARD_DESC_HTML: Partial<Record<CardId, string>> = {
  strike: 'Deal <b>6</b> damage.',
  sunder: 'Deal <b>7</b> damage.<br>Apply <b>1 Vulnerable</b>.',
  defend: 'Leave a <b>5 Block</b> ward.',
  sharpen: 'Gain <b>2 Strength</b>.',
  venom: 'Poison <b>2 rounds</b>:<br><b>2</b> damage at enemy turn start.',
  regrowth: 'Heal <b>2 HP</b> at your turn start<br>for <b>3 rounds</b>.',
  cleave: 'Deal <b>2</b> damage.<br>Shatter the enemy’s <b>oldest ward</b>.',
  executioner: 'Deal <b>11</b> damage.<br><b>+7</b> if enemy is Vulnerable.',
  flurry: 'Deal <b>2</b> damage <b>2 times</b>.',
  lunge: 'Deal <b>7</b> damage.<br>Apply <b>2 Vulnerable</b> to yourself.',
  bloodletting: 'Lose <b>3 HP</b>.<br>Gain <b>2 Energy</b>. Draw a card.',
  venomstrike: 'Deal <b>4</b> damage.<br>Poison <b>2 rounds</b>: <b>2</b> damage<br>at enemy turn start.',
  doomstrike: 'Deal <b>3</b> damage.<br>Curse <b>2 rounds</b>: <b>2</b> damage<br>at enemy turn start.',
  sabotage: 'Deal <b>2</b> damage.<br>Apply <b>1 Weak</b> and <b>1 Vulnerable</b>.',
  ruin: 'Deal <b>4</b> damage.<br>Shatter <b>all</b> enemy wards.',
  bulwark: 'Leave a <b>3 Block</b> ward.',
  barricade: 'Leave a <b>9 Block</b> ward.',
  tonic: 'Heal <b>5 HP</b>.<br>Remove your Vulnerable.',
  hearthfire: 'Heal <b>3 HP</b>.<br>Leave a <b>4 Block</b> ward.',
  pilfer: 'Steal the enemy’s <b>oldest ward</b><br>as your own.',
  mirrorward: 'Duplicate your <b>newest ward</b>.',
  rally: 'Gain <b>1 Strength</b>.<br>Leave a <b>3 Block</b> ward.',
  sap: 'Apply <b>1 Weak</b>.<br>Draw a card.',
  juggernaut: 'Gain <b>2 Strength</b>.',
  whetstone: 'Gain <b>1 Strength</b>.<br>Draw a card.',
  frenzy: 'Gain <b>1 Strength</b>.<br>Apply <b>1 Vulnerable</b> to yourself.',
  embercurse: 'Curse yourself <b>3 rounds</b>:<br>lose <b>2 HP</b> and gain <b>1 Energy</b><br>at your turn start.',
  thornbond: 'Thorns <b>3 rounds</b>:<br>when a ward absorbs damage,<br>the attacker loses <b>1 HP</b>.',
  warbanner: 'Gain <b>1 Strength</b> at your turn start<br>for <b>2 rounds</b>.',
  echo: 'Repeat your <b>last aside</b> effect<br>as a fresh aside.',
  ricochet: 'Deal <b>2</b> damage.<br><b>+2</b> per ward you have (max <b>+6</b>).',
  hamstring: 'Deal <b>4</b> damage.<br>Apply <b>1 Weak</b>.',
  opportunist: 'Deal <b>4</b> damage.<br><b>+4</b> if enemy is Weak.',
  finisher: 'Deal <b>7</b> damage.<br><b>+5</b> if enemy has <b>10 HP</b> or less.',
  shieldbash: 'Deal damage equal to your<br>oldest ward’s <b>Block</b> (max <b>6</b>).<br>The ward stays.',
  barrage: 'Deal <b>2</b> damage <b>3 times</b>.',
  lifedrinker: 'Deal <b>3</b> damage.<br>Heal half the <b>HP</b> damage dealt.',
  gambit: 'Deal <b>10</b> damage.<br>Lose <b>4 HP</b>.',
  plaguedart: 'Deal <b>3</b> damage.<br>Poison <b>2 rounds</b>: <b>2</b> damage<br>at enemy turn start.',
  wreckingball: 'Deal <b>4</b> damage.<br>Deals <b>double</b> damage to wards.',
  riposte: 'Deal <b>3</b> damage.<br><b>+2</b> if the enemy hit you<br>last turn.',
  hemorrhage: 'Deal <b>2</b> damage.<br>Curse <b>3 rounds</b>: <b>2</b> damage<br>at enemy turn start.',
  phalanx: 'Leave two <b>4 Block</b> wards.',
  fortifyline: 'Leave a <b>3 Block</b> ward.<br><b>+2 Block</b> per ward you have<br>(max <b>9</b>).',
  reinforce: 'Add <b>4 Block</b> to your<br>oldest ward.',
  cleanse: 'Remove your Weak and Vulnerable.<br>Leave a <b>3 Block</b> ward.',
  siphonward: 'Shatter the enemy’s <b>newest ward</b>.<br>Heal <b>3 HP</b>.',
  spikedward: 'Leave a <b>4 Block</b> ward.<br>When shattered: deal <b>4</b> damage.',
  capacitor: 'Next turn, gain<br><b>3 bonus Energy</b>.',
  bloodpact: 'At your turn start:<br>lose <b>2 HP</b> and gain <b>1 Strength</b>.',
  bulwarkdoctrine: 'Every ward you leave<br>has <b>+1 Block</b>.',
  glasscannon: 'Gain <b>2 Strength</b>.<br>Apply <b>2 Vulnerable</b> to yourself.',
  ironskin: 'At your turn start,<br>leave a <b>2 Block</b> ward.',
  wellspring: 'Gain <b>1 Energy</b> at your turn start<br>for <b>2 rounds</b>.',
  lingeringfog: 'Apply <b>1 Weak</b> at enemy turn start<br>for <b>3 rounds</b>.',
  huntersmark: 'Apply <b>1 Vulnerable</b> at your turn start<br>for <b>2 rounds</b>.',
  rampartrite: 'Leave a <b>3 Block</b> ward at your<br>turn start for <b>2 rounds</b>.',
  sharedpyre: 'At your turn start for <b>3 rounds</b>,<br>deal <b>2</b> damage to the enemy<br>and yourself.',
  timebomb: 'After <b>3 rounds</b>, deal <b>15</b><br>damage to the enemy.',
  adrenaline: 'Lose <b>2 HP</b>.<br>Draw <b>2 cards</b>.',
  flashward: 'Leave a <b>2 Block</b> ward.<br>Draw a card.',
  taunt: 'Apply <b>1 Vulnerable</b>.<br>Draw a card.',
  focus: 'Your next attack this turn<br>deals <b>+2</b> damage.<br>Draw a card.',
};

export type PillIcon =
  | 'sword'
  | 'shield'
  | 'strength'
  | 'flame'
  | 'drop'
  | 'leaf'
  | 'heart'
  | 'skull'
  | 'bolt'
  | 'weak'
  | 'vuln'
  | 'cards'
  | 'thorn'
  | 'banner'
  | 'echo'
  | 'wardSteal'
  | 'wardCopy'
  | 'wardShatter'
  | 'multiHit'
  | 'drain'
  | 'bomb'
  | 'energy'
  | 'cleanse'
  | 'focus';

export const PILL_INFO: Partial<Record<CardId, { icon: PillIcon; value: number }>> = {
  strike: { icon: 'sword', value: 6 },
  sunder: { icon: 'sword', value: 7 },
  defend: { icon: 'shield', value: 5 },
  sharpen: { icon: 'strength', value: 2 },
  venom: { icon: 'drop', value: 2 },
  regrowth: { icon: 'leaf', value: 2 },
  cleave: { icon: 'wardShatter', value: 2 },
  executioner: { icon: 'skull', value: 11 },
  flurry: { icon: 'multiHit', value: 2 },
  lunge: { icon: 'sword', value: 7 },
  bloodletting: { icon: 'drop', value: 3 },
  venomstrike: { icon: 'drop', value: 4 },
  doomstrike: { icon: 'skull', value: 3 },
  sabotage: { icon: 'vuln', value: 2 },
  ruin: { icon: 'wardShatter', value: 4 },
  bulwark: { icon: 'shield', value: 3 },
  barricade: { icon: 'shield', value: 9 },
  tonic: { icon: 'heart', value: 5 },
  hearthfire: { icon: 'flame', value: 3 },
  pilfer: { icon: 'wardSteal', value: 0 },
  mirrorward: { icon: 'wardCopy', value: 0 },
  rally: { icon: 'banner', value: 1 },
  sap: { icon: 'weak', value: 1 },
  juggernaut: { icon: 'strength', value: 2 },
  whetstone: { icon: 'strength', value: 1 },
  frenzy: { icon: 'flame', value: 1 },
  embercurse: { icon: 'flame', value: 2 },
  thornbond: { icon: 'thorn', value: 1 },
  warbanner: { icon: 'banner', value: 1 },
  echo: { icon: 'echo', value: 0 },
  ricochet: { icon: 'multiHit', value: 2 },
  hamstring: { icon: 'weak', value: 4 },
  opportunist: { icon: 'sword', value: 4 },
  finisher: { icon: 'skull', value: 7 },
  shieldbash: { icon: 'shield', value: 6 },
  barrage: { icon: 'multiHit', value: 2 },
  lifedrinker: { icon: 'drain', value: 3 },
  gambit: { icon: 'sword', value: 10 },
  plaguedart: { icon: 'drop', value: 3 },
  wreckingball: { icon: 'wardShatter', value: 4 },
  riposte: { icon: 'sword', value: 3 },
  hemorrhage: { icon: 'drop', value: 2 },
  phalanx: { icon: 'shield', value: 4 },
  fortifyline: { icon: 'shield', value: 3 },
  reinforce: { icon: 'shield', value: 4 },
  cleanse: { icon: 'cleanse', value: 3 },
  siphonward: { icon: 'drain', value: 3 },
  spikedward: { icon: 'thorn', value: 4 },
  capacitor: { icon: 'energy', value: 3 },
  bloodpact: { icon: 'drop', value: 2 },
  bulwarkdoctrine: { icon: 'shield', value: 1 },
  glasscannon: { icon: 'strength', value: 2 },
  ironskin: { icon: 'shield', value: 2 },
  wellspring: { icon: 'energy', value: 1 },
  lingeringfog: { icon: 'weak', value: 1 },
  huntersmark: { icon: 'vuln', value: 1 },
  rampartrite: { icon: 'shield', value: 3 },
  sharedpyre: { icon: 'flame', value: 2 },
  timebomb: { icon: 'bomb', value: 15 },
  adrenaline: { icon: 'bolt', value: 2 },
  flashward: { icon: 'shield', value: 2 },
  taunt: { icon: 'vuln', value: 1 },
  focus: { icon: 'focus', value: 2 },
};

export const PILL_ICON_SVG: Record<PillIcon, string> = {
  sword:
    '<svg viewBox="0 0 24 24" fill="currentColor"><g transform="rotate(45 12 12)"><path d="M12 1 14.6 5.8v8.6H9.4V5.8z"/><rect x="5.6" y="14.2" width="12.8" height="2.8" rx="1.4"/><rect x="10.8" y="16.9" width="2.4" height="3.5" rx="1.1"/><circle cx="12" cy="21.6" r="1.8"/></g></svg>',
  shield:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.7 3.5 4.8v6.4c0 5.2 3.6 9.9 8.5 11.1 4.9-1.2 8.5-5.9 8.5-11.1V4.8L12 1.7z"/></svg>',
  strength:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.8 21 9.4h-3.7L12 5.4 6.7 9.4H3z"/><path d="M12 8 21 15.6h-3.7L12 11.6 6.7 15.6H3z"/><rect x="7.8" y="18.6" width="8.4" height="3.2" rx="1.6"/></svg>',
  flame:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.4 1.6c.3 3.3 2 5.2 3.7 7.3 1.4 1.8 2.3 3.8 2.3 5.9a6.4 6.4 0 0 1-12.8 0c0-2.7 1.3-5.1 3.2-6.9.1 1.7.8 3 1.9 3.7.2-3.5.9-6.8 1.7-10z"/></svg>',
  drop:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.6S4.7 10.2 4.7 15.1a7.3 7.3 0 0 0 14.6 0C19.3 10.2 12 1.6 12 1.6z"/></svg>',
  leaf:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 3.2C11.8 3.2 4.6 10.4 3.2 20.8 13.6 19.4 20.8 12.2 20.8 3.2z"/><path d="M6 18C9 13 13 9 18 6"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C7 16.7 3 13.5 3 9.5 3 6.5 5.3 4.2 8.2 4.2c1.6 0 3 .8 3.8 2.2.8-1.4 2.2-2.2 3.8-2.2C18.7 4.2 21 6.5 21 9.5c0 4-4 7.2-9 11.5z"/></svg>',
  skull:
    '<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="M12 1.9A8.4 8.4 0 0 0 3.6 10.3c0 2.8 1.4 5.1 3.5 6.5v3.3c0 1 .8 1.8 1.8 1.8h6.2c1 0 1.8-.8 1.8-1.8v-3.3c2.1-1.4 3.5-3.7 3.5-6.5A8.4 8.4 0 0 0 12 1.9zM8.3 6.2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zm7.4 0a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM12 11.9l1.7 3.1h-3.4zM9.4 18.1h1.3v4.4H9.4zm3.9 0h1.3v4.4h-1.3z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.4 1.6 4 13.8h5.6L8.6 22.4 20 9.4h-5.8z"/></svg>',
  weak:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.8 2h6.4v5.4l-2 2.6-1.4-1.8-1.2 1.6-1.8-2z"/><path d="M4.8 11.8h14.4L12 22 9.8 17.6l2.2-2.2-2.2-1.9z"/></svg>',
  vuln:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="7.6"/><path d="M12 2v3.2M12 18.8V22M2 12h3.2M18.8 12H22"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></svg>',
  cards:
    '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.2" y="6.6" width="10.2" height="14.6" rx="2" transform="rotate(-16 7.3 13.9)" fill="none" stroke="currentColor" stroke-width="2"/><rect x="11" y="2.4" width="10.4" height="14.6" rx="2" transform="rotate(10 16.2 9.7)"/></svg>',
  thorn:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.6C7 13.6 12.6 8.4 20.6 3.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6.4 15.2 1.8 13l4.6-1.4zM10.4 10.6 9.6 5.6l4 2.8zM15.4 6.6 16.8 1.8l2.6 4zM7.8 17.4l5 .2-3 3.4z"/></svg>',
  banner:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.6 2.2h2.4V22H4.6z"/><path d="M7 3.4h13.2l-3.4 4.5 3.4 4.5H7z"/><path d="M5.8 0l1.9 2.6H3.9z"/></svg>',
  echo:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4.2a7.8 7.8 0 1 1-7.5 5.6H7a5.4 5.4 0 1 0 5-3.2V9L6.3 4.9 12 .8v3.4z"/></svg>',
  wardSteal:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 1.5 9.5 3.8v5c0 3.9 2.5 7.4 6.5 8.5 4-1.1 6.5-4.6 6.5-8.5v-5L16 1.5z"/><path d="M21 20H7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M10 16.4 6.4 20l3.6 3.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wardCopy:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 1.4 1.6 3.3v4.4c0 3.3 2 6.3 5 7.5 3-1.2 5-4.2 5-7.5V3.3L6.6 1.4z"/><path d="M16.6 7.2 11 9.2v4.6c0 3.5 2.1 6.6 5.6 8 3.5-1.4 5.6-4.5 5.6-8V9.2L16.6 7.2z"/></svg>',
  wardShatter:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.6 2.4 3.4 5v6.2c0 5 3.1 9.4 7.2 10.8l1.4-5-1.8-2.6 2-2.4-1.6-2.4z"/><path d="M13 4.2l6.7 2.5v4.5c0 4.6-2.7 8.7-6.4 10.4l-.3-17.4z"/><path d="M16.6 1.4l2.5-1 .5 2.7z"/></svg>',
  multiHit:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2.8 10.8 9.6 4M8.4 16.8 15.2 10M14 22.4 20.4 16"/></svg>',
  drain:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 1.8S2.6 8.1 2.6 12a5.4 5.4 0 0 0 10.8 0c0-3.9-5.4-10.2-5.4-10.2z"/><path d="M18 3.8v11.4" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M14.4 11.8 18 15.6l3.6-3.8" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bomb:
    '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="10.2" cy="14.4" r="6.9"/><rect x="12.7" y="5.6" width="4" height="3.4" rx="1.2" transform="rotate(40 14.7 7.3)"/><path d="M15.5 5.9c1.2-1.7 2.6-2.3 4.5-2.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20.8 1.2l.8 2.3 2.3.8-2.3.8-.8 2.3-.8-2.3-2.3-.8 2.3-.8z"/></svg>',
  energy:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.8 22.2 12 12 22.2 1.8 12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.2 5.8 8 13h3.4l-1 5.2 5.6-7.4h-3.4z"/></svg>',
  cleanse:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 1.6l1.9 5.7 5.7 1.9-5.7 1.9L10 16.8l-1.9-5.7L2.4 9.2l5.7-1.9z"/><path d="M18.2 13.4l1.1 3.1 3.1 1.1-3.1 1.1-1.1 3.1-1.1-3.1-3.1-1.1 3.1-1.1z" opacity=".7"/></svg>',
  focus:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 12Q12 4.4 22 12 12 19.6 2 12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.4"/></svg>',
};

const CRACK_PATHS = [
  'M50 72 L38 58 L44 46 L32 34 L37 20 L29 8',
  'M50 72 L64 60 L71 47 L85 43 L93 30',
  'M50 72 L62 84 L59 98 L73 110 L69 124 L81 136',
  'M50 72 L40 86 L44 102 L29 110 L22 125 L10 133',
  'M44 46 L57 39 L63 27 L74 22',
  'M62 84 L77 80 L87 89 L96 86',
  'M40 86 L27 76 L15 80 L7 72',
  'M59 98 L46 106 L39 118',
];

export const CRACK_SVG = `<svg viewBox="0 0 100 140" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <g stroke="rgba(8,6,12,.82)" stroke-width="3.4">${CRACK_PATHS.map(d => `<path d="${d}"/>`).join('')}</g>
  <g stroke="rgba(255,255,255,.92)" stroke-width="1.3">${CRACK_PATHS.map(d => `<path d="${d}"/>`).join('')}</g>
</svg>`;

export const TYPE_PALETTE: Record<CardType, [string, string, string, string, string]> = {
  attack: ['#c94044', '#7d2024', '#f07578', '#ffd9d2', '#ffe9e4'],
  skill: ['#2f78c9', '#1b447d', '#75b4f0', '#cfe8ff', '#eef7ff'],
  power: ['#c99a3a', '#7d5a1d', '#f0cf78', '#ffe9a8', '#fff7dc'],
  aside: ['#3f9e63', '#1e5636', '#7fe0a0', '#d2ffd9', '#eafff0'],
  instant: ['#1f7a7a', '#115050', '#5fe0d0', '#d2fffb', '#eafffd'],
};

const DEFAULT_PILL: Record<CardType, { icon: PillIcon; value: number }> = {
  attack: { icon: 'sword', value: 0 },
  skill: { icon: 'shield', value: 0 },
  power: { icon: 'strength', value: 0 },
  aside: { icon: 'leaf', value: 0 },
  instant: { icon: 'bolt', value: 0 },
};

/** Hand-crafted art for every card, with a generated icon as the last resort. */
export function cardArtFor(cardId: CardId): string {
  return CLASSIC_ART[cardId] ?? GENERATED_ART[cardId];
}

/** Cards without hand-written HTML rules text fall back to their plain text, numbers bolded. */
export function cardDescHtmlFor(cardId: CardId): string {
  const bespoke = CARD_DESC_HTML[cardId];
  if (bespoke) return bespoke;
  return escapeHtml(CARDS[cardId].text).replace(/(\d+)/g, '<b>$1</b>');
}

/** Pill icon and effect value; value is null when the card has no recorded number (the pill is hidden). */
export function pillInfoFor(cardId: CardId): { icon: PillIcon; value: number | null } {
  return PILL_INFO[cardId] ?? { ...DEFAULT_PILL[CARDS[cardId].type], value: null };
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const LOG_ICON_SVG = {
  attack:
    '<svg viewBox="0 0 24 24" fill="#f0f5ff"><g transform="rotate(45 12 12)"><path d="M12 1 14.6 5.8v8.6H9.4V5.8z"/><rect x="5.6" y="14.2" width="12.8" height="2.8" rx="1.4"/><rect x="10.8" y="16.9" width="2.4" height="3.5" rx="1.1"/><circle cx="12" cy="21.6" r="1.8"/></g></svg>',
  skill:
    '<svg viewBox="0 0 24 24" fill="#e2f1ff"><path d="M12 1.8 3.6 4.9v6.2c0 5.2 3.5 9.9 8.4 11.2 4.9-1.3 8.4-6 8.4-11.2V4.9L12 1.8z"/></svg>',
  power:
    '<svg viewBox="0 0 24 24" fill="#fff3cf"><path d="M12 1.6 14.6 8l6.8 1.3-5.2 4.7 1.4 6.8L12 17.2l-5.6 3.6 1.4-6.8L2.6 9.3 9.4 8z"/></svg>',
  aside: '<svg viewBox="0 0 24 24" fill="#d9ffe2"><path d="M20.5 3.5C11 3.5 3.5 11 3.5 20.5c9.5 0 17-7.5 17-17z"/></svg>',
} as const;
