import type { CardId, CardType } from '../shared/types';

/** Static inline SVG art and presentation constants for cards (no image assets). */

export const CARD_ART: Record<CardId, string> = {
  strike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="42" r="32" fill="rgba(255,130,90,0.28)"/>
    <path d="M16,62 L48,30 M24,70 L62,32 M12,50 L36,26" stroke="#ffd0c8" stroke-width="2.4" stroke-linecap="round" opacity="0.5" fill="none"/>
    <g transform="rotate(42 62 40)">
      <polygon points="62,4 69,16 68,54 56,54 55,16" fill="#fff1e8"/>
      <polygon points="62,4 69,16 68,54 62,54" fill="#e3a79a"/>
      <rect x="48" y="54" width="28" height="5" rx="2.5" fill="#e5bf62"/>
      <rect x="59" y="59" width="6" height="12" rx="1" fill="#634522"/>
      <circle cx="62" cy="73" r="4" fill="#e5bf62"/>
    </g>
  </svg>`,
  sunder: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="36" fill="rgba(255,190,90,0.26)"/>
    <g transform="translate(-8 4) rotate(-9 56 40)">
      <path d="M56,10 L28,20 L28,40 C28,56 41,66 56,71 Z" fill="#a7b3c9" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M56,18 L36,25 L36,40 C36,51 45,58 56,62 Z" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"/>
    </g>
    <g transform="translate(9 5) rotate(10 64 40)">
      <path d="M64,10 L92,20 L92,40 C92,56 79,66 64,71 Z" fill="#8e9ab1" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M64,18 L84,25 L84,40 C84,51 75,58 64,62 Z" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"/>
    </g>
    <path d="M60,2 L65,22 L60,36 L55,22 Z" fill="#fff2c4"/>
    <path d="M60,36 L64,52 L60,78 L56,52 Z" fill="#ffc65c"/>
    <polygon points="24,58 30,56 27,63" fill="#dfe6f5"/>
    <polygon points="92,52 99,56 93,60" fill="#c9d3e8"/>
    <polygon points="78,66 85,68 81,74" fill="#dfe6f5"/>
  </svg>`,
  defend: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="32" fill="rgba(120,190,255,0.25)"/>
    <path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 Z" fill="#74809a"/>
    <path d="M60,16 L82,24.5 L82,42 C82,54 72,62 60,66.5 C48,62 38,54 38,42 L38,24.5 Z" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>
    <path d="M60,26 L66,36 L60,50 L54,36 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.2"/>
  </svg>`,
  sharpen: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="58" cy="38" r="32" fill="rgba(255,220,120,0.3)"/>
    <path d="M22,68 Q42,58 58,64 L42,74 Z" fill="#8c98b3" stroke="#e9f0ff" stroke-width="1.8" stroke-linejoin="round"/>
    <g transform="rotate(-38 62 40)">
      <polygon points="45,58 73,50 79,54 47,64" fill="#ffe9a8" opacity="0.55"/>
      <polygon points="62,2 69,14 68,56 56,56 55,14" fill="#fffbe8"/>
      <polygon points="62,2 69,14 68,56 62,56" fill="#e9c97a"/>
      <rect x="46" y="56" width="32" height="6" rx="3" fill="#f0cd78" stroke="#8a6a2a" stroke-width="1"/>
      <rect x="59" y="62" width="6" height="13" rx="1.5" fill="#6b4a1f"/>
      <circle cx="62" cy="76" r="4.5" fill="#f0cd78"/>
    </g>
    <g fill="#fff3c4">
      <path d="M24,24 l2.2,5.8 5.8,2.2 -5.8,2.2 -2.2,5.8 -2.2-5.8 -5.8-2.2 5.8-2.2z"/>
      <path d="M97,18 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6-4.2 -4.2-1.6 4.2-1.6z" opacity=".9"/>
      <circle cx="92" cy="52" r="2"/><circle cx="100" cy="58" r="1.5"/><circle cx="30" cy="46" r="1.8"/>
    </g>
  </svg>`,
  venom: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(150,240,140,0.22)"/>
    <path d="M52,12 h16 l-3,14 h-10 Z" fill="#c8a24a" stroke="#f3dfa0" stroke-width="1.6"/>
    <rect x="50" y="7" width="20" height="6" rx="2" fill="#8a6a2a"/>
    <path d="M55,26 C44,42 40,50 40,58 a20,16 0 0 0 40,0 C80,50 76,42 65,26 Z" fill="#7ed957" stroke="#d9ffb0" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M55,26 C48,38 45,46 45,54 a15,12 0 0 0 15,12 Z" fill="#a8ef8a" opacity="0.7"/>
    <circle cx="54" cy="54" r="4" fill="#eaffd9"/><circle cx="66" cy="62" r="2.6" fill="#eaffd9"/><circle cx="60" cy="46" r="2" fill="#eaffd9"/>
    <path d="M28,20 q4,8 0,14 M84,16 q5,9 1,16" stroke="#b48ef0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="52" r="2.4" fill="#b48ef0"/><circle cx="30" cy="58" r="2" fill="#b48ef0"/>
  </svg>`,
  regrowth: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,170,0.2)"/>
    <path d="M60,70 C60,52 60,42 60,32" stroke="#8ef0a8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M60,44 C48,40 40,30 40,20 C52,22 60,32 60,44 Z" fill="#6fce7e" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,38 C72,34 80,24 80,14 C68,16 60,26 60,38 Z" fill="#8fe3a0" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,24 C56,16 58,10 60,6 C62,10 64,16 60,24 Z" fill="#c9ffd2"/>
    <path d="M38,68 Q60,58 82,68" stroke="#5da86a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g fill="#ffe9f4"><circle cx="34" cy="30" r="2"/><circle cx="88" cy="36" r="2.2"/><circle cx="82" cy="58" r="1.8"/><circle cx="36" cy="56" r="1.8"/></g>
  </svg>`,
};

export const CARD_DESC_HTML: Record<CardId, string> = {
  strike: 'Deal <b>6</b> damage.',
  sunder: 'Deal <b>8</b> damage.<br>Apply <b>2 Vulnerable</b>.',
  defend: 'Leave a <b>5</b> Block ward on the table.',
  sharpen: 'Gain <b>2 Strength</b> for the rest of the duel.',
  venom: 'Poison the enemy for <b>2 rounds</b>.<br><b>2</b> damage at their turn start.',
  regrowth: 'Heal <b>2 HP</b> at your turn start for <b>3 rounds</b>.',
};

export type PillIcon = 'sword' | 'shield' | 'flame' | 'drop' | 'leaf';

export const PILL_INFO: Record<CardId, { icon: PillIcon; value: number }> = {
  strike: { icon: 'sword', value: 6 },
  sunder: { icon: 'sword', value: 8 },
  defend: { icon: 'shield', value: 5 },
  sharpen: { icon: 'flame', value: 2 },
  venom: { icon: 'drop', value: 2 },
  regrowth: { icon: 'leaf', value: 2 },
};

export const PILL_ICON_SVG: Record<PillIcon, string> = {
  sword: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
  shield:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  flame:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM6.5 17.5C9 11 13 7.5 18 5.5 15.5 11 12 15 6.5 17.5z"/></svg>',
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
};

export const LOG_ICON_SVG = {
  attack: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
  skill:
    '<svg viewBox="0 0 24 24" fill="#e2f1ff"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  power:
    '<svg viewBox="0 0 24 24" fill="#fff3cf"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  aside:
    '<svg viewBox="0 0 24 24" fill="#d9ffe2"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
} as const;
