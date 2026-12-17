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

  ricochet: artWrap('rgba(255,150,90,0.28)', '<path d="M22,58 L46,34 L58,46 L84,20" stroke="#ffd9c2" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="58" r="6" fill="#ffe9a8"/><circle cx="84" cy="20" r="7" fill="#fff1e8"/><circle cx="58" cy="46" r="3" fill="#ffb46a"/>'),
  hamstring: artWrap('rgba(255,110,90,0.28)', '<g transform="rotate(48 58 40)"><polygon points="58,8 64,20 63,50 53,50 52,20" fill="#ffe9d2"/><rect x="46" y="50" width="24" height="5" rx="2" fill="#e5bf62"/></g><path d="M78,22 L94,36 M78,42 L94,50" stroke="#ff8a70" stroke-width="3" stroke-linecap="round"/>'),
  opportunist: artWrap('rgba(255,190,90,0.28)', '<path d="M26,58 C40,38 60,40 72,20" stroke="#ffe9a8" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="74" cy="20" r="8" fill="#fff3cf"/><g transform="rotate(38 46 48)"><polygon points="46,26 52,36 51,58 41,58 40,36" fill="#fff1e8"/><rect x="36" y="58" width="20" height="4" rx="2" fill="#e5bf62"/></g>'),
  finisher: artWrap('rgba(255,80,80,0.32)', '<circle cx="60" cy="40" r="26" fill="none" stroke="#ff6a5c" stroke-width="3" stroke-dasharray="6 5"/><path d="M60,14 L66,34 L60,48 L54,34 Z" fill="#fff2c4"/><path d="M60,48 L66,64 L60,74 L54,64 Z" fill="#ff5c5c"/><path d="M24,54 L42,42 M96,54 L78,42" stroke="#ffd0c8" stroke-width="2.6" stroke-linecap="round"/>'),
  shieldbash: artWrap('rgba(255,170,90,0.28)', '<path d="M32,18 L62,27 L62,48 C62,62 49,70 32,75 C15,70 2,62 2,48 L2,27 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4" transform="translate(10 0)"/><path d="M68,12 L96,34 L84,36 L92,58" stroke="#ffd9a8" stroke-width="3.2" fill="none" stroke-linecap="round"/>'),
  barrage: artWrap('rgba(255,130,90,0.3)', '<g stroke="#ffe9d2" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M20,58 L50,26"/><path d="M34,66 L66,30"/><path d="M52,68 L84,30"/><path d="M70,66 L100,32"/></g><circle cx="60" cy="42" r="8" fill="#ffb46a" stroke="#fff1e8" stroke-width="2"/>'),
  lifedrinker: artWrap('rgba(220,50,80,0.3)', '<path d="M60,12 C70,28 76,38 76,48 a16,15 0 1 1 -32,0 C44,38 50,28 60,12 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M44,56 Q60,68 76,56" stroke="#ffe9a8" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="84" cy="30" r="4" fill="#ff9a8a"/>'),
  gambit: artWrap('rgba(200,50,60,0.3)', '<path d="M60,14 L62,44 L60,70 L58,44 Z" fill="#ffe9d2"/><path d="M42,64 L60,44 L78,64" stroke="#ff6a5c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="40" r="24" fill="none" stroke="#ffd0c8" stroke-width="2" stroke-dasharray="4 7"/>'),
  plaguedart: artWrap('rgba(150,240,140,0.24)', '<path d="M24,58 L68,24" stroke="#eaffd9" stroke-width="3" stroke-linecap="round"/><polygon points="68,24 78,16 74,30" fill="#eaffd9"/><circle cx="82" cy="40" r="8" fill="#7ed957" stroke="#d9ffb0" stroke-width="2"/><circle cx="70" cy="58" r="4" fill="#a8ef8a"/><circle cx="90" cy="60" r="3" fill="#b48ef0"/>'),
  wreckingball: artWrap('rgba(255,130,90,0.3)', '<path d="M22,30 L50,46" stroke="#8c98b3" stroke-width="4" stroke-linecap="round"/><circle cx="64" cy="48" r="22" fill="#55627d" stroke="#e9f0ff" stroke-width="2.6"/><path d="M50,42 L58,36 L70,46 L78,38 M52,58 L64,52 L74,62" stroke="#ffb46a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  riposte: artWrap('rgba(255,190,90,0.28)', '<path d="M28,62 C44,54 54,40 56,20" stroke="#ffd9a8" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="rotate(42 64 42)"><polygon points="64,12 70,24 69,52 59,52 58,24" fill="#fff7dc"/><rect x="52" y="52" width="24" height="5" rx="2" fill="#e5bf62"/></g><path d="M80,34 L98,26 M82,50 L100,52" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/>'),
  hemorrhage: artWrap('rgba(200,40,70,0.32)', '<path d="M60,12 C72,30 78,42 78,52 a18,16 0 1 1 -36,0 C42,42 48,30 60,12 Z" fill="#b81f36" stroke="#ffd9d2" stroke-width="2"/><path d="M46,58 Q60,48 74,58 M48,66 Q60,58 72,66" stroke="#ff6a5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  phalanx: artWrap('rgba(120,190,255,0.28)', '<path d="M18,20 L40,27 L40,48 C40,62 29,70 18,74 C7,70 -4,62 -4,48 L-4,27 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2" transform="translate(14 0)"/><path d="M58,20 L82,27 L82,48 C82,62 70,70 58,74 C46,70 34,62 34,48 L34,27 Z" fill="#74809a" stroke="#eef3fc" stroke-width="2"/><path d="M100,20 L122,27 L122,48 C122,62 111,70 100,74 C89,70 78,62 78,48 L78,27 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2"/>'),
  fortifyline: artWrap('rgba(120,190,255,0.24)', '<path d="M16,64 L16,40 L30,40 L30,30 L44,30 L44,40 L58,40 L58,22 L72,22 L72,40 L86,40 L86,34 L100,34 L100,64 Z" fill="#8c98b3" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/><path d="M28,50 L88,50" stroke="#b8f7ff" stroke-width="2" stroke-dasharray="4 4"/>'),
  reinforce: artWrap('rgba(120,190,255,0.28)', '<path d="M60,10 L90,21 L90,44 C90,61 76,71 60,76 C44,71 30,61 30,44 L30,21 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.6"/><path d="M60,26 L60,58 M44,42 L76,42" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round"/>'),
  cleanse: artWrap('rgba(120,220,255,0.28)', '<circle cx="60" cy="40" r="28" fill="rgba(180,240,255,0.18)" stroke="#b8f7ff" stroke-width="2.4"/><path d="M44,40 L54,50 L78,26" stroke="#eafffd" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M28,60 Q40,50 48,62 M82,48 Q92,38 98,50" stroke="#8fc6ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  siphonward: artWrap('rgba(150,200,255,0.26)', '<path d="M24,22 L48,30 L48,48 C48,60 37,68 24,72 C11,68 0,60 0,48 L0,30 Z" fill="#55627d" stroke="#cfe8ff" stroke-width="2" transform="translate(14 0)"/><path d="M66,34 C76,46 80,54 74,64 C68,72 56,68 56,58 C56,48 60,40 66,34 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M54,28 Q68,18 82,26" stroke="#b8f7ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  spikedward: artWrap('rgba(120,255,170,0.22)', '<path d="M60,10 L88,21 L88,43 C88,59 75,68 60,73 C45,68 32,59 32,43 L32,21 Z" fill="#6b8aa5" stroke="#eef3fc" stroke-width="2.4"/><g fill="#d2ffd9"><polygon points="60,4 66,20 54,20"/><polygon points="90,34 76,38 84,50"/><polygon points="30,34 44,38 36,50"/><polygon points="60,78 54,62 66,62"/></g>'),
  capacitor: artWrap('rgba(120,240,230,0.26)', '<rect x="38" y="20" width="44" height="42" rx="8" fill="#39406b" stroke="#8ff0e4" stroke-width="2.4"/><path d="M68,24 L52,44 L62,44 L54,62 L76,38 L64,38 Z" fill="#ffe9a8"/><path d="M26,32 L18,32 M94,32 L102,32 M26,50 L18,50 M94,50 L102,50" stroke="#5fe0d0" stroke-width="3" stroke-linecap="round"/>'),
  bloodpact: artWrap('rgba(220,40,70,0.32)', '<path d="M60,12 C72,30 78,40 78,50 a18,16 0 1 1 -36,0 C42,40 48,30 60,12 Z" fill="#c92038" stroke="#ffd9d2" stroke-width="2.2"/><path d="M60,28 L60,62 M44,46 L76,46" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round"/><circle cx="82" cy="22" r="4" fill="#ff9a8a"/>'),
  bulwarkdoctrine: artWrap('rgba(255,210,110,0.26)', '<path d="M60,10 L90,21 L90,44 C90,61 76,71 60,76 C44,71 30,61 30,44 L30,21 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2.6"/><path d="M42,44 L54,42 L60,34 L66,42 L78,44 L66,50 L60,58 L54,50 Z" fill="#fff7dc"/>'),
  glasscannon: artWrap('rgba(255,90,120,0.3)', '<path d="M32,60 L60,16 L88,60 Z" fill="rgba(180,240,255,0.4)" stroke="#eafffd" stroke-width="2.4" stroke-linejoin="round"/><path d="M60,16 L60,60 M44,42 L76,42" stroke="#8ff0e4" stroke-width="2"/><path d="M78,16 L84,26 M86,26 L94,32" stroke="#ffd0c8" stroke-width="2.4" stroke-linecap="round"/>'),
  ironskin: artWrap('rgba(255,220,120,0.26)', '<path d="M60,10 L88,21 L88,43 C88,59 75,69 60,74 C45,69 32,59 32,43 L32,21 Z" fill="#6b738f" stroke="#ffe9a8" stroke-width="2.6"/><path d="M42,32 L78,32 M48,50 L72,50 M60,22 L60,64" stroke="#ffd76a" stroke-width="2.2" stroke-linecap="round"/>'),
  wellspring: artWrap('rgba(120,240,170,0.24)', '<ellipse cx="60" cy="62" rx="30" ry="8" fill="#2f6b57" stroke="#a8efc2" stroke-width="2"/><path d="M60,58 C60,44 54,36 60,20 M72,56 C72,46 68,40 72,30" stroke="#8ff0c2" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="46" cy="44" r="3" fill="#d2ffe6"/>'),
  lingeringfog: artWrap('rgba(150,140,220,0.28)', '<path d="M22,36 Q36,22 54,34 Q70,22 86,34 Q96,38 92,46 Q48,52 22,44 Z" fill="rgba(210,200,255,0.6)" stroke="#e2dcff" stroke-width="1.6"/><path d="M30,58 Q46,50 60,58 Q76,64 90,56" stroke="#b4a8ef" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38,68 Q52,62 68,68" stroke="#d6bcff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  huntersmark: artWrap('rgba(255,200,110,0.26)', '<circle cx="60" cy="40" r="24" fill="none" stroke="#ffe9a8" stroke-width="3"/><path d="M60,16 L60,64 M36,40 L84,40" stroke="#ffd9a8" stroke-width="2.4" stroke-linecap="round"/><circle cx="60" cy="40" r="8" fill="#ff7a66" stroke="#fff1e8" stroke-width="1.6"/><path d="M30,64 L90,16" stroke="#ffd0c8" stroke-width="2" opacity="0.6"/>'),
  rampartrite: artWrap('rgba(120,200,255,0.24)', '<path d="M20,64 L20,42 L32,42 L32,32 L44,32 L44,42 L56,42 L56,26 L68,26 L68,42 L80,42 L80,34 L92,34 L92,64 Z" fill="#74809a" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="20" r="7" fill="#b8f7ff" stroke="#eafffd" stroke-width="1.6"/>'),
  sharedpyre: artWrap('rgba(255,140,90,0.3)', '<path d="M44,64 C30,52 38,40 46,30 C48,42 54,42 56,20 C68,36 76,50 66,62 C60,70 50,70 44,64 Z" fill="#ff8a3d" stroke="#fff1c4" stroke-width="2"/><path d="M86,64 C76,56 82,46 88,40 C90,48 94,48 96,34 C104,46 108,56 102,64 C98,70 90,70 86,64 Z" fill="#ffb46a" stroke="#fff1c4" stroke-width="2" opacity="0.85"/>'),
  timebomb: artWrap('rgba(255,170,90,0.3)', '<circle cx="60" cy="46" r="21" fill="#39406b" stroke="#ffd9a8" stroke-width="2.6"/><rect x="52" y="20" width="16" height="7" rx="2" fill="#8c98b3"/><path d="M66,22 Q78,10 88,18" stroke="#ffd9a8" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="90" cy="16" r="4" fill="#ffe9a8"/><path d="M60,46 L60,34 M60,46 L70,50" stroke="#ffe9a8" stroke-width="3" stroke-linecap="round"/>'),
  adrenaline: artWrap('rgba(120,240,230,0.26)', '<path d="M60,12 L44,42 L58,42 L52,70 L76,34 L62,34 Z" fill="#ffe9a8" stroke="#8ff0e4" stroke-width="2"/><path d="M24,54 L36,40 M96,54 L84,40" stroke="#5fe0d0" stroke-width="2.6" stroke-linecap="round"/>'),
  flashward: artWrap('rgba(120,240,230,0.26)', '<path d="M60,12 L86,22 L86,44 C86,60 74,69 60,74 C46,69 34,60 34,44 L34,22 Z" fill="#5fb8c9" stroke="#eafffd" stroke-width="2.4"/><path d="M60,26 L66,38 L60,52 L54,38 Z" fill="#fff7dc"/><path d="M22,34 L32,34 M88,34 L98,34" stroke="#8ff0e4" stroke-width="2.6" stroke-linecap="round"/>'),
  taunt: artWrap('rgba(180,140,255,0.28)', '<circle cx="60" cy="38" r="25" fill="rgba(90,60,160,0.5)" stroke="#d6bcff" stroke-width="2.4"/><path d="M46,42 L60,26 L74,42" stroke="#ffb3a3" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M44,58 Q60,66 76,58" stroke="#d6bcff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  focus: artWrap('rgba(255,190,90,0.28)', '<circle cx="60" cy="40" r="28" fill="none" stroke="#ffe9a8" stroke-width="2.6"/><circle cx="60" cy="40" r="16" fill="rgba(255,220,120,0.28)" stroke="#ffd9a8" stroke-width="2.4"/><circle cx="60" cy="40" r="6" fill="#fff7dc"/><path d="M60,4 L60,16 M60,64 L60,76 M24,40 L36,40 M84,40 L96,40" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/>'),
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
  ricochet: 'Deal <b>3</b> damage.<br><b>+3</b> per ward you have (max <b>+9</b>).',
  hamstring: 'Deal <b>4</b> damage.<br>Apply <b>2 Weak</b>.',
  opportunist: 'Deal <b>5</b> damage.<br><b>+5</b> if enemy is Weak.',
  finisher: 'Deal <b>8</b> damage.<br><b>+8</b> if enemy at <b>10 HP</b> or less.',
  shieldbash: 'Deal your oldest ward’s Block<br>(max <b>8</b>). Ward stays.',
  barrage: 'Deal <b>3</b> damage <b>4 times</b>.',
  lifedrinker: 'Deal <b>4</b> damage.<br>Heal half the HP damage dealt.',
  gambit: 'Deal <b>12</b> damage.<br>Lose <b>4 HP</b>.',
  plaguedart: 'Deal <b>2</b> damage.<br>Poison <b>2</b> x <b>2 rounds</b>.',
  wreckingball: 'Deal <b>6</b> damage.<br>Deals <b>double</b> to wards.',
  riposte: 'Deal <b>3</b> damage.<br><b>+4</b> if foe hit you last turn.',
  hemorrhage: 'Deal <b>3</b> damage.<br>Curse: <b>4</b> x <b>3 rounds</b>.',
  phalanx: 'Leave two <b>4</b> Block wards.',
  fortifyline: 'Leave a <b>3</b> Block ward.<br><b>+2</b> per ward (max <b>9</b>).',
  reinforce: 'Add <b>+4 Block</b> to your<br>oldest ward.',
  cleanse: 'Remove Weak & Vulnerable.<br>Leave a <b>3</b> Block ward.',
  siphonward: 'Shatter enemy newest ward.<br>Heal <b>3 HP</b>.',
  spikedward: 'Leave a <b>4</b> Block ward.<br>When shattered: deal <b>4</b>.',
  capacitor: 'Next turn, gain <b>3</b> bonus Energy.',
  bloodpact: 'At your turn start: lose <b>2 HP</b>,<br>gain <b>1 Strength</b>.',
  bulwarkdoctrine: 'Every ward you leave has<br><b>+1 Block</b> for the duel.',
  glasscannon: 'Gain <b>4 Strength</b>.<br>Become Vulnerable for <b>3 turns</b>.',
  ironskin: 'At your turn start,<br>leave a <b>2</b> Block ward.',
  wellspring: 'Gain <b>+1 Energy</b> at your<br>turn start for <b>2 rounds</b>.',
  lingeringfog: '<b>1 Weak</b> to enemy at their<br>turn start for <b>3 rounds</b>.',
  huntersmark: '<b>1 Vulnerable</b> to enemy at<br>your turn start for <b>2 rounds</b>.',
  rampartrite: 'At your turn start, leave a<br><b>3</b> Block ward for <b>2 rounds</b>.',
  sharedpyre: 'At turn start, deal <b>2</b> to enemy<br>and you for <b>3 rounds</b>.',
  timebomb: 'After <b>3 rounds</b>, deal <b>15</b><br>damage to the enemy.',
  adrenaline: 'Lose <b>2 HP</b>.<br>Draw <b>2 cards</b>.',
  flashward: 'Leave a <b>2</b> Block ward.<br>Draw a card.',
  taunt: 'Apply <b>1 Vulnerable</b>.<br>Draw a card.',
  focus: 'Next attack this turn<br>deals <b>+3 damage</b>.<br>Draw a card.',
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
  ricochet: { icon: 'sword', value: 3 },
  hamstring: { icon: 'sword', value: 4 },
  opportunist: { icon: 'sword', value: 5 },
  finisher: { icon: 'sword', value: 8 },
  shieldbash: { icon: 'sword', value: 8 },
  barrage: { icon: 'sword', value: 3 },
  lifedrinker: { icon: 'drop', value: 4 },
  gambit: { icon: 'sword', value: 12 },
  plaguedart: { icon: 'drop', value: 2 },
  wreckingball: { icon: 'sword', value: 6 },
  riposte: { icon: 'sword', value: 3 },
  hemorrhage: { icon: 'flame', value: 4 },
  phalanx: { icon: 'shield', value: 4 },
  fortifyline: { icon: 'shield', value: 3 },
  reinforce: { icon: 'shield', value: 4 },
  cleanse: { icon: 'shield', value: 3 },
  siphonward: { icon: 'heart', value: 3 },
  spikedward: { icon: 'thorn', value: 4 },
  capacitor: { icon: 'bolt', value: 3 },
  bloodpact: { icon: 'star', value: 1 },
  bulwarkdoctrine: { icon: 'shield', value: 1 },
  glasscannon: { icon: 'star', value: 4 },
  ironskin: { icon: 'shield', value: 2 },
  wellspring: { icon: 'bolt', value: 1 },
  lingeringfog: { icon: 'bolt', value: 1 },
  huntersmark: { icon: 'bolt', value: 1 },
  rampartrite: { icon: 'shield', value: 3 },
  sharedpyre: { icon: 'flame', value: 2 },
  timebomb: { icon: 'flame', value: 15 },
  adrenaline: { icon: 'cards', value: 2 },
  flashward: { icon: 'shield', value: 2 },
  taunt: { icon: 'bolt', value: 1 },
  focus: { icon: 'sword', value: 3 },
};

export const PILL_ICON_SVG: Record<PillIcon, string> = {
  sword: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
  shield:
    '<svg viewBox="4 2 16 20" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  flame:
    '<svg viewBox="4 2 16 20" fill="currentColor"><path d="M12.6 2c.4 3.2 3 5.2 4.9 7.9 1.3 1.9 2.1 3.9 2.1 6.1 0 3.6-3.2 6-7.6 6s-7.6-2.4-7.6-6c0-2.2 1-4.2 2.6-5.8.1 1.6.7 2.8 1.8 3.6.5-4.2 1.7-8.1 3.8-11.8z"/></svg>',
  drop: '<svg viewBox="5 2 14 20" fill="currentColor"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
  leaf: '<svg viewBox="4 4 16 16" fill="currentColor"><path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM6.5 17.5C9 11 13 7.5 18 5.5 15.5 11 12 15 6.5 17.5z"/></svg>',
  heart: '<svg viewBox="3 4 18 17" fill="currentColor"><path d="M12 21C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4 7.9 4c1.7 0 3.2.9 4.1 2.3C12.9 4.9 14.4 4 16.1 4 18.8 4 21 6.4 21 9.3c0 4-4 7.2-9 11.7z"/></svg>',
  star: '<svg viewBox="3 2 18 16" fill="currentColor"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  bolt: '<svg viewBox="4 2 15 20" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  cards: '<svg viewBox="1.5 2 19.5 20" fill="currentColor"><rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-12 8 13)"/><rect x="9" y="3" width="11" height="15" rx="2" transform="rotate(8 14 10)" opacity=".85"/></svg>',
  thorn: '<svg viewBox="3 8 18 12" fill="currentColor"><path d="M4 20Q12 12 20 20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 14l-2-6 6 3zM16 14l2-6-6 3z"/></svg>',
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
