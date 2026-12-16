import type { CardId, CardType } from '../shared/types';

/** Static inline SVG art and presentation constants for cards (no image assets). */

function artWrap(bg: string, inner: string): string {
  return `<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\"><circle cx=\"60\" cy=\"40\" r=\"33\" fill=\"${bg}\"/>${inner}</svg>`;
}
function swordArt(bg: string, c1: string, c2: string, rot = 42): string {
  return artWrap(bg, `<g transform=\"rotate(${rot} 62 40)\"><polygon points=\"62,4 69,16 68,54 56,54 55,16\" fill=\"${c1}\"/><polygon points=\"62,4 69,16 68,54 62,54\" fill=\"${c2}\"/><rect x=\"48\" y=\"54\" width=\"28\" height=\"5\" rx=\"2.5\" fill=\"#e5bf62\"/><rect x=\"59\" y=\"59\" width=\"6\" height=\"12\" rx=\"1\" fill=\"#634522\"/></g>`);
}
function shieldArt(bg: string, fill: string, fill2: string, gem = '#ffe5a0'): string {
  return artWrap(bg, `<path d=\"M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z\" fill=\"${fill}\" stroke=\"#eef3fc\" stroke-width=\"2.8\" stroke-linejoin=\"round\"/><path d=\"M60,8 L90,19 L90,42 C90,59 76,69 60,74 Z\" fill=\"${fill2}\"/><path d=\"M60,26 L66,36 L60,50 L54,36 Z\" fill=\"${gem}\"/>`);
}
function flameArt(bg: string, core: string, tip: string): string {
  return artWrap(bg, `<path d=\"M60,6 C72,22 78,34 72,50 C68,62 52,64 46,52 C40,40 48,30 54,24 C53,32 56,36 58,38 C58,28 59,16 60,6 Z\" fill=\"${core}\" stroke=\"${tip}\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"50\" r=\"7\" fill=\"${tip}\"/>`);
}
function starArt(bg: string, fill: string, r = 4): string {
  const pt = (cx: number, cy: number, s: number) => `M${cx},${cy - s} l${s * 0.28},${s * 0.72} l${s * 0.72},${s * 0.28} l-${s * 0.72},${s * 0.28} l-${s * 0.28},${s * 0.72} l-${s * 0.28},-${s * 0.72} l-${s * 0.72},-${s * 0.28} l${s * 0.72},-${s * 0.28} Z`;
  return artWrap(bg, `<path d=\"${pt(60, 40, 26)}\" fill=\"${fill}\" stroke=\"#fff3cf\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"40\" r=\"${r}\" fill=\"#291b04\"/>`);
}
function thornArt(bg: string): string {
  return artWrap(bg, `<path d=\"M20,64 Q60,44 100,64\" stroke=\"#7fe0a0\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M34,56 L28,34 L46,46 Z\" fill=\"#d2ffd9\"/><path d=\"M60,50 L60,22 L76,38 Z\" fill=\"#8fe3a0\"/><path d=\"M86,56 L92,34 L74,46 Z\" fill=\"#d2ffd9\"/>`);
}
function echoArt(bg: string): string {
  return artWrap(bg, `<path d=\"M92,20 a34,34 0 1 0 8,30\" stroke=\"#b48ef0\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><polygon points=\"92,8 100,22 84,24\" fill=\"#d6bcff\"/><text x=\"60\" y=\"50\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"bold\" fill=\"#eafff0\">x2</text>`);
}
function bannerArt(bg: string): string {
  return artWrap(bg, `<rect x=\"34\" y=\"8\" width=\"5\" height=\"64\" fill=\"#634522\"/><polygon points=\"39,10 92,18 92,40 39,32\" fill=\"#c94044\" stroke=\"#ffd9d2\" stroke-width=\"1.6\"/><path d=\"M66,20 l2,5 5,1 -4,3 1,5 -4,-3 -4,3 1,-5 -4,-3 5,-1 Z\" fill=\"#ffe9a8\"/>`);
}
function heartArt(bg: string, fill: string): string {
  return artWrap(bg, `<path d=\"M60,68 C34,48 26,34 34,22 C42,12 56,16 60,28 C64,16 78,12 86,22 C94,34 86,48 60,68 Z\" fill=\"${fill}\" stroke=\"#ffd9d2\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M48,32 l4,4 M72,32 l-4,4\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/>`);
}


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

  cleave: swordArt('rgba(255,130,90,0.28)', '#ffe9d2', '#d98a6a', 62),
  executioner: artWrap('rgba(255,90,90,0.3)', '<path d="M60,4 L66,26 L60,40 L54,26 Z" fill="#fff2c4"/><path d="M60,40 L66,58 L60,76 L54,58 Z" fill="#ff5c5c"/><g stroke="#ffd0c8" stroke-width="2.4" stroke-linecap="round"><path d="M18,64 L44,36"/><path d="M102,64 L76,36"/></g>'),
  flurry: artWrap('rgba(255,190,90,0.26)', '<path d="M20,58 L50,26 M32,66 L64,30 M14,44 L38,20" stroke="#ffd0c8" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M82,54 L102,26 M88,64 L104,40" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="60" cy="40" r="10" fill="#fff1e8" stroke="#e5bf62" stroke-width="2"/>'),
  lunge: swordArt('rgba(255,160,90,0.3)', '#ffffff', '#e8b08a', 78),
  bloodletting: artWrap('rgba(220,40,60,0.3)', '<path d="M60,10 C72,28 78,38 78,50 a18,16 0 1 1 -36,0 C42,38 48,28 60,10 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M52,52 q8,8 16,0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  venomstrike: artWrap('rgba(150,240,140,0.24)', '<g transform="rotate(42 52 40)"><polygon points="52,8 58,18 57,48 47,48 46,18" fill="#eaffd9"/><rect x="40" y="48" width="24" height="5" rx="2.5" fill="#c8a24a"/></g><path d="M78,14 C88,30 90,44 84,58 C80,66 70,64 70,54 C70,40 74,26 78,14 Z" fill="#7ed957" stroke="#d9ffb0" stroke-width="2"/>'),
  doomstrike: artWrap('rgba(180,120,255,0.28)', '<g transform="rotate(42 54 40)"><polygon points="54,8 60,18 59,48 49,48 48,18" fill="#3a2b55" stroke="#d6bcff" stroke-width="1.6"/><rect x="42" y="48" width="24" height="5" rx="2.5" fill="#8a6fd6"/></g><circle cx="86" cy="26" r="11" fill="#241a3d" stroke="#b48ef0" stroke-width="2"/><path d="M82,22 l8,8 M90,22 l-8,8" stroke="#b48ef0" stroke-width="2" stroke-linecap="round"/>'),
  sabotage: artWrap('rgba(140,220,255,0.22)', '<path d="M24,52 L52,28 L60,36 L36,62 Z" fill="#8e9ab1"/><path d="M52,28 L84,16 L88,30 L62,42 Z" fill="#39406b" stroke="#b8f7ff" stroke-width="1.6"/><circle cx="34" cy="30" r="4" fill="#b8f7ff"/><circle cx="88" cy="56" r="4" fill="#b8f7ff"/>'),
  ruin: artWrap('rgba(255,120,90,0.3)', '<path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z" fill="#5a3a36" stroke="#ffd9d2" stroke-width="2.4"/><path d="M38,26 L54,40 L46,60 M62,18 L70,34 L84,30 M58,42 L74,58" stroke="#ff8a70" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  bulwark: shieldArt('rgba(120,190,255,0.25)', '#9aa6bd', '#74809a'),
  barricade: shieldArt('rgba(120,190,255,0.3)', '#7d8aa5', '#55627d', '#b8f7ff'),
  tonic: heartArt('rgba(255,140,170,0.28)', '#ff7d9c'),
  hearthfire: flameArt('rgba(255,170,90,0.28)', '#ff8a3d', '#ffd9a8'),
  pilfer: artWrap('rgba(180,140,255,0.26)', '<path d="M30,58 Q60,18 90,58" stroke="#d6bcff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 7"/><polygon points="86,50 96,60 82,62" fill="#d6bcff"/><rect x="24" y="24" width="30" height="38" rx="4" fill="#39406b" stroke="#b48ef0" stroke-width="2" transform="rotate(-8 39 43)"/><rect x="66" y="24" width="30" height="38" rx="4" fill="#f0cf78" stroke="#fff3cf" stroke-width="2" transform="rotate(8 81 43)"/>'),
  mirrorward: artWrap('rgba(150,200,255,0.26)', '<path d="M44,14 L74,24 L74,44 C74,58 60,66 44,70 C28,66 14,58 14,44 L14,24 Z" fill="#8fc6ff" stroke="#eef3fc" stroke-width="2" opacity="0.95"/><path d="M76,10 L102,20 L102,38 C102,50 90,57 76,60 C62,57 50,50 50,38 L50,20 Z" fill="#3a6fd6" stroke="#cfe8ff" stroke-width="2" opacity="0.85"/>'),
  rally: artWrap('rgba(255,220,120,0.28)', '<path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2.4"/><polygon points="60,30 66,40 60,54 54,40" fill="#fff7dc"/><path d="M96,18 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#ffe9a8"/>'),
  sap: artWrap('rgba(180,140,255,0.26)', '<circle cx="60" cy="40" r="26" fill="#4a2b7a" stroke="#d6bcff" stroke-width="2"/><path d="M44,52 L60,30 L76,52" stroke="#b8f7ff" stroke-width="3" fill="none" stroke-linecap="round"/><text x="60" y="68" text-anchor="middle" font-size="11" fill="#d6bcff" font-weight="bold">WEAK</text>'),
  juggernaut: starArt('rgba(255,220,120,0.34)', '#f0cf78', 7),
  whetstone: artWrap('rgba(255,230,160,0.3)', '<rect x="38" y="30" width="44" height="20" rx="6" fill="#8c98b3" stroke="#e9f0ff" stroke-width="2" transform="rotate(-14 60 40)"/><g fill="#fff3c4"><path d="M84,16 l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8 Z"/><path d="M28,58 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/></g>'),
  frenzy: flameArt('rgba(255,90,60,0.32)', '#e5384d', '#ffd9a8'),
  embercurse: flameArt('rgba(180,120,255,0.3)', '#7a3df0', '#d6bcff'),
  thornbond: thornArt('rgba(120,255,170,0.24)'),
  warbanner: bannerArt('rgba(255,220,120,0.28)'),
  echo: echoArt('rgba(180,140,255,0.28)'),

};


export const CARD_DESC_HTML: Record<CardId, string> = {
  strike: 'Deal <b>6</b> damage.',
  sunder: 'Deal <b>8</b> damage.<br>Apply <b>2 Vulnerable</b>.',
  defend: 'Leave a <b>5</b> Block ward on the table.',
  sharpen: 'Gain <b>2 Strength</b> for the rest of the duel.',
  venom: 'Poison <b>2 rounds</b>.<br><b>2</b> damage at their turn start.',
  regrowth: 'Heal <b>2 HP</b> at your turn start for <b>3 rounds</b>.',
  cleave: 'Deal <b>4</b> damage.<br>Shatter enemy oldest ward.',
  executioner: 'Deal <b>14</b> damage.<br><b>+10</b> if enemy Vulnerable.',
  flurry: 'Deal <b>2</b> damage <b>3 times</b>.',
  lunge: 'Deal <b>9</b> damage.<br>You: <b>2 Vulnerable</b>.',
  bloodletting: 'Lose <b>3 HP</b>.<br><b>+2 Energy</b>, draw a card.',
  venomstrike: 'Deal <b>5</b> damage.<br>Poison <b>3</b> x <b>2 rounds</b>.',
  doomstrike: 'Deal <b>4</b> damage.<br>Curse: <b>3</b> x <b>2 rounds</b>.',
  sabotage: 'Deal <b>3</b> damage.<br><b>1 Weak, 1 Vulnerable</b>.',
  ruin: 'Deal <b>5</b> damage.<br>Shatter <b>ALL</b> enemy wards.',
  bulwark: 'Leave a <b>3</b> Block ward.',
  barricade: 'Leave a <b>9</b> Block ward.',
  tonic: 'Heal <b>5 HP</b>.<br>Remove your Vulnerable.',
  hearthfire: 'Heal <b>3 HP</b>.<br><b>4</b> Block ward.',
  pilfer: 'Steal enemy <b>oldest ward</b>.',
  mirrorward: 'Duplicate your <b>newest ward</b>.',
  rally: '<b>+1 Strength</b>.<br><b>3</b> Block ward.',
  sap: 'Apply <b>2 Weak</b>.<br>Draw a card.',
  juggernaut: 'Gain <b>3 Strength</b>.',
  whetstone: 'Gain <b>1 Strength</b>.<br>Draw a card.',
  frenzy: 'Gain <b>2 Strength</b>.<br>You: <b>1 Vulnerable</b>.',
  embercurse: 'Curse: <b>-2 HP</b> x3 rounds.<br><b>+1 Energy</b> / turn.',
  thornbond: 'Thorns <b>3 rounds</b>.<br>Attackers lose <b>1 HP</b>.',
  warbanner: '<b>+1 Strength</b> at turn start<br>for <b>2 rounds</b>.',
  echo: 'Repeat your <b>last aside</b><br>effect fresh.',
};

export type PillIcon = 'sword' | 'shield' | 'flame' | 'drop' | 'leaf' | 'heart' | 'star' | 'bolt' | 'cards' | 'thorn';

export const PILL_INFO: Record<CardId, { icon: PillIcon; value: number }> = {
  strike: { icon: 'sword', value: 6 },
  sunder: { icon: 'sword', value: 8 },
  defend: { icon: 'shield', value: 5 },
  sharpen: { icon: 'flame', value: 2 },
  venom: { icon: 'drop', value: 2 },
  regrowth: { icon: 'leaf', value: 2 },
  cleave: { icon: 'sword', value: 4 },
  executioner: { icon: 'sword', value: 14 },
  flurry: { icon: 'sword', value: 2 },
  lunge: { icon: 'bolt', value: 9 },
  bloodletting: { icon: 'drop', value: 3 },
  venomstrike: { icon: 'drop', value: 5 },
  doomstrike: { icon: 'flame', value: 4 },
  sabotage: { icon: 'bolt', value: 3 },
  ruin: { icon: 'flame', value: 5 },
  bulwark: { icon: 'shield', value: 3 },
  barricade: { icon: 'shield', value: 9 },
  tonic: { icon: 'heart', value: 5 },
  hearthfire: { icon: 'heart', value: 3 },
  pilfer: { icon: 'shield', value: 0 },
  mirrorward: { icon: 'shield', value: 0 },
  rally: { icon: 'star', value: 1 },
  sap: { icon: 'bolt', value: 2 },
  juggernaut: { icon: 'star', value: 3 },
  whetstone: { icon: 'star', value: 1 },
  frenzy: { icon: 'flame', value: 2 },
  embercurse: { icon: 'flame', value: 2 },
  thornbond: { icon: 'thorn', value: 1 },
  warbanner: { icon: 'star', value: 1 },
  echo: { icon: 'cards', value: 0 },
};

export const PILL_ICON_SVG: Record<PillIcon, string> = {
  sword: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
  shield:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  flame:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM6.5 17.5C9 11 13 7.5 18 5.5 15.5 11 12 15 6.5 17.5z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4 7.9 4c1.7 0 3.2.9 4.1 2.3C12.9 4.9 14.4 4 16.1 4 18.8 4 21 6.4 21 9.3c0 4-4 7.2-9 11.7z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  cards: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-12 8 13)"/><rect x="9" y="3" width="11" height="15" rx="2" transform="rotate(8 14 10)" opacity=".85"/></svg>',
  thorn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20Q12 12 20 20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 14l-2-6 6 3zM16 14l2-6-6 3z"/></svg>',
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

export const LOG_ICON_SVG = {
  attack: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
  skill:
    '<svg viewBox="0 0 24 24" fill="#e2f1ff"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  power:
    '<svg viewBox="0 0 24 24" fill="#fff3cf"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  aside:
    '<svg viewBox="0 0 24 24" fill="#d9ffe2"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
} as const;
