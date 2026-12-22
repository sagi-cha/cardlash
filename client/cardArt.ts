import { CARDS } from '../shared/cards';
import type { CardId, CardType } from '../shared/types';

/** Static inline SVG art and presentation constants for cards (no image assets). */

function artWrap(bg: string, inner: string): string {
  return `<svg viewBox="0 0 120 80" width="100%" height="100%"><circle cx="60" cy="40" r="34" fill="${bg}"/>${inner}</svg>`;
}

export const CARD_ART: Partial<Record<CardId, string>> = {
  // ---- Starter six ----
  strike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,120,80,0.28)"/>
    <path d="M18,60 Q40,40 62,18" stroke="#ffd0c8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.55"/>
    <path d="M26,70 Q52,48 76,22" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.35"/>
    <g transform="rotate(42 62 40)">
      <polygon points="62,3 70,15 69,53 55,53 54,15" fill="#fff4ea"/>
      <polygon points="62,3 70,15 69,53 62,53" fill="#e0a090"/>
      <path d="M62,8 L62,50" stroke="#ffffff" stroke-width="1.4" opacity="0.7"/>
      <rect x="47" y="53" width="30" height="5.5" rx="2.7" fill="#e5bf62"/>
      <rect x="58.5" y="58.5" width="7" height="13" rx="1.5" fill="#634522"/>
      <circle cx="62" cy="73.5" r="4.2" fill="#e5bf62"/>
    </g>
  </svg>`,
  sunder: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="35" fill="rgba(255,190,90,0.26)"/>
    <g transform="translate(-7 3) rotate(-8 56 42)">
      <path d="M56,9 L29,19 L29,41 C29,57 41,66 56,71 L56,9 Z" fill="#9faec6" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M56,17 L36,24 L36,41 C36,52 44,58 56,63 Z" fill="#7d8ba3"/>
      <path d="M46,32 L52,37 M44,47 L53,45" stroke="#ff8a70" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <g transform="translate(8 4) rotate(8 64 42)">
      <path d="M64,9 L91,19 L91,41 C91,57 79,66 64,71 L64,9 Z" fill="#8d9bb4" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M64,17 L84,24 L84,41 C84,52 76,58 64,63 Z" fill="#6c7994"/>
    </g>
    <path d="M60,4 L66,20 L58,32 L67,42 L60,54 L65,73 L56,57 L63,45 L55,34 L62,22 Z" fill="#ffd166" stroke="#fff4c4" stroke-width="1.2"/>
  </svg>`,
  defend: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.25)"/>
    <path d="M60,7 L90,18 L90,41 C90,58 76,68 60,73 C44,68 30,58 30,41 L30,18 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M60,7 L90,18 L90,41 C90,58 76,68 60,73 Z" fill="#74809a"/>
    <path d="M60,15 L83,24 L83,41 C83,53 73,61 60,66 C47,61 37,53 37,41 L37,24 Z" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>
    <path d="M60,25 L66,36 L60,50 L54,36 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M36,26 L46,21" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
  </svg>`,
  sharpen: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="58" cy="38" r="34" fill="rgba(255,220,120,0.3)"/>
    <g transform="rotate(-34 58 40)">
      <polygon points="62,3 69,15 68,52 56,52 55,15" fill="#fffbe8"/>
      <polygon points="62,3 69,15 68,52 62,52" fill="#e6c476"/>
      <rect x="47" y="52" width="30" height="5.5" rx="2.7" fill="#f0cd78" stroke="#8a6a2a" stroke-width="0.8"/>
      <rect x="58.5" y="57.5" width="7" height="13" rx="1.5" fill="#6b4a1f"/>
      <circle cx="62" cy="73" r="4" fill="#f0cd78"/>
      <path d="M62,8 L62,48" stroke="#ffffff" stroke-width="1.4" opacity="0.65"/>
    </g>
    <path d="M30,62 L52,66 L48,73 L24,68 Z" fill="#7e8aa4" stroke="#e9f0ff" stroke-width="1.7" stroke-linejoin="round"/>
    <g stroke="#fff3c4" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M90,32 L96,24 L102,32"/>
      <path d="M90,23 L96,15 L102,23"/>
    </g>
    <path d="M26,24 l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8 z" fill="#fff3c4"/>
  </svg>`,
  venom: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(150,240,140,0.22)"/>
    <rect x="52" y="7" width="16" height="6" rx="2" fill="#8a6a2a" stroke="#f3dfa0" stroke-width="1.2"/>
    <rect x="54" y="13" width="12" height="10" fill="#3a6b35" stroke="#d9ffb0" stroke-width="1.8"/>
    <rect x="44" y="23" width="32" height="42" rx="11" fill="#2f6b33" stroke="#d9ffb0" stroke-width="2.2"/>
    <path d="M47,41 h26 v13 a8,8 0 0 1 -8,8 h-10 a8,8 0 0 1 -8,-8 z" fill="#7ed957" opacity="0.9"/>
    <path d="M50,28 v20" stroke="#a8ef8a" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <circle cx="55" cy="47" r="3" fill="#eaffd9"/><circle cx="66" cy="54" r="2.2" fill="#eaffd9"/><circle cx="62" cy="42" r="1.8" fill="#eaffd9"/>
    <path d="M28,22 q4,8 0,14 M90,26 q5,9 1,16" stroke="#b48ef0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="88" cy="54" r="2.2" fill="#b48ef0"/><circle cx="30" cy="56" r="1.8" fill="#b48ef0"/>
  </svg>`,
  regrowth: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,170,0.2)"/>
    <path d="M60,70 C60,54 60,44 60,32" stroke="#8ef0a8" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M60,46 C47,42 39,32 39,20 C52,22 60,32 60,46 Z" fill="#6fce7e" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,40 C73,36 81,26 81,14 C68,16 60,26 60,40 Z" fill="#8fe3a0" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,25 C55,16 57,10 60,5 C63,10 65,16 60,25 Z" fill="#c9ffd2"/>
    <circle cx="92" cy="21" r="11" fill="#2f7a4a" stroke="#b6ffc6" stroke-width="2"/>
    <path d="M92,15 V27 M86,21 H98" stroke="#eafff0" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  // ---- Attacks ----
  cleave: artWrap('rgba(255,120,80,0.28)', '<path d="M12,66 Q46,16 106,20" stroke="#ffe9dc" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M22,70 Q54,30 100,31" stroke="#ffb199" stroke-width="2.2" fill="none" stroke-linecap="round"/><g transform="translate(-7 4) rotate(-8 54 44)"><path d="M54,12 L32,21 L32,40 C32,54 42,62 54,67 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/><path d="M54,18 L38,25 L38,40 C38,49 45,55 54,60 Z" fill="#7d8ba3"/></g><g transform="translate(9 6) rotate(10 68 44)"><path d="M68,12 L90,21 L90,40 C90,54 80,62 68,67 Z" fill="#8393b0" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/><path d="M68,18 L84,25 L84,40 C84,49 77,55 68,60 Z" fill="#68778f"/></g><polygon points="74,60 80,62 76,68" fill="#ffd9d2"/>'),
  executioner: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="exBg" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#7d1a24"/><stop offset="100%" stop-color="#2c070c"/></radialGradient>
      <linearGradient id="exBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#cbd5e6"/><stop offset="100%" stop-color="#77839e"/></linearGradient>
      <linearGradient id="exWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a30"/><stop offset="100%" stop-color="#462810"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#exBg)"/>
    <rect x="76" y="4" width="6.5" height="70" rx="3.2" fill="url(#exWood)" stroke="#d6a86a" stroke-width="1.2"/>
    <path d="M79,16 V66" stroke="#c08c4e" stroke-width="1.2" opacity="0.6"/>
    <rect x="76" y="48" width="6.5" height="3" fill="#2a1a10" opacity="0.45"/>
    <rect x="76" y="54" width="6.5" height="3" fill="#2a1a10" opacity="0.45"/>
    <path d="M76,4 C52,2 34,14 36,28 C38,40 54,44 76,36 Z" fill="url(#exBlade)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
    <path d="M71,10 C54,10 42,18 42,28 C42,35 51,39 68,34 Z" fill="#94a1ba" opacity="0.55"/>
    <path d="M76,4 C52,2 34,14 36,28 C38,40 54,44 76,36" fill="none" stroke="#ff6b6b" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
    <path d="M42,15 C50,9 60,6 70,6" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>
    <rect x="72" y="4" width="10" height="34" rx="3" fill="#5a3a24" stroke="#d6a86a" stroke-width="1.4"/>
    <g transform="translate(40 60) scale(0.68)">
      <path d="M0,-19 a14,14 0 0 1 14,14 c0,5 -2,8 -5,11 v6 a2,2 0 0 1 -2,2 h-14 a2,2 0 0 1 -2,-2 v-6 c-3,-3 -5,-6 -5,-11 a14,14 0 0 1 14,-19 z" fill="#f4e8dc" stroke="#ffffff" stroke-width="2"/>
      <circle cx="-5" cy="-5" r="3.6" fill="#3a1420"/><circle cx="5" cy="-5" r="3.6" fill="#3a1420"/>
      <path d="M0,-1 l-2.4,3 h4.8 z" fill="#3a1420"/>
      <path d="M-4,7 v4 M0,7 v4 M4,7 v4" stroke="#3a1420" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-9,-11 A11,11 0 0 1 2,-17" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <path d="M60,62 l3,4 -2,4" stroke="#ff9d8f" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`,
  flurry: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,90,0.26)"/>
    <g stroke="#ffe9a8" stroke-width="2.2" stroke-linecap="round" opacity="0.65">
      <path d="M16,28 L40,36"/><path d="M14,42 L38,42"/><path d="M16,56 L40,48"/>
    </g>
    <g transform="translate(54 40)">
      <g transform="rotate(-32)">
        <polygon points="0,-4 26,-3 36,0 26,3 0,4" fill="#fff1e8" stroke="#e5bf62" stroke-width="1.1" stroke-linejoin="round"/>
        <rect x="-9" y="-4.5" width="6" height="9" rx="2" fill="#e5bf62"/>
        <rect x="-15" y="-2.5" width="6" height="5" rx="2" fill="#8a5a2a"/>
      </g>
      <g>
        <polygon points="0,-4 26,-3 36,0 26,3 0,4" fill="#fff1e8" stroke="#e5bf62" stroke-width="1.1" stroke-linejoin="round"/>
        <rect x="-9" y="-4.5" width="6" height="9" rx="2" fill="#e5bf62"/>
        <rect x="-15" y="-2.5" width="6" height="5" rx="2" fill="#8a5a2a"/>
      </g>
      <g transform="rotate(32)">
        <polygon points="0,-4 26,-3 36,0 26,3 0,4" fill="#fff1e8" stroke="#e5bf62" stroke-width="1.1" stroke-linejoin="round"/>
        <rect x="-9" y="-4.5" width="6" height="9" rx="2" fill="#e5bf62"/>
        <rect x="-15" y="-2.5" width="6" height="5" rx="2" fill="#8a5a2a"/>
      </g>
    </g>
  </svg>`,
  lunge: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,160,90,0.3)"/>
    <g stroke="#ffe3c4" stroke-width="2.4" stroke-linecap="round" opacity="0.7">
      <path d="M12,40 H34"/><path d="M18,29 H36"/><path d="M18,51 H36"/>
    </g>
    <g transform="translate(60 40) rotate(90) translate(-62 -40)">
      <polygon points="62,3 69,15 68,53 56,53 55,15" fill="#ffffff"/>
      <polygon points="62,3 69,15 68,53 62,53" fill="#e8b08a"/>
      <rect x="47" y="53" width="30" height="5.5" rx="2.7" fill="#e5bf62"/>
      <rect x="58.5" y="58.5" width="7" height="13" rx="1.5" fill="#634522"/>
      <circle cx="62" cy="73.5" r="4.2" fill="#e5bf62"/>
    </g>
  </svg>`,
  bloodletting: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(220,40,60,0.3)"/>
    <path d="M42,10 C52,26 58,36 58,47 a16,15 0 1 1 -32,0 C26,36 32,26 42,10 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M36,42 C36,50 38,56 42,58" stroke="#ff9aa6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M82,10 L72,30 H80 L72,52 L94,26 H84 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="1.6" stroke-linejoin="round"/>
    <g transform="rotate(10 100 58)"><rect x="88" y="44" width="24" height="32" rx="4" fill="#eef3fc" stroke="#8fa0c0" stroke-width="1.6"/><path d="M94,53 h12 M94,60 h12 M94,67 h7" stroke="#7d8ba3" stroke-width="2" stroke-linecap="round"/></g>
  </svg>`,
  venomstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="vsBg" cx="50%" cy="42%" r="58%"><stop offset="0%" stop-color="#2f6b3f"/><stop offset="100%" stop-color="#0c2318"/></radialGradient>
      <linearGradient id="vsBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6ffe8"/><stop offset="50%" stop-color="#a8e68a"/><stop offset="100%" stop-color="#3f8f3a"/></linearGradient>
      <linearGradient id="vsGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffe187"/><stop offset="100%" stop-color="#b07a26"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#vsBg)"/>
    <g transform="rotate(38 58 40)">
      <polygon points="58,3 66,15 64,50 52,50 50,15" fill="url(#vsBlade)" stroke="#eaffd9" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M58,7 V50" stroke="#ffffff" stroke-width="1.6" opacity="0.65"/>
      <polygon points="58,3 66,15 64,50 58,50" fill="#2f6b33" opacity="0.22"/>
      <rect x="42" y="50" width="32" height="6" rx="3" fill="url(#vsGold)" stroke="#fff3c4" stroke-width="1.2"/>
      <rect x="54" y="56" width="8" height="14" rx="2" fill="#5a3a1c" stroke="#c08c4e" stroke-width="1"/>
      <path d="M55,60 h6 M55,64 h6" stroke="#c08c4e" stroke-width="1.2"/>
      <circle cx="58" cy="72" r="4" fill="url(#vsGold)" stroke="#fff3c4" stroke-width="1.2"/>
    </g>
    <path d="M84,30 C88,35 90,38 90,41 a5.5,4.5 0 1 1 -11,0 C79,38 81,35 84,30 Z" fill="#7ed957" stroke="#eaffd9" stroke-width="1.4"/>
    <path d="M92,48 C95,52 97,54 97,57 a4.5,3.5 0 1 1 -9,0 C88,54 90,52 92,48 Z" fill="#7ed957" stroke="#eaffd9" stroke-width="1.4"/>
    <circle cx="72" cy="64" r="3.4" fill="#7ed957" stroke="#eaffd9" stroke-width="1.2"/>
    <circle cx="84" cy="63" r="2.2" fill="#b6f79d"/>
    <path d="M32,22 q5,8 1,15 M26,48 q4,7 0,13" stroke="#b6f79d" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.65"/>
  </svg>`,
  doomstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(180,120,255,0.28)"/>
    <g transform="rotate(42 52 40) translate(-6 0)">
      <polygon points="62,3 69,15 68,51 56,51 55,15" fill="#4a376b"/>
      <polygon points="62,3 69,15 68,51 62,51" fill="#2c1e48"/>
      <path d="M62,8 L62,48" stroke="#b48ef0" stroke-width="1.2" opacity="0.7"/>
      <rect x="47" y="51" width="30" height="5" rx="2.5" fill="#8a6fd6"/>
      <rect x="58.5" y="56" width="7" height="11" rx="1.5" fill="#2a1e42"/>
    </g>
    <path d="M90,20 a13,13 0 0 1 13,13 c0,5 -2,8 -5,11 v6 a2,2 0 0 1 -2,2 h-12 a2,2 0 0 1 -2,-2 v-6 c-3,-3 -5,-6 -5,-11 a13,13 0 0 1 13,-13 z" fill="#241a3d" stroke="#b48ef0" stroke-width="2"/>
    <circle cx="85" cy="34" r="3" fill="#d6bcff"/><circle cx="95" cy="34" r="3" fill="#d6bcff"/>
    <path d="M86,44 v4 M90,44 v4 M94,44 v4" stroke="#d6bcff" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`,
  sabotage: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(140,220,255,0.22)"/>
    <g transform="rotate(38 50 38)">
      <polygon points="50,4 56,15 55,32 45,32 44,15" fill="#b9c4da" stroke="#eef3fc" stroke-width="1.6"/>
      <polygon points="46,42 54,42 55,54 50,62 45,54" fill="#8491ab" stroke="#eef3fc" stroke-width="1.6"/>
      <rect x="38" y="60" width="24" height="5" rx="2.5" fill="#e5bf62"/>
      <rect x="47.5" y="65" width="5" height="9" rx="1.2" fill="#634522"/>
      <path d="M45,34 L49,38 L46,41" stroke="#b8f7ff" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M92,20 V56 M83,46 L92,58 L101,46" stroke="#b8f7ff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M78,22 L84,28 M104,32 L98,36" stroke="#b8f7ff" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  ruin: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,100,80,0.3)"/>
    <g stroke="#ffd9d2" stroke-width="2.2" stroke-linecap="round" opacity="0.6">
      <path d="M60,44 L60,10"/><path d="M60,44 L92,18"/><path d="M60,44 L104,42"/><path d="M60,44 L88,68"/>
      <path d="M60,44 L32,68"/><path d="M60,44 L16,42"/><path d="M60,44 L28,18"/>
    </g>
    <g stroke="#ffd9d2" stroke-width="1.8" stroke-linejoin="round">
      <path d="M44,18 L58,13 L54,34 L38,32 Z" fill="#9aa6bd"/>
      <path d="M62,13 L78,19 L80,34 L64,34 Z" fill="#8d9bb4"/>
      <path d="M36,38 L54,40 L50,60 L38,53 Z" fill="#7d8ba3"/>
      <path d="M64,40 L82,38 L76,53 L64,60 Z" fill="#9aa6bd"/>
      <path d="M60,36 L65,42 L60,48 L55,42 Z" fill="#ffe5a0"/>
    </g>
  </svg>`,
  ricochet: artWrap('rgba(255,150,90,0.28)', '<path d="M18,60 L38,36 L56,50 L76,22 L98,40" stroke="#ffd9c2" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><polygon points="100,42 88,40 95,30" fill="#ffe9dc"/><g fill="#9aa6bd" stroke="#eef3fc"><path d="M28,30 L38,33 L38,42 C38,48 33,51 28,53 C23,51 18,48 18,42 L18,33 Z"/><path d="M64,14 L74,17 L74,26 C74,32 69,35 64,37 C59,35 54,32 54,26 L54,17 Z"/><path d="M88,50 L98,53 L98,62 C98,68 93,71 88,73 C83,71 78,68 78,62 L78,53 Z"/></g><circle cx="38" cy="36" r="2.4" fill="#fff4ea"/><circle cx="76" cy="22" r="2.4" fill="#fff4ea"/>'),
  hamstring: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="hmBg" cx="50%" cy="42%" r="58%"><stop offset="0%" stop-color="#4a2f7a"/><stop offset="100%" stop-color="#1a0f30"/></radialGradient>
      <linearGradient id="hmCord" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff0f4"/><stop offset="100%" stop-color="#d9a6b8"/></linearGradient>
      <linearGradient id="hmBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#c2ccde"/><stop offset="100%" stop-color="#77839e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#hmBg)"/>
    <path d="M22,48 C32,40 44,40 54,44" stroke="url(#hmCord)" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M22,46 C32,38 44,38 54,42" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M66,40 C76,34 88,34 98,40" stroke="url(#hmCord)" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M66,38 C76,32 88,32 98,38" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <g stroke="#ffe9f0" stroke-width="2" stroke-linecap="round">
      <path d="M55,41 L62,36 M55,44 L63,43 M55,47 L61,50"/>
      <path d="M65,38 L58,33 M65,41 L57,41 M65,44 L58,48"/>
    </g>
    <g transform="rotate(24 64 40)">
      <polygon points="64,2 71,13 69,42 59,42 57,13" fill="url(#hmBlade)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M64,6 V42" stroke="#ffffff" stroke-width="1.2" opacity="0.7"/>
      <rect x="52" y="42" width="24" height="5.5" rx="2.7" fill="#c99a3a" stroke="#fff3c4" stroke-width="1.2"/>
      <rect x="61.5" y="47.5" width="5" height="12" rx="1.5" fill="#4a2f1c"/>
      <circle cx="64" cy="62" r="3.4" fill="#c99a3a" stroke="#fff3c4" stroke-width="1.2"/>
    </g>
    <path d="M60,38 l3,-7 3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 Z" fill="#fff7dc" stroke="#ffe9a8" stroke-width="1"/>
    <path d="M90,52 V68 M83,61 L90,70 L97,61" stroke="#c9b8ff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  opportunist: artWrap('rgba(255,200,90,0.26)', '<circle cx="80" cy="40" r="17" fill="#4a2b7a" stroke="#d6bcff" stroke-width="2.2"/><path d="M73,32 L80,40 L74,45 L82,51" stroke="#ffe9a8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(-34 46 44)"><polygon points="30,42 62,40 76,44 62,48 30,46" fill="#fff4ea" stroke="#e5bf62" stroke-width="1.4" stroke-linejoin="round"/><rect x="20" y="38" width="8" height="12" rx="2.5" fill="#e5bf62"/><rect x="8" y="40" width="12" height="8" rx="3" fill="#6b4a1f"/></g><path d="M32,14 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/>'),
  finisher: artWrap('rgba(40,10,20,0.55)', '<path d="M20,64 H38 L44,54 L50,70 L57,46 L64,66 L70,56 L78,64 H100" stroke="#ff6b6b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="32" r="17" fill="#1c1016" stroke="#ffd0c8" stroke-width="2"/><circle cx="53" cy="30" r="3.2" fill="#ff6b6b"/><circle cx="67" cy="30" r="3.2" fill="#ff6b6b"/><path d="M54,39 L60,43 L66,39" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M60,4 V14 M60,50 V58" stroke="#ffd0c8" stroke-width="2" stroke-linecap="round"/><path d="M48,32 H72" stroke="#ff6b6b" stroke-width="1.4" opacity="0.5"/>'),
  shieldbash: artWrap('rgba(120,190,255,0.3)', '<g transform="translate(46 40) rotate(-12)"><path d="M0,-24 L22,-16 L22,2 C22,15 12,22 0,27 C-12,22 -22,15 -22,2 L-22,-16 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-24 L22,-16 L22,2 C22,15 12,22 0,27 Z" fill="#74809a"/><path d="M0,-13 L7,-4 L0,10 L-7,-4 Z" fill="#ffe5a0"/></g><g stroke="#ffe3a8" stroke-width="3" stroke-linecap="round"><path d="M72,24 L84,16 M78,40 L94,40 M72,56 L84,64"/></g><path d="M86,18 L78,22 M92,40 L82,40 M86,62 L78,58" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>'),
  barrage: artWrap('rgba(255,160,80,0.26)', '<g fill="#fff1e0" stroke="#c98a4a" stroke-width="1"><g transform="rotate(38 60 40)"><polygon points="20,36 34,38 44,40 34,42 20,44"/><polygon points="48,34 62,38 74,40 62,42 48,46"/><polygon points="78,36 92,38 102,40 92,42 78,44"/></g></g><g stroke="#ffe3c4" stroke-width="1.8" stroke-linecap="round" opacity="0.65"><path d="M18,20 L40,28 M26,58 L48,52 M72,18 L90,26 M76,62 L94,54"/></g><circle cx="60" cy="40" r="5" fill="#ffd166" opacity="0.8"/>'),
  lifedrinker: artWrap('rgba(200,40,70,0.32)', '<g transform="rotate(38 46 42)"><polygon points="46,6 54,17 53,50 39,50 38,17" fill="#fff0ea" stroke="#e0a090" stroke-width="1.4"/><polygon points="46,6 54,17 53,50 46,50" fill="#e0a090"/><rect x="32" y="50" width="28" height="5.5" rx="2.7" fill="#e5bf62"/><rect x="43" y="55.5" width="6" height="12" rx="1.5" fill="#634522"/><circle cx="46" cy="69" r="3.4" fill="#e5bf62"/></g><path d="M86,12 C94,24 98,32 98,40 a11,9 0 1 1 -22,0 C76,32 80,24 86,12 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M82,36 q3,4 0,8" stroke="#ff9aa6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M72,52 C64,58 56,60 48,58" stroke="#ff9aa6" stroke-width="2.2" fill="none" stroke-linecap="round"/><polygon points="42,53 52,55 46,63" fill="#ff9aa6"/>'),
  gambit: artWrap('rgba(255,90,90,0.3)', '<g transform="translate(42 42) rotate(-12)"><rect x="-16" y="-16" width="32" height="32" rx="5" fill="#f4e8d0" stroke="#fff8e0" stroke-width="2"/><circle cx="-7" cy="-7" r="3.2" fill="#c94044"/><circle cx="7" cy="7" r="3.2" fill="#c94044"/><circle cx="7" cy="-7" r="3.2" fill="#c94044"/><circle cx="-7" cy="7" r="3.2" fill="#c94044"/><circle cx="0" cy="0" r="3.2" fill="#5a1a1a"/></g><g transform="translate(82 42) rotate(18)"><rect x="-13" y="-13" width="26" height="26" rx="4" fill="#e8d8bc" stroke="#fff8e0" stroke-width="1.8"/><circle cx="0" cy="0" r="4" fill="#c94044"/></g><path d="M56,16 C60,22 62,26 62,30 a6,5 0 1 1 -12,0 C50,26 52,22 56,16 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.4"/>'),
  plaguedart: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="pdBg" cx="50%" cy="42%" r="58%"><stop offset="0%" stop-color="#3d5c2a"/><stop offset="100%" stop-color="#12200e"/></radialGradient>
      <linearGradient id="pdTip" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#eaffd9"/><stop offset="100%" stop-color="#58b04a"/></linearGradient>
      <linearGradient id="pdShaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f4e6c0"/><stop offset="100%" stop-color="#b79a5c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#pdBg)"/>
    <g transform="rotate(-22 60 40)">
      <path d="M14,34 L30,30 L26,24 Z" fill="#b6f79d" stroke="#eaffd9" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M14,46 L30,50 L26,56 Z" fill="#7ed957" stroke="#eaffd9" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="26" y="38" width="46" height="4.5" rx="2" fill="url(#pdShaft)" stroke="#fff8e0" stroke-width="1"/>
      <rect x="36" y="37" width="4" height="6.5" rx="1.5" fill="#3f8f3a"/>
      <rect x="46" y="37" width="4" height="6.5" rx="1.5" fill="#3f8f3a"/>
      <path d="M72,34 L96,40 L72,47 Z" fill="url(#pdTip)" stroke="#eaffd9" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M77,36 L90,40 L77,44 Z" fill="#3f8f3a" opacity="0.45"/>
      <circle cx="72" cy="40" r="5" fill="#2f6b33" stroke="#d9ffb0" stroke-width="1.4"/>
    </g>
    <path d="M86,50 C90,56 92,59 92,62 a5.5,4.5 0 1 1 -11,0 C81,59 83,56 86,50 Z" fill="#7ed957" stroke="#eaffd9" stroke-width="1.6"/>
    <circle cx="72" cy="64" r="3" fill="#7ed957" stroke="#eaffd9" stroke-width="1.2"/>
    <circle cx="97" cy="44" r="2.2" fill="#b6f79d"/><circle cx="99" cy="56" r="1.8" fill="#eaffd9"/>
    <path d="M24,56 q-4,6 0,12 M33,60 q-3,5 0,10" stroke="#b6f79d" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>
  </svg>`,
  wreckingball: artWrap('rgba(255,130,80,0.3)', '<path d="M10,14 L48,30" stroke="#d6dbe6" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 6"/><g transform="translate(78 44)"><circle cx="0" cy="0" r="19" fill="#55627d" stroke="#eef3fc" stroke-width="2.6"/><path d="M-13,-8 A14,14 0 0 1 0,-15" stroke="#c7d2e8" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="-6" y="-17" width="10" height="34" rx="3" fill="#3a4560" transform="rotate(24 0 0)"/><circle cx="0" cy="-19" r="3.4" fill="#8f9bb5" stroke="#eef3fc" stroke-width="1.4"/></g><g fill="#9aa6bd" stroke="#eef3fc" stroke-width="1.4"><rect x="14" y="40" width="16" height="9" rx="1.5"/><rect x="32" y="34" width="16" height="9" rx="1.5" transform="rotate(8 40 38)"/><rect x="12" y="54" width="16" height="9" rx="1.5" transform="rotate(-10 20 58)"/><rect x="30" y="52" width="14" height="8" rx="1.5" transform="rotate(14 37 56)"/></g><path d="M46,26 L52,32 L47,38 M44,46 L50,52" stroke="#ff8a70" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
  riposte: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="rpBg" cx="50%" cy="44%" r="58%"><stop offset="0%" stop-color="#6d5420"/><stop offset="100%" stop-color="#241a08"/></radialGradient>
      <linearGradient id="rpBright" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#e8d9b0"/><stop offset="100%" stop-color="#9c8a5e"/></linearGradient>
      <linearGradient id="rpDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c3cde0"/><stop offset="55%" stop-color="#8a97b2"/><stop offset="100%" stop-color="#55617c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#rpBg)"/>
    <g transform="translate(60 42) rotate(-48)">
      <polygon points="0,-36 5,-26 4,10 -4,10 -5,-26" fill="url(#rpDark)" stroke="#eef3fc" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,-31 V10" stroke="#ffffff" stroke-width="1.2" opacity="0.5"/>
      <rect x="-11" y="10" width="22" height="5" rx="2" fill="#7a899f" stroke="#eef3fc" stroke-width="1.2"/>
      <rect x="-2.5" y="15" width="5" height="12" rx="1.5" fill="#3a2c20"/>
      <circle cx="0" cy="29" r="3.2" fill="#7a899f" stroke="#eef3fc" stroke-width="1"/>
    </g>
    <g transform="translate(60 42) rotate(48)">
      <polygon points="0,-36 5,-26 4,10 -4,10 -5,-26" fill="url(#rpBright)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M0,-31 V10" stroke="#ffffff" stroke-width="1.3" opacity="0.8"/>
      <polygon points="0,-36 5,-26 4,10 0,10" fill="#7d6a3a" opacity="0.25"/>
      <rect x="-11" y="10" width="22" height="5" rx="2" fill="#f0cd78" stroke="#fff3c4" stroke-width="1.2"/>
      <rect x="-2.5" y="15" width="5" height="12" rx="1.5" fill="#6b4a1f"/>
      <circle cx="0" cy="29" r="3.2" fill="#f0cd78" stroke="#fff3c4" stroke-width="1"/>
    </g>
    <path d="M60,25 L64,36 L75,40 L64,44 L60,55 L56,44 L45,40 L56,36 Z" fill="#fff7dc" stroke="#ffe9a8" stroke-width="1.2"/>
    <circle cx="60" cy="40" r="6" fill="#ffffff"/>
    <path d="M36,22 L43,28 M84,58 L77,52 M84,22 L78,28" stroke="#ffe9a8" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M88,18 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#fff3c4"/>
  </svg>`,
  hemorrhage: artWrap('rgba(200,40,70,0.3)', '<path d="M60,12 C67,24 71,32 71,40 a11,9 0 1 1 -22,0 C49,32 53,24 60,12 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M55,37 q5,6 10,0" stroke="#ffd0d8" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M34,24 C30,32 30,44 36,52 M86,24 C90,32 90,44 84,52" stroke="#b48ef0" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="30" cy="58" r="3" fill="#e5384d"/><circle cx="90" cy="58" r="3" fill="#e5384d"/><circle cx="42" cy="66" r="2.2" fill="#ff9aa6"/><circle cx="78" cy="66" r="2.2" fill="#ff9aa6"/>'),

  // ---- Skills ----
  bulwark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.25)"/>
    <circle cx="60" cy="40" r="30" fill="#74809a" stroke="#eef3fc" stroke-width="2.8"/>
    <circle cx="60" cy="40" r="23" fill="#9aa6bd" stroke="rgba(255,255,255,.45)" stroke-width="1.6"/>
    <circle cx="60" cy="40" r="8" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.4"/>
    <circle cx="60" cy="18" r="2.6" fill="#dbe6ff"/><circle cx="78" cy="50" r="2.6" fill="#dbe6ff"/><circle cx="42" cy="50" r="2.6" fill="#dbe6ff"/>
    <path d="M42,28 A24,24 0 0 1 52,22" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.55"/>
  </svg>`,
  barricade: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="35" fill="rgba(120,190,255,0.3)"/>
    <path d="M30,66 V22 H42 V30 H54 V22 H66 V30 H78 V22 H90 V66 Z" fill="#55627d" stroke="#cfe8ff" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M30,42 H90 M30,54 H90 M44,30 V42 M76,30 V42 M60,30 V42 M38,42 V54 M58,42 V54 M80,42 V54 M48,54 V66 M70,54 V66" stroke="#8fa0c0" stroke-width="1.5" opacity="0.85"/>
    <path d="M60,35 l8,3 v6 c0,5 -3.5,8 -8,9.5 c-4.5,-1.5 -8,-4.5 -8,-9 v-6 z" fill="#ffe5a0" opacity="0.92"/>
  </svg>`,
  tonic: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,140,170,0.28)"/>
    <rect x="52" y="8" width="16" height="7" rx="2.5" fill="#b86a78" stroke="#ffd9e2" stroke-width="1.2"/>
    <rect x="55" y="15" width="10" height="7" fill="#d9e6f2" stroke="#9aa9bd" stroke-width="1"/>
    <circle cx="60" cy="46" r="22" fill="#a83250" stroke="#ffd9e2" stroke-width="2.2"/>
    <path d="M44,46 a16,16 0 0 1 16,-16 v6 a10,10 0 0 0 -10,10 z" fill="#ff8fa8" opacity="0.55"/>
    <path d="M60,36 V56 M50,46 H70" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
  hearthfire: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.28)"/>
    <path d="M60,7 L88,17 L88,40 C88,56 75,66 60,72 C45,66 32,56 32,40 L32,17 Z" fill="rgba(255,170,90,0.22)" stroke="#ffe3bd" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M60,16 C68,27 74,35 70,47 C67,56 53,57 49,48 C46,40 52,33 56,28 C56,34 58,37 60,38 C60,31 60,23 60,16 Z" fill="#ff8a3d" stroke="#ffd9a8" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="60" cy="48" r="5.5" fill="#ffe3a8"/>
  </svg>`,
  pilfer: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="pfBg" cx="52%" cy="42%" r="58%"><stop offset="0%" stop-color="#43287a"/><stop offset="100%" stop-color="#180c30"/></radialGradient>
      <linearGradient id="pfGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#9c6a16"/></linearGradient>
      <linearGradient id="pfArrow" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8a5fe0"/><stop offset="100%" stop-color="#d6bcff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#pfBg)"/>
    <path d="M92,62 C78,74 50,74 26,56" stroke="url(#pfArrow)" stroke-width="7" fill="none" stroke-linecap="round"/>
    <polygon points="16,44 38,56 14,66" fill="#d6bcff" stroke="#f0e8ff" stroke-width="1.6" stroke-linejoin="round"/>
    <g transform="translate(74 36) rotate(10)">
      <path d="M0,-23 L21,-16 L21,2 C21,15 11,22 0,27 C-11,22 -21,15 -21,2 L-21,-16 Z" fill="url(#pfGold)" stroke="#fff6d8" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-16 L14,-11 L14,1 C14,10 7,15 0,19 C-7,15 -14,10 -14,1 L-14,-11 Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>
      <path d="M0,-10 L6,-1 L0,10 L-6,-1 Z" fill="#fff8e0" stroke="#fffdf0" stroke-width="1"/>
      <path d="M-19,-10 L-8,-19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    </g>
    <path d="M28,20 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/>
    <circle cx="90" cy="18" r="2.4" fill="#d6bcff"/><circle cx="38" cy="40" r="2" fill="#d6bcff"/>
  </svg>`,
  mirrorward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(150,200,255,0.26)"/>
    <g transform="translate(42 40) rotate(-10)">
      <path d="M0,-26 L20,-18 L20,2 C20,15 10,22 0,26 C-10,22 -20,15 -20,2 L-20,-18 Z" fill="#8fc6ff" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M0,-26 L20,-18 L20,2 C20,15 10,22 0,26 Z" fill="#5a8fd6"/>
      <path d="M0,-16 L10,-12 L10,0 C10,8 5,12 0,15 Z" fill="#d6ecff" opacity="0.7"/>
    </g>
    <g transform="translate(78 40) rotate(10)">
      <path d="M0,-26 L20,-18 L20,2 C20,15 10,22 0,26 C-10,22 -20,15 -20,2 L-20,-18 Z" fill="#b8dcff" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round" opacity="0.85"/>
      <path d="M0,-26 L20,-18 L20,2 C20,15 10,22 0,26 Z" fill="#7fb2f0" opacity="0.85"/>
      <path d="M-8,-12 L-2,-15" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    </g>
  </svg>`,
  rally: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,220,120,0.28)"/>
    <path d="M60,7 L88,17 L88,40 C88,56 75,66 60,72 C45,66 32,56 32,40 L32,17 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M60,53 V29 M51,38 L60,27 L69,38" stroke="#fff7dc" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M97,14 l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8 z" fill="#ffe9a8"/>
  </svg>`,
  sap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(180,140,255,0.26)"/>
    <g transform="translate(38 44) rotate(-14)"><rect x="-12" y="-17" width="24" height="34" rx="3.5" fill="#39406b" stroke="#b8f7ff" stroke-width="1.8"/></g>
    <g transform="translate(48 42) rotate(8)">
      <rect x="-12" y="-17" width="24" height="34" rx="3.5" fill="#5a4a9a" stroke="#d6bcff" stroke-width="1.8"/>
      <path d="M-6,-8 h12 M-6,-2 h12 M-6,4 h8" stroke="#d6bcff" stroke-width="1.6" opacity="0.75"/>
    </g>
    <path d="M88,20 V54 M76,42 L88,58 L100,42" stroke="#d6bcff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  phalanx: artWrap('rgba(120,190,255,0.28)', '<g stroke="#ffe9a8" stroke-width="2.6" stroke-linecap="round"><path d="M28,8 V64"/><path d="M92,8 V64"/></g><path d="M28,2 L32,10 H24 Z M92,2 L96,10 H88 Z" fill="#ffe9a8"/><g transform="translate(40 44)"><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 C-9,20 -18,13 -18,0 L-18,-17 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.2"/><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 Z" fill="#74809a"/><path d="M0,-12 L7,-4 L0,9 L-7,-4 Z" fill="#ffe5a0"/></g><g transform="translate(80 44)"><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 C-9,20 -18,13 -18,0 L-18,-17 Z" fill="#a9b8d4" stroke="#eef3fc" stroke-width="2.2"/><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 Z" fill="#8393b0"/><path d="M0,-12 L7,-4 L0,9 L-7,-4 Z" fill="#ffe5a0"/></g>'),
  fortifyline: artWrap('rgba(120,190,255,0.26)', '<rect x="20" y="58" width="80" height="8" rx="3" fill="#55627d" stroke="#cfe8ff" stroke-width="1.8"/><g transform="translate(82 42) scale(.72)"><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 C-9,20 -18,13 -18,0 L-18,-17 Z" fill="#8393b0" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-12 L7,-4 L0,9 L-7,-4 Z" fill="#ffe5a0"/></g><g transform="translate(38 42) scale(.72)"><path d="M0,-24 L18,-17 L18,0 C18,13 9,20 0,25 C-9,20 -18,13 -18,0 L-18,-17 Z" fill="#8393b0" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-12 L7,-4 L0,9 L-7,-4 Z" fill="#ffe5a0"/></g><g transform="translate(60 38)"><path d="M0,-27 L21,-19 L21,1 C21,15 11,23 0,28 C-11,23 -21,15 -21,1 L-21,-19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.2"/><path d="M0,-27 L21,-19 L21,1 C21,15 11,23 0,28 Z" fill="#74809a"/><path d="M0,-14 L8,-4 L0,10 L-8,-4 Z" fill="#ffe5a0"/></g><path d="M60,4 V14 M54,9 H66" stroke="#ffe5a0" stroke-width="2.6" stroke-linecap="round"/>'),
  reinforce: artWrap('rgba(140,200,255,0.28)', '<g transform="translate(42 42)"><path d="M0,-27 L23,-19 L23,1 C23,15 12,23 0,28 C-12,23 -23,15 -23,1 L-23,-19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-27 L23,-19 L23,1 C23,15 12,23 0,28 Z" fill="#74809a"/><rect x="-12" y="-4" width="24" height="8" rx="2" fill="#ffe5a0"/><rect x="-12" y="-14" width="24" height="5" rx="2" fill="#ffe5a0" opacity="0.35"/></g><g transform="translate(84 26) rotate(-18)"><rect x="-4" y="-4" width="8" height="36" rx="2" fill="#8a5a2a" stroke="#d6a86a" stroke-width="1.2"/><rect x="-14" y="-18" width="28" height="14" rx="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.4"/></g><path d="M84,58 h12 M90,52 v12" stroke="#ffe9a8" stroke-width="3.2" stroke-linecap="round"/>'),
  cleanse: artWrap('rgba(160,240,255,0.26)', '<circle cx="60" cy="40" r="20" fill="rgba(255,255,255,0.16)" stroke="#eaffff" stroke-width="2.4"/><path d="M60,24 V56 M44,40 H76" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><g fill="#eaffff"><path d="M60,8 l2.4,6 6,2.4 -6,2.4 -2.4,6 -2.4,-6 -6,-2.4 6,-2.4 Z"/><path d="M92,50 l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6 Z"/><path d="M26,48 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z"/></g><path d="M20,28 q6,-6 12,0 M88,22 q6,-6 12,0" stroke="#9fe8c8" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
  siphonward: artWrap('rgba(120,255,190,0.26)', '<g transform="translate(44 40) rotate(-10)"><path d="M0,-25 L21,-18 L21,1 C21,15 11,22 0,26 C-11,22 -21,15 -21,1 L-21,-18 Z" fill="#7a8aa6" stroke="#eef3fc" stroke-width="2.2"/><path d="M-6,-12 L4,0 L-4,4 L6,15" stroke="#ffd0c8" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><path d="M66,34 C74,30 82,32 88,38 M88,26 V40 H74" stroke="#8ff0b8" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M86,50 h14 M93,43 v14" stroke="#8ff0b8" stroke-width="3.4" stroke-linecap="round"/>'),
  spikedward: artWrap('rgba(120,220,180,0.26)', '<g stroke="#d2ffd9" stroke-width="2.4" stroke-linecap="round"><path d="M60,6 V16 M33,14 L40,22 M87,14 L80,22 M20,36 L30,38 M100,36 L90,38 M24,60 L33,56 M96,60 L87,56"/></g><path d="M60,12 L84,21 L84,41 C84,56 73,65 60,70 C47,65 36,56 36,41 L36,21 Z" fill="#3f9e63" stroke="#d2ffd9" stroke-width="2.4"/><path d="M60,12 L84,21 L84,41 C84,56 73,65 60,70 Z" fill="#2e7a4a"/><path d="M60,26 L67,36 L60,50 L53,36 Z" fill="#ffe5a0"/>'),
  capacitor: artWrap('rgba(255,220,120,0.3)', '<rect x="44" y="18" width="32" height="46" rx="6" fill="#39406b" stroke="#b8f7ff" stroke-width="2.2"/><rect x="50" y="10" width="8" height="8" rx="2" fill="#8c98b3"/><rect x="62" y="10" width="8" height="8" rx="2" fill="#8c98b3"/><path d="M64,24 L50,42 H58 L54,58 L72,36 H63 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="1.2"/><circle cx="86" cy="24" r="3" fill="#ffe9a8"/><circle cx="90" cy="52" r="2.4" fill="#b8f7ff"/><path d="M26,30 H36 M24,48 H36" stroke="#b8f7ff" stroke-width="2.6" stroke-linecap="round"/>'),

  // ---- Powers ----
  juggernaut: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,220,120,0.34)"/>
    <g transform="rotate(-32 60 40)">
      <rect x="55" y="24" width="10" height="46" rx="3.5" fill="#634522" stroke="#c99a3a" stroke-width="1.2"/>
      <rect x="30" y="10" width="60" height="24" rx="7" fill="#c9d3e6" stroke="#ffffff" stroke-width="2"/>
      <rect x="30" y="10" width="60" height="12" rx="6" fill="#e8eef8" opacity="0.7"/>
      <rect x="40" y="14" width="7" height="16" rx="2" fill="#8e9ab1"/>
      <rect x="56.5" y="14" width="7" height="16" rx="2" fill="#8e9ab1"/>
      <rect x="73" y="14" width="7" height="16" rx="2" fill="#8e9ab1"/>
      <circle cx="60" cy="66" r="5" fill="#f0cd78" stroke="#fff3cf" stroke-width="1.2"/>
    </g>
    <path d="M98,14 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 z" fill="#ffe9a8"/>
  </svg>`,
  whetstone: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,230,160,0.3)"/>
    <g transform="translate(86 22) rotate(12)"><rect x="-9" y="-12" width="18" height="24" rx="2.5" fill="#f4e6c0" stroke="#fff8e0" stroke-width="1.4"/><path d="M-4,-4 h8 M-4,1 h8 M-4,6 h5" stroke="#a6833a" stroke-width="1.4"/></g>
    <g transform="rotate(-12 56 48)"><rect x="26" y="38" width="56" height="20" rx="7" fill="#8c98b3" stroke="#e9f0ff" stroke-width="2.2"/><path d="M32,44 h44" stroke="#c7d2e8" stroke-width="2" stroke-linecap="round" opacity="0.7"/></g>
    <g fill="#fff3c4"><path d="M32,14 l2.4,6.2 6.2,2.4 -6.2,2.4 -2.4,6.2 -2.4,-6.2 -6.2,-2.4 6.2,-2.4 z"/><circle cx="24" cy="58" r="2"/><circle cx="98" cy="58" r="1.8"/></g>
  </svg>`,
  frenzy: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,90,60,0.32)"/>
    <path d="M36,70 C24,56 28,42 40,34 C38,42 42,46 46,48 C42,32 52,18 62,8 C62,22 76,30 80,46 C84,60 74,70 60,70 Z" fill="#e5384d" stroke="#ffd9a8" stroke-width="2" stroke-linejoin="round" opacity="0.92"/>
    <g transform="rotate(42 62 40) translate(-6 0)">
      <polygon points="62,8 68,19 67,48 57,48 56,19" fill="#fff4ea"/>
      <polygon points="62,8 68,19 67,48 62,48" fill="#e0a090"/>
      <rect x="50" y="48" width="24" height="5" rx="2.5" fill="#f0cd78"/>
      <rect x="59" y="53" width="6" height="10" rx="1.4" fill="#6b4a1f"/>
    </g>
  </svg>`,
  bloodpact: artWrap('rgba(200,40,70,0.32)', '<path d="M34,22 C41,33 45,40 45,47 a11,9 0 1 1 -22,0 C23,40 27,33 34,22 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M86,22 C93,33 97,40 97,47 a11,9 0 1 1 -22,0 C75,40 79,33 86,22 Z" fill="#b3243a" stroke="#ffd9d2" stroke-width="2"/><path d="M52,56 H68" stroke="#ffd9a8" stroke-width="3" stroke-linecap="round"/><path d="M60,60 V30 M51,39 L60,28 L69,39" stroke="#ffd9a8" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  bulwarkdoctrine: artWrap('rgba(255,220,120,0.28)', '<rect x="30" y="20" width="42" height="48" rx="4" fill="#e8dcc0" stroke="#fff8e0" stroke-width="2" transform="rotate(-8 51 44)"/><path d="M38,32 h24 M38,40 h24 M38,48 h16" stroke="#a6833a" stroke-width="2.2" stroke-linecap="round" transform="rotate(-8 51 44)"/><g transform="translate(76 42)"><path d="M0,-24 L21,-17 L21,1 C21,15 11,22 0,26 C-11,22 -21,15 -21,1 L-21,-17 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2.2"/><path d="M0,-10 V10 M-10,0 H10" stroke="#fff7dc" stroke-width="3.4" stroke-linecap="round"/></g>'),
  glasscannon: artWrap('rgba(120,220,255,0.28)', '<g transform="rotate(-18 60 42)"><rect x="30" y="30" width="50" height="22" rx="6" fill="rgba(150,230,255,0.55)" stroke="#eafffd" stroke-width="2.2"/><path d="M40,30 V52 M52,30 V52 M64,30 V52" stroke="#eafffd" stroke-width="1.4" opacity="0.6"/><ellipse cx="80" cy="41" rx="5" ry="11" fill="#3f93b0" stroke="#eafffd" stroke-width="2"/><rect x="18" y="36" width="14" height="10" rx="3" fill="#8c98b3" stroke="#eef3fc" stroke-width="1.6"/></g><g stroke="#ffd9a8" stroke-width="2.4" stroke-linecap="round"><path d="M86,14 L92,8 M94,26 L102,24 M20,64 L26,58 M30,68 L34,62"/></g><path d="M88,44 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/>'),
  ironskin: artWrap('rgba(150,180,220,0.3)', '<path d="M38,16 L60,10 L82,16 L86,30 L78,34 V66 H42 V34 L34,30 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/><path d="M48,16 L60,22 L72,16 M60,22 V66" stroke="#c7d2e8" stroke-width="2" fill="none"/><path d="M40,40 H80 M40,54 H80" stroke="#55627d" stroke-width="2.4"/><path d="M46,28 l6,3 -6,3 M74,28 l-6,3 6,3" stroke="#ffe5a0" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  wellspring: artWrap('rgba(120,240,200,0.28)', '<ellipse cx="60" cy="64" rx="30" ry="7" fill="#1f7a7a" stroke="#8ff0e4" stroke-width="2"/><ellipse cx="60" cy="64" rx="18" ry="4" fill="none" stroke="#8ff0e4" stroke-width="1.4" opacity="0.7"/><path d="M60,64 C60,52 54,44 54,32 C54,24 57,18 60,10 C63,18 66,24 66,32 C66,44 60,52 60,64 Z" fill="#5fe0d0" stroke="#eafffd" stroke-width="2"/><path d="M42,62 C42,52 36,46 36,36 C36,30 39,24 42,20" stroke="#8ff0e4" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M78,62 C78,52 84,46 84,36 C84,30 81,24 78,20" stroke="#8ff0e4" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M86,10 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#ffe9a8"/>'),
  lingeringfog: artWrap('rgba(150,120,220,0.3)', '<path d="M24,46 C18,36 26,24 40,24 C44,12 64,10 72,22 C84,20 94,30 90,40 C98,46 94,58 82,58 H32 C22,58 18,52 24,46 Z" fill="rgba(160,130,230,0.55)" stroke="#d6bcff" stroke-width="2"/><path d="M42,34 C48,28 58,28 64,34 M50,46 C56,40 66,40 72,46" stroke="#f0e8ff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M60,62 V74 M52,68 L60,76 L68,68" stroke="#d6bcff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  huntersmark: artWrap('rgba(255,120,90,0.3)', '<circle cx="60" cy="40" r="26" fill="none" stroke="#ffd0c8" stroke-width="2.6"/><circle cx="60" cy="40" r="16" fill="rgba(255,90,90,0.25)" stroke="#ff8a70" stroke-width="2.2"/><path d="M60,6 V22 M60,58 V74 M26,40 H42 M78,40 H94" stroke="#ffe9dc" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="40" r="5" fill="#ff5c5c"/><path d="M84,14 L74,24 M78,12 L86,18" stroke="#ffd9d2" stroke-width="2.4" stroke-linecap="round"/>'),
  rampartrite: artWrap('rgba(120,255,170,0.26)', '<path d="M60,10 L84,19 L84,39 C84,54 73,63 60,68 C47,63 36,54 36,39 L36,19 Z" fill="rgba(63,158,99,0.5)" stroke="#d2ffd9" stroke-width="2.4"/><circle cx="60" cy="40" r="11" fill="none" stroke="#eafff0" stroke-width="2.4"/><path d="M60,32 L66,44 H54 Z" fill="#eafff0"/><path d="M34,70 H86 M42,76 H78" stroke="#7fe0a0" stroke-width="2.8" stroke-linecap="round"/><path d="M52,6 V12 M60,4 V12 M68,6 V12" stroke="#d2ffd9" stroke-width="2.2" stroke-linecap="round"/>'),
  sharedpyre: artWrap('rgba(255,140,80,0.3)', '<path d="M46,68 C34,58 34,44 44,36 C44,44 48,46 50,48 C48,34 56,22 60,10 C64,22 72,34 70,48 C72,46 76,44 76,36 C86,44 86,58 74,68 Z" fill="#ff8a3d" stroke="#ffe3bd" stroke-width="2"/><path d="M60,68 C52,60 52,50 60,38 C68,50 68,60 60,68 Z" fill="#ffe9a8"/><path d="M22,52 C26,44 34,42 40,46 M98,52 C94,44 86,42 80,46" stroke="#b48ef0" stroke-width="2.6" fill="none" stroke-linecap="round"/>'),
  timebomb: artWrap('rgba(255,100,90,0.3)', '<circle cx="56" cy="46" r="22" fill="#2a2030" stroke="#ffd0c8" stroke-width="2.6"/><circle cx="56" cy="46" r="15" fill="none" stroke="#ff9d8f" stroke-width="1.8"/><path d="M56,36 V46 L64,50" stroke="#ffe9dc" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M68,26 Q78,16 86,20" stroke="#ffe3bd" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M84,10 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/><path d="M34,20 L38,26 M26,32 L32,34" stroke="#ffd0c8" stroke-width="2.4" stroke-linecap="round"/>'),

  // ---- Asides ----
  embercurse: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(180,120,255,0.3)"/>
    <path d="M60,8 C71,25 79,37 72,52 C68,61 52,62 47,52 C43,43 49,35 54,29 C54,36 57,40 59,41 C59,31 59,19 60,8 Z" fill="#7a3df0" stroke="#d6bcff" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="58" cy="50" r="5" fill="#2a1555" stroke="#d6bcff" stroke-width="1.4"/>
    <g transform="translate(84 22)"><path d="M8,0 L0,16 H6 L2,32 L16,12 H8 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="1.2" stroke-linejoin="round"/></g>
    <path d="M22,52 H34 M22,40 H30" stroke="#d6bcff" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  thornbond: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,170,0.24)"/>
    <path d="M60,10 L86,19 L86,41 C86,56 74,65 60,70 C46,65 34,56 34,41 L34,19 Z" fill="rgba(63,158,99,0.35)" stroke="#d2ffd9" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M22,60 Q42,40 60,48 T98,34" stroke="#7fe0a0" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M34,50 L28,34 L44,44 Z" fill="#d2ffd9"/>
    <path d="M56,46 L58,24 L70,40 Z" fill="#8fe3a0"/>
    <path d="M76,44 L86,26 L92,42 Z" fill="#d2ffd9"/>
    <path d="M46,54 L40,68 L56,60 Z" fill="#8fe3a0"/>
  </svg>`,
  warbanner: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,220,120,0.28)"/>
    <rect x="34" y="8" width="5.5" height="64" rx="2.5" fill="#634522" stroke="#c99a3a" stroke-width="1"/>
    <circle cx="36.8" cy="7" r="4.5" fill="#f0cd78" stroke="#fff3cf" stroke-width="1.2"/>
    <path d="M39.5,12 L94,20 L94,44 L39.5,36 Z" fill="#c94044" stroke="#ffd9d2" stroke-width="2" stroke-linejoin="round"/>
    <path d="M39.5,12 L94,20 L94,26 L39.5,18 Z" fill="#e25a5e" opacity="0.8"/>
    <path d="M64,34 V22 M57,28 L64,20 L71,28" stroke="#ffe9a8" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  echo: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(180,140,255,0.28)"/>
    <g transform="translate(48 42) rotate(-10)">
      <rect x="-13" y="-19" width="26" height="38" rx="4" fill="#4d3a8a" stroke="#b48ef0" stroke-width="2"/>
      <path d="M-7,-10 h14 M-7,-4 h14 M-7,2 h9" stroke="#d6bcff" stroke-width="1.6" opacity="0.7"/>
    </g>
    <g transform="translate(66 40) rotate(8)">
      <rect x="-13" y="-19" width="26" height="38" rx="4" fill="#7a5fd0" stroke="#e0d0ff" stroke-width="2"/>
      <path d="M-7,-10 h14 M-7,-4 h14 M-7,2 h9" stroke="#f0e8ff" stroke-width="1.6" opacity="0.85"/>
    </g>
    <path d="M96,18 A36,36 0 0 1 104,48" stroke="#d6bcff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <polygon points="104,56 96,46 108,44" fill="#d6bcff"/>
    <path d="M24,62 A36,36 0 0 1 16,32" stroke="#d6bcff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <polygon points="16,24 24,34 12,36" fill="#d6bcff"/>
  </svg>`,

  // ---- Expansion instants ----
  adrenaline: artWrap('rgba(120,240,230,0.26)', '<path d="M46,10 L30,42 L44,42 L38,72 L64,34 L50,34 Z" fill="#ffe9a8" stroke="#8ff0e4" stroke-width="2"/><path d="M14,50 L26,40 M16,62 L24,56" stroke="#5fe0d0" stroke-width="2.4" stroke-linecap="round"/><g transform="rotate(-14 86 34)"><rect x="75" y="18" width="22" height="32" rx="3.5" fill="#eef3fc" stroke="#8fa0c0" stroke-width="1.6"/><path d="M80,27 h12 M80,33 h12 M80,39 h7" stroke="#7d8ba3" stroke-width="1.8" stroke-linecap="round"/></g><g transform="translate(8 8) rotate(10 86 44)"><rect x="75" y="26" width="22" height="32" rx="3.5" fill="#cfe8ff" stroke="#8fa0c0" stroke-width="1.6"/><path d="M80,35 h12 M80,41 h12 M80,47 h7" stroke="#7d8ba3" stroke-width="1.8" stroke-linecap="round"/></g>'),
  flashward: artWrap('rgba(120,240,230,0.26)', '<path d="M60,12 L86,22 L86,44 C86,60 74,69 60,74 C46,69 34,60 34,44 L34,22 Z" fill="#5fb8c9" stroke="#eafffd" stroke-width="2.4"/><path d="M60,26 L66,38 L60,52 L54,38 Z" fill="#fff7dc"/><path d="M20,30 H36 M16,44 H32 M20,58 H36" stroke="#8ff0e4" stroke-width="2.6" stroke-linecap="round"/><path d="M84,16 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#eafffd"/>'),
  taunt: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="tnBg" cx="48%" cy="42%" r="58%"><stop offset="0%" stop-color="#5a2030"/><stop offset="100%" stop-color="#1c0a12"/></radialGradient>
      <linearGradient id="tnSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef2fb"/><stop offset="50%" stop-color="#9fabc4"/><stop offset="100%" stop-color="#5c6885"/></linearGradient>
      <linearGradient id="tnPlume" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff6b6b"/><stop offset="100%" stop-color="#a81f28"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="35" fill="url(#tnBg)"/>
    <path d="M34,30 C32,14 48,4 66,8 C78,10 84,20 80,28 C68,18 48,18 34,30 Z" fill="url(#tnPlume)" stroke="#ffd0c8" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M34,42 C34,26 43,20 56,20 C69,20 78,26 78,42 V50 C78,58 71,63 64,61 V48 H48 V61 C41,63 34,58 34,50 Z" fill="url(#tnSteel)" stroke="#f4f7ff" stroke-width="2" stroke-linejoin="round"/>
    <path d="M36,34 C42,24 52,22 56,22 C62,22 72,25 77,34" stroke="#f0cd78" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M45,36 H67 V45 H61 V56 H51 V45 H45 Z" fill="#191322" stroke="#3a2a4a" stroke-width="1"/>
    <ellipse cx="50" cy="40.5" rx="3" ry="1.8" fill="#ff6b6b"/>
    <ellipse cx="62" cy="40.5" rx="3" ry="1.8" fill="#ff6b6b"/>
    <circle cx="62" cy="40.5" r="1.2" fill="#ffffff"/>
    <path d="M40,50 C40,42 43,36 48,32" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M84,30 q6,10 0,20 M91,24 q9,16 0,32" stroke="#ffb3a3" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M25,30 l6,4 M23,38 l6,-2" stroke="#ff8a70" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  focus: artWrap('rgba(255,190,90,0.28)', '<path d="M18,40 Q60,14 102,40 Q60,66 18,40 Z" fill="rgba(255,220,120,0.22)" stroke="#ffe9a8" stroke-width="2.6"/><circle cx="60" cy="40" r="13" fill="#fff7dc" stroke="#ffd9a8" stroke-width="2.2"/><circle cx="60" cy="40" r="6.5" fill="#3a2a0a"/><circle cx="62.5" cy="37.5" r="2" fill="#ffffff"/><path d="M60,4 V14 M60,66 V76 M24,40 H34 M86,40 H96" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/><path d="M94,20 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#fff3c4"/>'),
};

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

const DEFAULT_ART: Record<CardType, string> = {
  attack: artWrap('rgba(201,64,68,0.26)', '<g transform="rotate(45 60 40)"><path d="M60 5 66 16v32H54V16z" fill="#ffd9d2"/><rect x="44" y="48" width="32" height="6" rx="3" fill="#f07578"/><rect x="56.6" y="54" width="6.8" height="11" rx="3" fill="#ffd9d2"/><circle cx="60" cy="69" r="4.4" fill="#f07578"/></g><path d="M26 22 34 26M22 36H31M78 66l7-3" stroke="#f07578" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>'),
  skill: artWrap('rgba(47,120,201,0.28)', '<path d="M60 9 88 20v14c0 13-11 23-28 29-17-6-28-16-28-29V20z" fill="rgba(160,210,255,0.24)" stroke="#cfe8ff" stroke-width="3.4" stroke-linejoin="round"/><path d="M60 17.5 81 25.8v8.4c0 9.8-8.3 17.4-21 22.3-12.7-4.9-21-12.5-21-22.3v-8.4z" fill="none" stroke="#cfe8ff" stroke-width="1.5" opacity=".55"/><path d="M60 29 67.5 40 60 51 52.5 40z" fill="rgba(207,232,255,0.3)" stroke="#cfe8ff" stroke-width="2.6" stroke-linejoin="round"/>'),
  power: artWrap('rgba(201,154,58,0.3)', '<path d="M34 58 38 30l13 12 9-17 9 17 13-12 4 28z" fill="rgba(255,230,150,0.4)" stroke="#ffe9a8" stroke-width="3" stroke-linejoin="round"/><path d="M34 58h52v8H34z" fill="rgba(255,230,150,0.55)" stroke="#ffe9a8" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="26" r="2.6" fill="#fff7dc"/><circle cx="60" cy="21" r="2.6" fill="#fff7dc"/><circle cx="82" cy="26" r="2.6" fill="#fff7dc"/>'),
  aside: artWrap('rgba(63,158,99,0.3)', '<path d="M86 15C57 17 35 36 31 68c20-2 38-11 48-27 8-12 9-19 7-26z" fill="rgba(160,255,190,0.26)" stroke="#d2ffd9" stroke-width="3.2" stroke-linejoin="round"/><path d="M34 66C46 49 60 34 82 19" fill="none" stroke="#d2ffd9" stroke-width="2.6" stroke-linecap="round"/><path d="M47 54l-11 2M55 44l-2-11M63 35l10 4" stroke="#d2ffd9" stroke-width="2" stroke-linecap="round" opacity=".8"/>'),
  instant: artWrap('rgba(31,122,122,0.32)', '<path d="M68 9 34 47h20l-7 26 35-39H62z" fill="rgba(160,255,245,0.32)" stroke="#d2fffb" stroke-width="3.2" stroke-linejoin="round"/><path d="M24 22h12M20 34h9M84 52h12M80 62h8" stroke="#d2fffb" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>'),
};

const DEFAULT_PILL: Record<CardType, { icon: PillIcon; value: number }> = {
  attack: { icon: 'sword', value: 0 },
  skill: { icon: 'shield', value: 0 },
  power: { icon: 'strength', value: 0 },
  aside: { icon: 'leaf', value: 0 },
  instant: { icon: 'bolt', value: 0 },
};

/** Cards without bespoke art fall back to their type's emblem. */
export function cardArtFor(cardId: CardId): string {
  return CARD_ART[cardId] ?? DEFAULT_ART[CARDS[cardId].type];
}

/** Cards without hand-written HTML rules text fall back to their plain text, numbers bolded. */
export function cardDescHtmlFor(cardId: CardId): string {
  const bespoke = CARD_DESC_HTML[cardId];
  if (bespoke) return bespoke;
  return escapeHtml(CARDS[cardId].text).replace(/(\d+)/g, '<b>$1</b>');
}

export function pillInfoFor(cardId: CardId): { icon: PillIcon; value: number } {
  return PILL_INFO[cardId] ?? DEFAULT_PILL[CARDS[cardId].type];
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
