import type { CardId, CardType } from './types';

/** Static inline SVG art and presentation constants for cards (no image assets). */

function artWrap(bg: string, inner: string): string {
  return `<svg viewBox="0 0 120 80" width="100%" height="100%"><circle cx="60" cy="40" r="34" fill="${bg}"/>${inner}</svg>`;
}

export const CARD_ART: Record<CardId, string> = {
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
  cleave: artWrap('rgba(255,120,80,0.28)', '<path d="M16,64 Q44,24 102,22" stroke="#ffe9dc" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M26,68 Q54,36 98,33" stroke="#ffb199" stroke-width="2.4" fill="none" stroke-linecap="round"/><g transform="translate(84 34) rotate(14)"><path d="M0,-18 L17,-12 L17,4 C17,15 9 21 0 25 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.2"/><path d="M0,-18 L0,25" stroke="#ff8a70" stroke-width="2.2"/></g><polygon points="68,58 74,60 70,65" fill="#ffd9d2"/>'),
  executioner: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,70,70,0.3)"/>
    <circle cx="60" cy="34" r="18" fill="#241218" stroke="#ffd0c8" stroke-width="2"/>
    <circle cx="53" cy="32" r="3.4" fill="#ff6b6b"/><circle cx="67" cy="32" r="3.4" fill="#ff6b6b"/>
    <path d="M55,41 L60,45 L65,41" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M57,45 V51 M63,45 V51" stroke="#ffd0c8" stroke-width="1.8" stroke-linecap="round"/>
    <g transform="rotate(24 60 44)">
      <rect x="57" y="6" width="6" height="68" rx="3" fill="#5a3a24" stroke="#d6a86a" stroke-width="1.2"/>
      <path d="M63,8 C86,8 98,20 96,36 C94,48 84,52 63,48 Z" fill="#d9dde8" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M63,14 C80,14 89,23 88,34 C87,42 80,46 63,43 Z" fill="#aab3c8"/>
      <path d="M90,16 C98,23 99,34 90,46" stroke="#ff6b6b" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M18,62 L34,54 L38,62 L22,70 Z" fill="#ff6b6b" opacity="0.55"/>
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
    <path d="M48,8 C58,24 64,34 64,45 a16,15 0 1 1 -32,0 C32,34 38,24 48,8 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M42,40 C42,48 44,54 48,56" stroke="#ff9aa6" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <g transform="translate(78 24)"><path d="M8,0 L0,18 H7 L3,36 L18,14 H10 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="1.4" stroke-linejoin="round"/></g>
    <rect x="86" y="22" width="15" height="20" rx="2.5" fill="#eef3fc" stroke="#8fa0c0" stroke-width="1.2" transform="rotate(12 94 32)"/>
    <path d="M90,28 h8 M90,33 h6" stroke="#7d8ba3" stroke-width="1.5" transform="rotate(12 94 32)"/>
  </svg>`,
  venomstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(150,240,140,0.24)"/>
    <g transform="rotate(42 52 40) translate(-6 0)">
      <polygon points="62,3 69,15 68,51 56,51 55,15" fill="#eaffd9"/>
      <polygon points="62,3 69,15 68,51 62,51" fill="#9fd98a"/>
      <rect x="47" y="51" width="30" height="5" rx="2.5" fill="#c8a24a"/>
      <rect x="58.5" y="56" width="7" height="11" rx="1.5" fill="#5a4a24"/>
    </g>
    <path d="M86,16 C94,28 98,36 98,44 a11,9 0 1 1 -22,0 C76,36 80,28 86,16 Z" fill="#7ed957" stroke="#d9ffb0" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="82" cy="46" r="2.4" fill="#eaffd9"/><circle cx="91" cy="50" r="1.8" fill="#eaffd9"/>
    <path d="M28,22 q4,8 0,14 M36,46 q5,9 1,16" stroke="#b48ef0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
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
    <g transform="rotate(38 56 38)">
      <polygon points="56,4 62,15 61,32 51,32 50,15" fill="#b9c4da" stroke="#eef3fc" stroke-width="1.6"/>
      <polygon points="52,42 60,42 61,54 56,62 51,54" fill="#8491ab" stroke="#eef3fc" stroke-width="1.6"/>
      <rect x="44" y="60" width="24" height="5" rx="2.5" fill="#e5bf62"/>
      <rect x="53.5" y="65" width="5" height="9" rx="1.2" fill="#634522"/>
      <path d="M51,34 L55,38 L52,41" stroke="#b8f7ff" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <g stroke="#b8f7ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M86,24 L92,32 L98,24"/><path d="M86,40 L92,48 L98,40"/>
    </g>
    <circle cx="82" cy="60" r="2" fill="#b8f7ff"/>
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
  hamstring: artWrap('rgba(140,110,200,0.28)', '<path d="M46,72 L58,50 L50,38" stroke="#e8e0ff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M22,20 Q50,28 78,22" stroke="#ffd0c8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M60,22 L70,36 M66,20 L76,34" stroke="#ff7d9c" stroke-width="2.4" stroke-linecap="round"/><path d="M86,28 l4,10 M78,34 l8,6 M92,42 l7,4" stroke="#c9b8ff" stroke-width="2.4" stroke-linecap="round"/>'),
  opportunist: artWrap('rgba(255,200,90,0.26)', '<g transform="translate(80 40)"><path d="M0,-24 L8,-18 L8,-4 C8,8 3,16 0,20 C-3,16 -8,8 -8,-4 L-8,-18 Z" fill="#7d5a2a" stroke="#ffe0a8" stroke-width="1.8"/><path d="M-2,-8 L2,-12 L2,4 L6,0 L6,10 L-2,10 Z" fill="#ffd166"/><path d="M-12,-16 L-6,-20 M12,10 L6,14" stroke="#ffb199" stroke-width="2.2" stroke-linecap="round"/></g><g transform="rotate(-34 52 40)"><polygon points="34,38 74,36 88,40 74,44 34,42" fill="#fff4ea" stroke="#e5bf62" stroke-width="1.4" stroke-linejoin="round"/><rect x="20" y="34" width="10" height="12" rx="3" fill="#e5bf62"/><rect x="8" y="36" width="12" height="8" rx="3" fill="#6b4a1f"/></g><path d="M36,16 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/>'),
  finisher: artWrap('rgba(40,10,20,0.55)', '<path d="M20,64 H38 L44,54 L50,70 L57,46 L64,66 L70,56 L78,64 H100" stroke="#ff6b6b" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="32" r="17" fill="#1c1016" stroke="#ffd0c8" stroke-width="2"/><circle cx="53" cy="30" r="3.2" fill="#ff6b6b"/><circle cx="67" cy="30" r="3.2" fill="#ff6b6b"/><path d="M54,39 L60,43 L66,39" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M60,4 V14 M60,50 V58" stroke="#ffd0c8" stroke-width="2" stroke-linecap="round"/><path d="M48,32 H72" stroke="#ff6b6b" stroke-width="1.4" opacity="0.5"/>'),
  shieldbash: artWrap('rgba(120,190,255,0.3)', '<g transform="translate(46 40) rotate(-12)"><path d="M0,-24 L22,-16 L22,2 C22,15 12,22 0,27 C-12,22 -22,15 -22,2 L-22,-16 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-24 L22,-16 L22,2 C22,15 12,22 0,27 Z" fill="#74809a"/><path d="M0,-13 L7,-4 L0,10 L-7,-4 Z" fill="#ffe5a0"/></g><g stroke="#ffe3a8" stroke-width="3" stroke-linecap="round"><path d="M72,24 L84,16 M78,40 L94,40 M72,56 L84,64"/></g><path d="M86,18 L78,22 M92,40 L82,40 M86,62 L78,58" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>'),
  barrage: artWrap('rgba(255,160,80,0.26)', '<g fill="#fff1e0" stroke="#c98a4a" stroke-width="1"><g transform="rotate(38 60 40)"><polygon points="20,36 34,38 44,40 34,42 20,44"/><polygon points="48,34 62,38 74,40 62,42 48,46"/><polygon points="78,36 92,38 102,40 92,42 78,44"/></g></g><g stroke="#ffe3c4" stroke-width="1.8" stroke-linecap="round" opacity="0.65"><path d="M18,20 L40,28 M26,58 L48,52 M72,18 L90,26 M76,62 L94,54"/></g><circle cx="60" cy="40" r="5" fill="#ffd166" opacity="0.8"/>'),
  lifedrinker: artWrap('rgba(200,40,70,0.32)', '<g transform="rotate(36 52 40)"><polygon points="40,10 48,20 47,52 33,52 32,20" fill="#fff0ea" stroke="#e0a090" stroke-width="1.4"/><path d="M48,20 L58,26 L56,32 L47,28 Z" fill="#ffe0d2"/><rect x="26" y="52" width="28" height="6" rx="3" fill="#c94044"/><rect x="36" y="58" width="8" height="12" rx="2" fill="#54301c"/></g><path d="M84,14 C92,26 96,34 96,42 a11,9 0 1 1 -22,0 C74,34 78,26 84,14 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M80,40 q4,6 8,0" stroke="#ffd0d8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M70,54 C76,58 82,60 88,58" stroke="#ff9aa6" stroke-width="2.2" fill="none" stroke-linecap="round"/>'),
  gambit: artWrap('rgba(255,90,90,0.3)', '<g transform="translate(42 42) rotate(-12)"><rect x="-16" y="-16" width="32" height="32" rx="5" fill="#f4e8d0" stroke="#fff8e0" stroke-width="2"/><circle cx="-7" cy="-7" r="3.2" fill="#c94044"/><circle cx="7" cy="7" r="3.2" fill="#c94044"/><circle cx="7" cy="-7" r="3.2" fill="#c94044"/><circle cx="-7" cy="7" r="3.2" fill="#c94044"/><circle cx="0" cy="0" r="3.2" fill="#5a1a1a"/></g><g transform="translate(82 42) rotate(18)"><rect x="-13" y="-13" width="26" height="26" rx="4" fill="#e8d8bc" stroke="#fff8e0" stroke-width="1.8"/><circle cx="0" cy="0" r="4" fill="#c94044"/></g><path d="M56,16 C60,22 62,26 62,30 a6,5 0 1 1 -12,0 C50,26 52,22 56,16 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.4"/>'),
  plaguedart: artWrap('rgba(150,240,140,0.24)', '<g transform="rotate(-32 58 40)"><path d="M28,40 L66,36 L76,40 L66,44 L28,42 Z" fill="#d9ffb0" stroke="#7ed957" stroke-width="1.4" stroke-linejoin="round"/><path d="M76,40 L88,36 L84,40 L88,44 Z" fill="#eaffd9"/><rect x="20" y="36" width="10" height="8" rx="3" fill="#2f6b33"/></g><path d="M36,50 C40,58 42,62 42,66 a6,5 0 1 1 -12,0 C30,62 32,58 36,50 Z" fill="#7ed957" stroke="#d9ffb0" stroke-width="1.6"/><path d="M82,18 q4,8 0,14 M90,30 q3,6 0,10" stroke="#b48ef0" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  wreckingball: artWrap('rgba(255,130,80,0.3)', '<g stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round"><path d="M8,40 Q34,24 56,40"/></g><g transform="translate(78 40)"><circle cx="0" cy="0" r="19" fill="#55627d" stroke="#eef3fc" stroke-width="2.6"/><path d="M-12,-8 L-2,-14 L2,-2 L12,-6" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="-18" y="-5" width="8" height="10" rx="2" fill="#3a4560"/></g><g fill="#9aa6bd" stroke="#eef3fc" stroke-width="1.4"><rect x="20" y="16" width="16" height="9" rx="1.5"/><rect x="38" y="28" width="16" height="9" rx="1.5"/><rect x="18" y="46" width="16" height="9" rx="1.5" transform="rotate(12 26 50)"/><rect x="40" y="58" width="14" height="8" rx="1.5"/></g><path d="M26,30 L34,38 L28,44 M44,44 L50,52" stroke="#ff8a70" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  riposte: artWrap('rgba(255,210,120,0.28)', '<g transform="rotate(42 60 40)"><polygon points="60,6 66,16 65,48 55,48 54,16" fill="#fff4ea"/><rect x="46" y="48" width="28" height="5" rx="2.5" fill="#e5bf62"/><rect x="57" y="53" width="6" height="11" rx="1.4" fill="#634522"/></g><g transform="rotate(-48 56 44)" opacity="0.8"><polygon points="56,18 61,26 60,50 52,50 51,26" fill="#7d8ba3" stroke="#eef3fc" stroke-width="1.6"/></g><path d="M70,22 l4,8 -4,8 -4,-8 Z M78,34 l3,6 -3,6 -3,-6 Z" fill="#ffe9a8"/><circle cx="72" cy="30" r="3" fill="#ffffff" opacity="0.85"/>'),
  hemorrhage: artWrap('rgba(200,40,70,0.3)', '<path d="M60,12 C67,24 71,32 71,40 a11,9 0 1 1 -22,0 C49,32 53,24 60,12 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M55,37 q5,6 10,0" stroke="#ffd0d8" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M34,24 C30,32 30,44 36,52 M86,24 C90,32 90,44 84,52" stroke="#b48ef0" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="30" cy="58" r="3" fill="#e5384d"/><circle cx="90" cy="58" r="3" fill="#e5384d"/><circle cx="42" cy="66" r="2.2" fill="#ff9aa6"/><circle cx="78" cy="66" r="2.2" fill="#ff9aa6"/>'),

  // ---- Skills ----
  bulwark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.25)"/>
    <path d="M60,12 L84,21 L84,41 C84,56 73,65 60,70 C47,65 36,56 36,41 L36,21 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M60,12 L84,21 L84,41 C84,56 73,65 60,70 Z" fill="#74809a"/>
    <circle cx="60" cy="40" r="7" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.4"/>
    <path d="M42,28 A20,20 0 0 1 50,23" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>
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
    <circle cx="60" cy="40" r="34" fill="rgba(180,140,255,0.26)"/>
    <g transform="translate(74 38) scale(0.62)">
      <path d="M0,-28 L28,-19 L28,0 C28,14 17,23 0,29 C-17,23 -28,14 -28,0 L-28,-19 Z" fill="#f0cf78" stroke="#fff3cf" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0,-28 L28,-19 L28,0 C28,14 17,23 0,29 Z" fill="#c99a3a"/>
    </g>
    <path d="M76,58 C60,66 42,64 30,52" stroke="#d6bcff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <polygon points="24,45 38,47 29,59" fill="#d6bcff"/>
    <circle cx="32" cy="24" r="2.2" fill="#d6bcff"/>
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
  phalanx: artWrap('rgba(120,190,255,0.28)', '<g transform="translate(46 40)"><path d="M0,-27 L21,-19 L21,0 C21,14 11,22 0,27 C-11,22 -21,14 -21,0 L-21,-19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-27 L21,-19 L21,0 C21,14 11,22 0,27 Z" fill="#74809a"/><path d="M0,-14 L8,-4 L0,10 L-8,-4 Z" fill="#ffe5a0"/></g><g transform="translate(76 40)"><path d="M0,-27 L21,-19 L21,0 C21,14 11,22 0,27 C-11,22 -21,14 -21,0 L-21,-19 Z" fill="#a9b8d4" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-27 L21,-19 L21,0 C21,14 11,22 0,27 Z" fill="#8393b0"/><path d="M0,-14 L8,-4 L0,10 L-8,-4 Z" fill="#ffe5a0"/></g>'),
  fortifyline: artWrap('rgba(120,190,255,0.26)', '<g transform="translate(60 58)"><rect x="-28" y="-8" width="56" height="10" rx="3" fill="#55627d" stroke="#cfe8ff" stroke-width="1.8"/><rect x="-21" y="-18" width="42" height="10" rx="3" fill="#6d7c9c" stroke="#cfe8ff" stroke-width="1.8"/><rect x="-14" y="-28" width="28" height="10" rx="3" fill="#8fa0c0" stroke="#eef3fc" stroke-width="1.8"/><path d="M0,-38 V-30 M-4,-34 H4" stroke="#ffe5a0" stroke-width="2.6" stroke-linecap="round"/></g><path d="M24,26 L34,18 M96,26 L86,18" stroke="#cfe8ff" stroke-width="3" stroke-linecap="round"/>'),
  reinforce: artWrap('rgba(140,200,255,0.28)', '<g transform="translate(50 42)"><path d="M0,-27 L23,-19 L23,1 C23,15 12,23 0,28 C-12,23 -23,15 -23,1 L-23,-19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.4"/><path d="M0,-27 L23,-19 L23,1 C23,15 12,23 0,28 Z" fill="#74809a"/><rect x="-12" y="-4" width="24" height="8" rx="2" fill="#ffe5a0"/></g><g transform="translate(86 24) rotate(14)"><rect x="-5" y="-14" width="10" height="28" rx="2" fill="#c99a3a" stroke="#fff3cf" stroke-width="1.2"/><path d="M-13,-14 H13 V-7 H-13 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.2"/></g><path d="M84,54 h12 M90,48 v12" stroke="#ffe9a8" stroke-width="3.2" stroke-linecap="round"/>'),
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
  bloodpact: artWrap('rgba(200,40,70,0.32)', '<path d="M40,16 C48,28 52,36 52,44 a12,10 0 1 1 -24,0 C28,36 32,28 40,16 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="2"/><path d="M76,16 C84,28 88,36 88,44 a12,10 0 1 1 -24,0 C64,36 68,28 76,16 Z" fill="#b3243a" stroke="#ffd9d2" stroke-width="2"/><path d="M50,52 C56,60 64,62 72,58" stroke="#ffd9a8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M62,54 L72,58 L66,66" stroke="#ffd9a8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60,8 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 z" fill="#ffe9a8"/>'),
  bulwarkdoctrine: artWrap('rgba(255,220,120,0.28)', '<rect x="30" y="20" width="42" height="48" rx="4" fill="#e8dcc0" stroke="#fff8e0" stroke-width="2" transform="rotate(-8 51 44)"/><path d="M38,32 h24 M38,40 h24 M38,48 h16" stroke="#a6833a" stroke-width="2.2" stroke-linecap="round" transform="rotate(-8 51 44)"/><g transform="translate(76 42)"><path d="M0,-24 L21,-17 L21,1 C21,15 11,22 0,26 C-11,22 -21,15 -21,1 L-21,-17 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2.2"/><path d="M0,-10 V10 M-10,0 H10" stroke="#fff7dc" stroke-width="3.4" stroke-linecap="round"/></g>'),
  glasscannon: artWrap('rgba(120,220,255,0.28)', '<g transform="translate(48 44)"><circle cx="0" cy="0" r="20" fill="#5fb8d9" stroke="#eafffd" stroke-width="2.2" opacity="0.85"/><path d="M-12,-8 L0,-16 L12,-8 M-14,4 L0,14 L14,4 M0,-18 V18" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.75"/><rect x="16" y="-6" width="30" height="12" rx="5" fill="#8c98b3" stroke="#eef3fc" stroke-width="2" transform="rotate(-24 46 0)"/></g><g stroke="#ffd9a8" stroke-width="2.4" stroke-linecap="round"><path d="M22,18 L28,10 M92,66 L84,58 M94,20 L86,26 M24,62 L32,56"/></g><path d="M84,48 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8"/>'),
  ironskin: artWrap('rgba(150,180,220,0.3)', '<path d="M38,16 L60,10 L82,16 L86,30 L78,34 V66 H42 V34 L34,30 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/><path d="M48,16 L60,22 L72,16 M60,22 V66" stroke="#c7d2e8" stroke-width="2" fill="none"/><path d="M40,40 H80 M40,54 H80" stroke="#55627d" stroke-width="2.4"/><path d="M46,28 l6,3 -6,3 M74,28 l-6,3 6,3" stroke="#ffe5a0" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  wellspring: artWrap('rgba(120,240,200,0.28)', '<ellipse cx="60" cy="64" rx="30" ry="8" fill="#1f7a7a" stroke="#8ff0e4" stroke-width="2"/><path d="M60,64 C60,50 52,42 52,30 C52,22 56,16 60,8 C64,16 68,22 68,30 C68,42 60,50 60,64 Z" fill="#5fe0d0" stroke="#eafffd" stroke-width="2" opacity="0.9"/><path d="M42,64 C42,52 36,46 36,36 C36,30 39,24 42,20" stroke="#8ff0e4" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M78,64 C78,52 84,46 84,36 C84,30 81,24 78,20" stroke="#8ff0e4" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M84,12 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#ffe9a8"/>'),
  lingeringfog: artWrap('rgba(150,120,220,0.3)', '<path d="M24,46 C18,36 26,24 40,24 C44,12 64,10 72,22 C84,20 94,30 90,40 C98,46 94,58 82,58 H32 C22,58 18,52 24,46 Z" fill="rgba(160,130,230,0.55)" stroke="#d6bcff" stroke-width="2"/><path d="M42,34 C48,28 58,28 64,34 M50,46 C56,40 66,40 72,46" stroke="#f0e8ff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M60,62 V74 M52,68 L60,76 L68,68" stroke="#d6bcff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  huntersmark: artWrap('rgba(255,120,90,0.3)', '<circle cx="60" cy="40" r="26" fill="none" stroke="#ffd0c8" stroke-width="2.6"/><circle cx="60" cy="40" r="16" fill="rgba(255,90,90,0.25)" stroke="#ff8a70" stroke-width="2.2"/><path d="M60,6 V22 M60,58 V74 M26,40 H42 M78,40 H94" stroke="#ffe9dc" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="40" r="5" fill="#ff5c5c"/><path d="M84,14 L74,24 M78,12 L86,18" stroke="#ffd9d2" stroke-width="2.4" stroke-linecap="round"/>'),
  rampartrite: artWrap('rgba(120,255,170,0.26)', '<path d="M60,8 L84,17 L84,37 C84,52 73,61 60,66 C47,61 36,52 36,37 L36,17 Z" fill="rgba(63,158,99,0.5)" stroke="#d2ffd9" stroke-width="2.4"/><path d="M38,68 H82 M46,74 H74" stroke="#7fe0a0" stroke-width="2.8" stroke-linecap="round"/><path d="M60,50 V28 M51,37 L60,26 L69,37" stroke="#eafff0" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="58" r="2.4" fill="#eafff0"/>'),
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
  adrenaline: artWrap('rgba(120,240,230,0.26)', '<path d="M60,12 L44,42 L58,42 L52,70 L76,34 L62,34 Z" fill="#ffe9a8" stroke="#8ff0e4" stroke-width="2"/><path d="M24,54 L36,40 M96,54 L84,40" stroke="#5fe0d0" stroke-width="2.6" stroke-linecap="round"/><rect x="16" y="24" width="12" height="18" rx="2" fill="#eef3fc" stroke="#8fa0c0" stroke-width="1.2" transform="rotate(-14 22 33)"/><rect x="92" y="24" width="12" height="18" rx="2" fill="#eef3fc" stroke="#8fa0c0" stroke-width="1.2" transform="rotate(14 98 33)"/>'),
  flashward: artWrap('rgba(120,240,230,0.26)', '<path d="M60,12 L86,22 L86,44 C86,60 74,69 60,74 C46,69 34,60 34,44 L34,22 Z" fill="#5fb8c9" stroke="#eafffd" stroke-width="2.4"/><path d="M60,26 L66,38 L60,52 L54,38 Z" fill="#fff7dc"/><path d="M20,30 H36 M16,44 H32 M20,58 H36" stroke="#8ff0e4" stroke-width="2.6" stroke-linecap="round"/><path d="M84,16 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#eafffd"/>'),
  taunt: artWrap('rgba(180,140,255,0.28)', '<circle cx="60" cy="38" r="25" fill="rgba(90,60,160,0.5)" stroke="#d6bcff" stroke-width="2.4"/><path d="M46,42 L60,26 L74,42" stroke="#ffb3a3" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M44,58 Q60,66 76,58" stroke="#d6bcff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M60,46 V60 M53,53 L60,62 L67,53" stroke="#ffe9a8" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  focus: artWrap('rgba(255,190,90,0.28)', '<circle cx="60" cy="40" r="28" fill="none" stroke="#ffe9a8" stroke-width="2.6"/><circle cx="60" cy="40" r="16" fill="rgba(255,220,120,0.28)" stroke="#ffd9a8" stroke-width="2.4"/><circle cx="60" cy="40" r="6" fill="#fff7dc"/><path d="M60,4 V16 M60,64 V76 M24,40 H36 M84,40 H96" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/><path d="M92,22 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#fff3c4"/>'),
};

export const CARD_DESC_HTML: Record<CardId, string> = {
  strike: 'Deal <b>6</b> damage.',
  sunder: 'Deal <b>8</b> damage.<br>Apply <b>2 Vulnerable</b>.',
  defend: 'Leave a <b>5 Block</b> ward.',
  sharpen: 'Gain <b>2 Strength</b>.',
  venom: 'Poison <b>2 rounds</b>:<br><b>2</b> damage at enemy turn start.',
  regrowth: 'Heal <b>2 HP</b> at your turn start<br>for <b>3 rounds</b>.',
  cleave: 'Deal <b>4</b> damage.<br>Shatter the enemy’s <b>oldest ward</b>.',
  executioner: 'Deal <b>14</b> damage.<br><b>+10</b> if enemy is Vulnerable.',
  flurry: 'Deal <b>2</b> damage <b>3 times</b>.',
  lunge: 'Deal <b>9</b> damage.<br>Apply <b>2 Vulnerable</b> to yourself.',
  bloodletting: 'Lose <b>3 HP</b>.<br>Gain <b>2 Energy</b>. Draw a card.',
  venomstrike: 'Deal <b>5</b> damage.<br>Poison <b>2 rounds</b>: <b>3</b> damage<br>at enemy turn start.',
  doomstrike: 'Deal <b>4</b> damage.<br>Curse <b>2 rounds</b>: <b>3</b> damage<br>at enemy turn start.',
  sabotage: 'Deal <b>3</b> damage.<br>Apply <b>1 Weak</b> and <b>1 Vulnerable</b>.',
  ruin: 'Deal <b>5</b> damage.<br>Shatter <b>all</b> enemy wards.',
  bulwark: 'Leave a <b>3 Block</b> ward.',
  barricade: 'Leave a <b>9 Block</b> ward.',
  tonic: 'Heal <b>5 HP</b>.<br>Remove your Vulnerable.',
  hearthfire: 'Heal <b>3 HP</b>.<br>Leave a <b>4 Block</b> ward.',
  pilfer: 'Steal the enemy’s <b>oldest ward</b><br>as your own.',
  mirrorward: 'Duplicate your <b>newest ward</b>.',
  rally: 'Gain <b>1 Strength</b>.<br>Leave a <b>3 Block</b> ward.',
  sap: 'Apply <b>2 Weak</b>.<br>Draw a card.',
  juggernaut: 'Gain <b>3 Strength</b>.',
  whetstone: 'Gain <b>1 Strength</b>.<br>Draw a card.',
  frenzy: 'Gain <b>2 Strength</b>.<br>Apply <b>1 Vulnerable</b> to yourself.',
  embercurse: 'Curse yourself <b>3 rounds</b>:<br>lose <b>2 HP</b> and gain <b>1 Energy</b><br>at your turn start.',
  thornbond: 'Thorns <b>3 rounds</b>:<br>when a ward absorbs damage,<br>the attacker loses <b>1 HP</b>.',
  warbanner: 'Gain <b>1 Strength</b> at your turn start<br>for <b>2 rounds</b>.',
  echo: 'Repeat your <b>last aside</b> effect<br>as a fresh aside.',
  ricochet: 'Deal <b>3</b> damage.<br><b>+3</b> per ward you have (max <b>+9</b>).',
  hamstring: 'Deal <b>4</b> damage.<br>Apply <b>2 Weak</b>.',
  opportunist: 'Deal <b>5</b> damage.<br><b>+5</b> if enemy is Weak.',
  finisher: 'Deal <b>8</b> damage.<br><b>+8</b> if enemy has <b>10 HP</b> or less.',
  shieldbash: 'Deal damage equal to your<br>oldest ward’s <b>Block</b> (max <b>8</b>).<br>The ward stays.',
  barrage: 'Deal <b>3</b> damage <b>4 times</b>.',
  lifedrinker: 'Deal <b>4</b> damage.<br>Heal half the <b>HP</b> damage dealt.',
  gambit: 'Deal <b>12</b> damage.<br>Lose <b>4 HP</b>.',
  plaguedart: 'Deal <b>2</b> damage.<br>Poison <b>2 rounds</b>: <b>2</b> damage<br>at enemy turn start.',
  wreckingball: 'Deal <b>6</b> damage.<br>Deals <b>double</b> damage to wards.',
  riposte: 'Deal <b>3</b> damage.<br><b>+4</b> if the enemy hit you<br>last turn.',
  hemorrhage: 'Deal <b>3</b> damage.<br>Curse <b>3 rounds</b>: <b>4</b> damage<br>at enemy turn start.',
  phalanx: 'Leave two <b>4 Block</b> wards.',
  fortifyline: 'Leave a <b>3 Block</b> ward.<br><b>+2 Block</b> per ward you have<br>(max <b>9</b>).',
  reinforce: 'Add <b>4 Block</b> to your<br>oldest ward.',
  cleanse: 'Remove your Weak and Vulnerable.<br>Leave a <b>3 Block</b> ward.',
  siphonward: 'Shatter the enemy’s <b>newest ward</b>.<br>Heal <b>3 HP</b>.',
  spikedward: 'Leave a <b>4 Block</b> ward.<br>When shattered: deal <b>4</b> damage.',
  capacitor: 'Next turn, gain<br><b>3 bonus Energy</b>.',
  bloodpact: 'At your turn start:<br>lose <b>2 HP</b> and gain <b>1 Strength</b>.',
  bulwarkdoctrine: 'Every ward you leave<br>has <b>+1 Block</b>.',
  glasscannon: 'Gain <b>4 Strength</b>.<br>Apply <b>3 Vulnerable</b> to yourself.',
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
  focus: 'Your next attack this turn<br>deals <b>+3</b> damage.<br>Draw a card.',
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

export const PILL_INFO: Record<CardId, { icon: PillIcon; value: number }> = {
  strike: { icon: 'sword', value: 6 },
  sunder: { icon: 'sword', value: 8 },
  defend: { icon: 'shield', value: 5 },
  sharpen: { icon: 'strength', value: 2 },
  venom: { icon: 'drop', value: 2 },
  regrowth: { icon: 'leaf', value: 2 },
  cleave: { icon: 'wardShatter', value: 4 },
  executioner: { icon: 'skull', value: 14 },
  flurry: { icon: 'multiHit', value: 2 },
  lunge: { icon: 'sword', value: 9 },
  bloodletting: { icon: 'drop', value: 3 },
  venomstrike: { icon: 'drop', value: 5 },
  doomstrike: { icon: 'skull', value: 4 },
  sabotage: { icon: 'vuln', value: 3 },
  ruin: { icon: 'wardShatter', value: 5 },
  bulwark: { icon: 'shield', value: 3 },
  barricade: { icon: 'shield', value: 9 },
  tonic: { icon: 'heart', value: 5 },
  hearthfire: { icon: 'flame', value: 3 },
  pilfer: { icon: 'wardSteal', value: 0 },
  mirrorward: { icon: 'wardCopy', value: 0 },
  rally: { icon: 'banner', value: 1 },
  sap: { icon: 'weak', value: 2 },
  juggernaut: { icon: 'strength', value: 3 },
  whetstone: { icon: 'strength', value: 1 },
  frenzy: { icon: 'flame', value: 2 },
  embercurse: { icon: 'flame', value: 2 },
  thornbond: { icon: 'thorn', value: 1 },
  warbanner: { icon: 'banner', value: 1 },
  echo: { icon: 'echo', value: 0 },
  ricochet: { icon: 'multiHit', value: 3 },
  hamstring: { icon: 'weak', value: 4 },
  opportunist: { icon: 'sword', value: 5 },
  finisher: { icon: 'skull', value: 8 },
  shieldbash: { icon: 'shield', value: 8 },
  barrage: { icon: 'multiHit', value: 3 },
  lifedrinker: { icon: 'drain', value: 4 },
  gambit: { icon: 'sword', value: 12 },
  plaguedart: { icon: 'drop', value: 2 },
  wreckingball: { icon: 'wardShatter', value: 6 },
  riposte: { icon: 'sword', value: 3 },
  hemorrhage: { icon: 'drop', value: 3 },
  phalanx: { icon: 'shield', value: 4 },
  fortifyline: { icon: 'shield', value: 3 },
  reinforce: { icon: 'shield', value: 4 },
  cleanse: { icon: 'cleanse', value: 3 },
  siphonward: { icon: 'drain', value: 3 },
  spikedward: { icon: 'thorn', value: 4 },
  capacitor: { icon: 'energy', value: 3 },
  bloodpact: { icon: 'drop', value: 2 },
  bulwarkdoctrine: { icon: 'shield', value: 1 },
  glasscannon: { icon: 'strength', value: 4 },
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
  focus: { icon: 'focus', value: 3 },
};

export const PILL_ICON_SVG: Record<PillIcon, string> = {
  sword:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 2.5l-1 6-8 8-2.5-2.5 8-8 6-1z"/><path d="M5.5 15.5l3 3-1.2 1.2-1.4-1.4-3.4 3.4-1.2-1.2 3.4-3.4-1.4-1.4z"/></svg>',
  shield:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
  strength:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l6.5 7.5H14V14h4v3h-4v5h-4v-5H6v-3h4V9.5H5.5z"/></svg>',
  flame:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.5 4.2 6 5.8 6 11a6 6 0 0 1-12 0c0-2.2 1-4.2 2.6-5.6.2 1.5.9 2.5 1.9 3C10 7.5 10.5 4.5 12 2z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12 2 5 10.2 5 15a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16zM6.5 17.5C9 11 13 7.5 18 5.5 15.5 11 12 15 6.5 17.5z"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4 7.9 4c1.7 0 3.2.9 4.1 2.3C12.9 4.9 14.4 4 16.1 4 18.8 4 21 6.4 21 9.3c0 4-4 7.2-9 11.7z"/></svg>',
  skull:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 0 0-8 8c0 2.6 1.2 4.6 3 5.8V19a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3.2c1.8-1.2 3-3.2 3-5.8a8 8 0 0 0-8-8zm-3 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm-2 3h-2v4h2z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  weak:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21l7-8h-4V4H9v9H5z"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  vuln: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>',
  cards:
    '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="6" width="11" height="15" rx="2" transform="rotate(-12 8 13)"/><rect x="9" y="3" width="11" height="15" rx="2" transform="rotate(8 14 10)" opacity=".85"/></svg>',
  thorn:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20Q12 12 20 20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 14l-2-6 6 3zM16 14l2-6-6 3z"/></svg>',
  banner: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h2v20H5zM8 4h12l-3 4 3 4H8z"/></svg>',
  echo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 4a8 8 0 1 1-7.4 5h2.2A6 6 0 1 0 12 6v3L6 5l6-4v3z"/></svg>',
  wardSteal:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2l-7 2.5v5c0 4.2 2.9 8.1 7 9.5 4.1-1.4 7-5.3 7-9.5v-5L14 2z"/><path d="M1 12h8l-2.6-2.6 1.4-1.4L12.2 12l-4.4 4-1.4-1.4L9 12H1z" opacity=".55"/></svg>',
  wardCopy:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 3 2 5.1v4.6c0 3.7 2.6 7.2 6 8.5 3.4-1.3 6-4.8 6-8.5V5.1L8 3z" opacity=".55"/><path d="M16 7l-6 2.1v4.6c0 3.7 2.6 7.2 6 8.5 3.4-1.3 6-4.8 6-8.5V9.1L16 7z"/></svg>',
  wardShatter:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 10.9 4.6-1.5 8-5.9 8-10.9V5l-8-3zm-2 5 2.5 4L14 8l1.5 3.5L18 13l-3 1-1 4-2-3.5L10 17l-.5-3.5L6 12l3-1z"/></svg>',
  multiHit:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5l12 5-12 5zM13 5l8 5-8 5z"/></svg>',
  drain:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 2C11 2 4 9.6 4 14a7 7 0 0 0 11.4 5.4A7 7 0 0 0 18 14c0-4.4-7-12-7-12z"/><path d="M17 17l5 5M22 18v4h-4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bomb: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="10" cy="14" r="7"/><path d="M14 8l2-4 3 2M18 2l1.5 2.5M22 6l-2.5 1" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  energy:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11L12 2z"/><path d="M12 7v10M9 10l3-3 3 3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cleanse:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z"/><path d="M18 14l1 2.8L22 18l-3 1-1 3-1-3-3-1 3-1z" opacity=".7"/></svg>',
  focus:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4" stroke-linecap="round"/></svg>',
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
