import type { CardId } from '../../shared/types';

/** Hand-crafted instant icons. */
export const INSTANT_ICON_ART: Partial<Record<CardId, string>> = {
  readtheroom: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="readtheroom-glow" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#2f8a80"/><stop offset="100%" stop-color="#0b2424"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(95,224,208,0.2)"/>
    <path d="M30,66 V34 a30,30 0 0 1 60,0 V66 Z" fill="url(#readtheroom-glow)" stroke="#8fe8e0" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M36,66 V35 a24,24 0 0 1 48,0 V66 Z" fill="#0a2020" stroke="#2f8a82" stroke-width="1.4"/>
    <path d="M31,60 V66 M89,60 V66" stroke="#2f8a82" stroke-width="1.4" opacity="0.7"/>
    <path d="M26,66 H94" stroke="#8fe8e0" stroke-width="2" stroke-linecap="round"/>
    <path d="M44,34 Q60,23 76,34 Q60,45 44,34 Z" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.5"/>
    <circle cx="60" cy="34" r="5.8" fill="#1f7a7a"/>
    <path d="M60,29.4 l4,2.2 v4.2 c0,2.8 -2,4.5 -4,5.4 c-2,-0.9 -4,-2.6 -4,-5.4 v-4.2 Z" fill="#eafffd"/>
    <g transform="translate(68 54) rotate(-26)">
      <rect x="-8.5" y="-11" width="18" height="23" rx="2.8" fill="#061414" opacity="0.7" transform="translate(1.5 2)"/>
      <rect x="-8.5" y="-11" width="17" height="22" rx="2.6" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.3"/>
      <path d="M0,-5 L3.4,0 L0,5 L-3.4,0 Z" fill="#1f7a7a"/>
      <path d="M-4.5,8 H4.5" stroke="#1f7a7a" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>
    </g>
    <ellipse cx="66" cy="68" rx="14" ry="2.4" fill="#061414" opacity="0.55"/>
    <path d="M38,56 H46" stroke="#2f8a82" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    <circle cx="27" cy="26" r="1.7" fill="#d2fffb" opacity="0.7"/>
    <circle cx="93" cy="48" r="1.4" fill="#d2fffb" opacity="0.6"/>
    <path d="M86,16 l1.5,3.8 3.8,1.5 -3.8,1.5 -1.5,3.8 -1.5,-3.8 -3.8,-1.5 3.8,-1.5 Z" fill="#d2fffb" opacity="0.85"/>
  </svg>`,

  hexsnap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="hexsnap-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d6bcff"/><stop offset="55%" stop-color="#9fe8ff"/><stop offset="100%" stop-color="#5a8fe0"/></linearGradient>
      <radialGradient id="hexsnap-core" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#7a4fd0"/><stop offset="100%" stop-color="#241040"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(180,140,255,0.24)"/>
    <polygon points="58,8 84,23 84,53 58,68 32,53 32,23" fill="url(#hexsnap-core)" stroke="url(#hexsnap-ring)" stroke-width="2.6" stroke-linejoin="round"/>
    <polygon points="58,15 78,26.5 78,49.5 58,61 38,49.5 38,26.5" fill="#1c0e33" stroke="#9fe8ff" stroke-width="1.4" stroke-linejoin="round" opacity="0.9"/>
    <g stroke="#9fe8ff" stroke-width="1.4" stroke-linecap="round" opacity="0.9">
      <path d="M58,10 V15"/><path d="M81,24 L77,27"/><path d="M81,52 L77,49"/><path d="M58,66 V61"/><path d="M35,52 L39,49"/><path d="M35,24 L39,27"/>
    </g>
    <g transform="translate(58 38) rotate(-12)">
      <rect x="-9.5" y="-12.5" width="19" height="25" rx="2.6" fill="#f6efff" stroke="#d6bcff" stroke-width="1.3"/>
      <path d="M-4,-6 h8 M-4,-2 h8 M-4,2 h5" stroke="#7a5fd0" stroke-width="1.5" stroke-linecap="round"/>
    </g>
    <g stroke="#9fe8ff" stroke-width="1.5" stroke-linecap="round" fill="none">
      <path d="M42,14 l4,4 -5,3" opacity="0.95"/>
      <path d="M30,32 l5,2 M27,42 l5,-1" opacity="0.7"/>
    </g>
    <g transform="translate(88 38)" fill="#9fe8ff">
      <path d="M0,-7 L2,-2 L7,0 L2,2 L0,7 L-2,2 L-7,0 L-2,-2 Z"/>
      <circle cx="9" cy="-7" r="1.4" opacity="0.8"/>
      <circle cx="-8" cy="7" r="1.2" opacity="0.7"/>
    </g>
    <g fill="#9fe8ff">
      <path d="M26,12 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.9"/>
      <circle cx="94" cy="24" r="1.8" opacity="0.8"/>
      <circle cx="90" cy="58" r="1.4" opacity="0.6"/>
      <circle cx="24" cy="52" r="1.6" opacity="0.7"/>
    </g>
    <path d="M86,46 q5,6 0,12" stroke="#d6bcff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"/>
  </svg>`,

  smokestep: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(178,160,220,0.22)"/>
    <path d="M44,44 C34,40 34,26 46,24 C48,14 64,12 68,22 C78,16 88,26 82,34 C90,38 88,50 78,50 C76,58 58,58 55,50 C48,54 40,50 44,44 Z" fill="rgba(210,200,236,0.32)" stroke="#e4dcf6" stroke-width="1.1"/>
    <path d="M46,42 C38,38 40,28 50,28 C52,20 64,20 66,28 C74,24 82,32 76,38" fill="none" stroke="#f4f0ff" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
    <path d="M56,48 C50,46 50,38 58,38 C60,33 68,34 68,40" fill="none" stroke="#f4f0ff" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
    <g transform="translate(24 30) rotate(-8)">
      <path d="M4,4 h12 q3,0 3,3 v18 h10 q6,0 8,6 l2,6 q1,4 -3,4 H2 q-4,0 -4,-4 V7 q0,-3 4,-3 Z" fill="#3a3550" stroke="#d8cff0" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,41 h40" stroke="#8478a8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M6,10 h10 M6,16 h10 M6,22 h10" stroke="#8478a8" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <g transform="translate(88 50) scale(1.15)">
      <path d="M0,-12 L9,-8.5 L9,2 C9,9 4.5,13 0,15 C-4.5,13 -9,9 -9,2 L-9,-8.5 Z" fill="#5d6a86" stroke="#dfe7f6" stroke-width="1.4" stroke-linejoin="round" opacity="0.9"/>
      <path d="M0,-6 L5,-1 L0,6 L-5,-1 Z" fill="#b8c4dc" opacity="0.8"/>
    </g>
    <path d="M95,26 l-3,6 3,2 -4,7" stroke="#b48ef0" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="88" cy="18" r="1.7" fill="#d6bcff" opacity="0.8"/>
    <circle cx="100" cy="38" r="1.4" fill="#d6bcff" opacity="0.6"/>
  </svg>`,

  arcanespark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="arcanespark-crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eafffd"/><stop offset="45%" stop-color="#5fe0d0"/><stop offset="100%" stop-color="#2a6a8a"/></linearGradient>
      <radialGradient id="arcanespark-halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#9fe8ff" stop-opacity="0.45"/><stop offset="100%" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,110,255,0.26)"/>
    <path d="M60,8 L86,17 L86,39 C86,56 74,65 60,71 C46,65 34,56 34,39 L34,17 Z" fill="none" stroke="#9fe8ff" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.45"/>
    <circle cx="60" cy="42" r="26" fill="url(#arcanespark-halo)"/>
    <g transform="translate(60 54)">
      <polygon points="0,-13 13,0 0,13 -13,0" fill="url(#arcanespark-crystal)" stroke="#eafffd" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="0,-13 13,0 0,13" fill="#2a6a8a" opacity="0.35"/>
      <path d="M-3,-5 L3,0 L-2,4 L2,8" stroke="#eafffd" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M60,8 L63.4,24 L78,28 L63.4,32 L60,48 L56.6,32 L42,28 L56.6,24 Z" fill="#e0d0ff" stroke="#f6efff" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="60" cy="28" r="3.2" fill="#ffffff"/>
    <g stroke="#9fe8ff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="M46,32 q-7,8 -3,16"/>
      <path d="M74,32 q7,8 3,16"/>
    </g>
    <g transform="translate(88 60) rotate(10)">
      <rect x="-8" y="-10" width="16" height="20" rx="2.4" fill="#f6efff" stroke="#d6bcff" stroke-width="1.2"/>
      <path d="M0,-4 L3,0 L0,4 L-3,0 Z" fill="#7a5fd0"/>
    </g>
    <circle cx="30" cy="22" r="1.7" fill="#d6bcff" opacity="0.8"/>
    <circle cx="92" cy="30" r="1.4" fill="#9fe8ff" opacity="0.7"/>
  </svg>`,

  invigorate: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="invigorate-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c9d3e6"/><stop offset="100%" stop-color="#6c7994"/></linearGradient>
      <linearGradient id="invigorate-sleeve" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4a5570"/><stop offset="100%" stop-color="#2e3850"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,180,90,0.24)"/>
    <g transform="rotate(-8 60 42)">
      <path d="M50,52 h20 v6 l8,20 h-34 l-2,-20 Z" fill="url(#invigorate-sleeve)" stroke="#eef3fc" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M40,70 h32" stroke="#e5bf62" stroke-width="2" opacity="0.6" stroke-linecap="round"/>
      <rect x="46" y="50" width="28" height="7" rx="3.5" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.1"/>
      <rect x="46" y="30" width="28" height="24" rx="8" fill="url(#invigorate-steel)" stroke="#eef3fc" stroke-width="1.8"/>
      <g fill="#9aa6bd" stroke="#eef3fc" stroke-width="1.1">
        <circle cx="51" cy="31" r="3.6"/><circle cx="58" cy="29.5" r="3.8"/><circle cx="65" cy="30" r="3.7"/><circle cx="71.5" cy="32" r="3.3"/>
      </g>
      <path d="M53,35 V47 M61,34 V48 M68,35 V47" stroke="#4a5570" stroke-width="1.3" opacity="0.7"/>
      <path d="M46,42 q-3,5 1,8 q7,3 14,2 q7,-1 11,-3 q4,-2 2,-6 q-2,-3 -6,-2 Z" fill="#8d9bb4" stroke="#eef3fc" stroke-width="1.3"/>
    </g>
    <g transform="translate(64 14) rotate(10)">
      <rect x="-10" y="-13" width="20" height="26" rx="2.8" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.3"/>
      <path d="M0,-6 L4,0 L0,6 L-4,0 Z" fill="#1f7a7a"/>
      <path d="M-5.5,9 H5.5" stroke="#1f7a7a" stroke-width="1.3" opacity="0.5" stroke-linecap="round"/>
    </g>
    <g stroke="#ffe9a8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M92,20 L86,28 L91,29 L84,38"/>
      <path d="M30,34 L26,40 L31,41 L26,48" opacity="0.8"/>
    </g>
    <path d="M32,60 C34,63.5 35,66 35,67.8 a3.6,3.1 0 1 1 -7.2,0 C27.8,66 29,63.5 32,60 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9"/>
    <circle cx="88" cy="56" r="1.8" fill="#ffe9a8" opacity="0.8"/>
    <circle cx="40" cy="22" r="1.4" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,

  cleansepulse: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="cleansepulse-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#b8fff4"/><stop offset="100%" stop-color="#5fe0d0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(95,224,208,0.2)"/>
    <circle cx="58" cy="40" r="30" fill="none" stroke="#9fe8e0" stroke-width="1.2" opacity="0.35"/>
    <circle cx="58" cy="40" r="22" fill="none" stroke="#9fe8e0" stroke-width="1.6" opacity="0.55"/>
    <circle cx="58" cy="40" r="14" fill="url(#cleansepulse-core)" opacity="0.8"/>
    <g transform="translate(58 40) rotate(-6)">
      <rect x="-10" y="-14" width="20" height="28" rx="3" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.6"/>
      <path d="M0,-7 L4.4,0 L0,7 L-4.4,0 Z" fill="#1f7a7a"/>
      <path d="M-5,9 H5" stroke="#1f7a7a" stroke-width="1.4" opacity="0.5" stroke-linecap="round"/>
    </g>
    <g transform="translate(90 30) rotate(12) scale(1.25)">
      <path d="M0,-9 l-5,10 h4 l-3,9 8,-12 h-4 Z" fill="#b48ef0" stroke="#e0d0ff" stroke-width="1"/>
      <path d="M-8,12 L8,-10" stroke="#eafffd" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <g fill="#b48ef0">
      <circle cx="78" cy="20" r="1.8" opacity="0.8"/>
      <circle cx="88" cy="46" r="1.5" opacity="0.6"/>
      <circle cx="97" cy="40" r="1.2" opacity="0.5"/>
      <circle cx="84" cy="52" r="1.3" opacity="0.5"/>
    </g>
    <g fill="#eafffd">
      <path d="M26,22 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.8"/>
      <circle cx="32" cy="56" r="1.6" opacity="0.6"/>
    </g>
  </svg>`,

  battlefocus: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="battlefocus-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,220,120,0.22)"/>
    <circle cx="71" cy="22" r="13" fill="rgba(255,140,110,0.18)"/>
    <g stroke="#ffe9a8" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.7">
      <path d="M24,16 L38,24"/>
      <path d="M18,36 L34,36"/>
      <path d="M24,56 L38,48"/>
      <path d="M96,12 L82,20"/>
    </g>
    <g transform="translate(50 50) rotate(38)">
      <polygon points="0,-32 4.4,-22 4,8 -4,8 -4.4,-22" fill="url(#battlefocus-blade)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-28 V6" stroke="#ffffff" stroke-width="1.1" opacity="0.7"/>
      <polygon points="0,-32 4.4,-22 4,8 0,8" fill="#8d9bb4" opacity="0.5"/>
      <rect x="-10" y="8" width="20" height="4.6" rx="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <rect x="-2.6" y="12.6" width="5.2" height="10" rx="1.3" fill="#634522"/>
      <circle cx="0" cy="26" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    </g>
    <g transform="translate(71 22)">
      <g fill="#e5384d" stroke="#ffd0c8" stroke-width="0.8">
        <polygon points="0,-16 3,-11 0,-8 -3,-11"/>
        <polygon points="16,0 11,3 8,0 11,-3"/>
        <polygon points="0,16 -3,11 0,8 3,11"/>
        <polygon points="-16,0 -11,-3 -8,0 -11,3"/>
        <polygon points="11,-11 8,-6 5,-7 7,-11"/>
        <polygon points="-11,11 -8,6 -5,7 -7,11"/>
      </g>
      <path d="M0,-10 L9,0 L0,10 L-9,0 Z" fill="rgba(229,56,77,0.35)" stroke="#ff8a70" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-4,-3 L0,4 L4,-3" stroke="#ffd0c8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <circle cx="30" cy="64" r="1.8" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,

  dash: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="dash-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f4fffd"/><stop offset="100%" stop-color="#c8f4ec"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,200,90,0.24)"/>
    <g stroke="#ffe9a8" stroke-linecap="round">
      <path d="M12,30 H42" stroke-width="2.6" opacity="0.55"/>
      <path d="M8,40 H36" stroke-width="3.2" opacity="0.85"/>
      <path d="M16,50 H40" stroke-width="2.2" opacity="0.5"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="18" cy="60" r="4" opacity="0.22"/>
      <circle cx="27" cy="65" r="2.6" opacity="0.18"/>
      <circle cx="12" cy="66" r="1.8" opacity="0.14"/>
    </g>
    <g transform="translate(68 38) rotate(-16)">
      <rect x="-14" y="-19" width="28" height="38" rx="4" fill="url(#dash-card)" stroke="#5fe0d0" stroke-width="1.8"/>
      <path d="M0,-9 L5.4,0 L0,9 L-5.4,0 Z" fill="#1f7a7a"/>
      <path d="M-7,12 H7" stroke="#1f7a7a" stroke-width="1.6" opacity="0.45" stroke-linecap="round"/>
    </g>
    <g transform="translate(36 56) rotate(-24) scale(0.9)">
      <polygon points="0,-24 4.4,-15 4,5 -4,5 -4.4,-15" fill="#fff4ea" stroke="#e0a090" stroke-width="1.1"/>
      <polygon points="0,-24 4.4,-15 4,5 0,5" fill="#e0a090"/>
      <rect x="-9" y="5" width="18" height="4" rx="2" fill="#e5bf62"/>
      <rect x="-2.6" y="9" width="5.2" height="9" rx="1.3" fill="#634522"/>
      <circle cx="0" cy="20" r="2.6" fill="#e5bf62"/>
    </g>
    <path d="M50,50 Q42,52 33,48" stroke="#9fe8e0" stroke-width="1.6" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.8"/>
    <path d="M86,14 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#ffe9a8"/>
  </svg>`,

  venomsnap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="venomsnap-bg" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#2f6b3f"/><stop offset="100%" stop-color="#0e2416"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#venomsnap-bg)"/>
    <circle cx="56" cy="38" r="23" fill="none" stroke="#b6f79d" stroke-width="1.2" stroke-dasharray="2 5" opacity="0.5"/>
    <path d="M70,68 L88,60 L97,74 L80,80 Z" fill="#22402a" stroke="#9fd68a" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M72,67 L85,62" stroke="#e5bf62" stroke-width="2" opacity="0.7" stroke-linecap="round"/>
    <path d="M60,66 q-9,-5 -6,-14 q3,-9 13,-9 q11,0 13,10 q2,10 -6,14 Z" fill="#4a7a44" stroke="#d9ffb0" stroke-width="1.5" stroke-linejoin="round"/>
    <g fill="#5a8a4a" stroke="#d9ffb0" stroke-width="1.1">
      <circle cx="77" cy="49" r="4"/>
      <circle cx="79" cy="57" r="4.2"/>
      <circle cx="77" cy="64" r="3.6"/>
    </g>
    <path d="M68,60 q4,3 8,2 M66,68 q3,-4 2,-8" stroke="#9fd68a" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g fill="none" stroke-linecap="round">
      <path d="M64,60 Q54,56 53,48 Q52,43 57,42" stroke="#0c1c12" stroke-width="11"/>
      <path d="M64,60 Q54,56 53,48 Q52,43 57,42" stroke="#5a8a4a" stroke-width="7"/>
      <path d="M64,60 Q54,56 53,48 Q52,43 57,42" stroke="#9fd68a" stroke-width="1.8" opacity="0.55"/>
      <path d="M80,54 Q68,50 61,44" stroke="#0c1c12" stroke-width="10"/>
      <path d="M80,54 Q68,50 61,44" stroke="#6aa84f" stroke-width="6.2"/>
      <path d="M80,54 Q68,50 61,44" stroke="#b6f79d" stroke-width="1.6" opacity="0.55"/>
    </g>
    <circle cx="60" cy="42.5" r="4.8" fill="#6aa84f" stroke="#b6f79d" stroke-width="1.2"/>
    <ellipse cx="58.2" cy="40.8" rx="2" ry="1.4" fill="#d9ffc0" opacity="0.9"/>
    <path d="M56.5,38.5 L58,42 L61.5,41 L59,43.5 L62,45.8 L58,45 L57.3,48.5 L55,45 L51.5,45.8 L53.8,43 L51,41 L54.5,41 Z" fill="#eaffd9" stroke="#7ed957" stroke-width="1" stroke-linejoin="round"/>
    <g fill="#7ed957" stroke="#eaffd9" stroke-width="1">
      <path d="M40,28 C43,32 44,34 44,36 a4,3.4 0 1 1 -8,0 C36,34 37,32 40,28 Z"/>
      <path d="M54,17 C56,20 57,22 57,23.5 a3,2.6 0 1 1 -6,0 C51,22 52,20 54,17 Z"/>
      <circle cx="68" cy="20" r="2.2"/>
      <circle cx="32" cy="42" r="1.8"/>
      <circle cx="46" cy="14" r="1.4"/>
    </g>
    <path d="M74,26 q6,4 3,10" stroke="#b6f79d" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M28,54 q-5,6 -2,12" stroke="#b6f79d" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>
    <path d="M84,34 q5,2 4,8" stroke="#7ed957" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.6"/>
  </svg>`,

  frostsnap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="frostsnap-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f2fbff"/><stop offset="50%" stop-color="#bfe4ff"/><stop offset="100%" stop-color="#5a8fd6"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,200,255,0.24)"/>
    <g transform="rotate(18 60 40)">
      <path d="M50,4 L62,6 L66,30 L58,38 L50,28 Z" fill="url(#frostsnap-ice)" stroke="#eef7ff" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M50,4 L58,38 L50,28 Z" fill="#7fb8e8" opacity="0.55"/>
      <path d="M50,48 L56,52 L58,76 L44,68 Z" fill="#d6ecff" stroke="#eef7ff" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M50,48 L56,52 L58,76 L52,62 Z" fill="#8fc6f0" opacity="0.5"/>
    </g>
    <g stroke="#eef7ff" stroke-width="1.8" stroke-linecap="round" fill="none">
      <path d="M52,40 L45,33"/><path d="M53,41 L60,35"/><path d="M53,42 L45,48"/><path d="M54,43 L61,49"/><path d="M52,41 L51,31"/>
    </g>
    <g fill="#eef7ff" stroke="#bfe4ff" stroke-width="0.7">
      <polygon points="67,25 73,29 68,34"/>
      <polygon points="39,49 45,53 40,58"/>
      <polygon points="67,52 73,56 67,61"/>
    </g>
    <g transform="translate(85 30)">
      <path d="M0,-9 l-4.5,9 h3.5 l-3,9 7.5,-11 h-3.5 Z" fill="#b48ef0" stroke="#e0d0ff" stroke-width="0.9" stroke-linejoin="round"/>
    </g>
    <path d="M76,44 q6,5 2,11" stroke="#b48ef0" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.8"/>
    <circle cx="90" cy="44" r="1.4" fill="#d6bcff" opacity="0.7"/>
    <ellipse cx="58" cy="70" rx="20" ry="3.6" fill="#bfe4ff" opacity="0.25"/>
    <g fill="#eef7ff" opacity="0.7">
      <circle cx="30" cy="26" r="1.6"/><circle cx="92" cy="18" r="1.3"/><circle cx="26" cy="52" r="1.4"/>
    </g>
  </svg>`,

  embersnap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="embersnap-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#7a2c12"/><stop offset="100%" stop-color="#220604"/></radialGradient>
      <linearGradient id="embersnap-coal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffb45e"/><stop offset="42%" stop-color="#e5482d"/><stop offset="100%" stop-color="#5a120c"/></linearGradient>
      <radialGradient id="embersnap-hot" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.9"/><stop offset="55%" stop-color="#ff8a4a" stop-opacity="0.45"/><stop offset="100%" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#embersnap-bg)"/>
    <circle cx="56" cy="42" r="27" fill="url(#embersnap-hot)"/>
    <g stroke="#ff9a5e" fill="none" stroke-linecap="round" opacity="0.55">
      <path d="M24,54 q7,3 13,1" stroke-width="1.5"/>
      <path d="M22,40 q6,-2 11,0" stroke-width="1.3"/>
      <path d="M26,26 q6,2 9,7" stroke-width="1.1"/>
    </g>
    <g transform="translate(57 42) rotate(-8)">
      <path d="M0,-20 L11,-12 L14,2 L8,16 L-4,20 L-14,11 L-16,-3 L-7,-13 Z" fill="url(#embersnap-coal)" stroke="#ffd9b0" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M4,-16 L7,0 L2,8 L6,15" fill="none" stroke="#3a0d08" stroke-width="2.4" opacity="0.55" stroke-linecap="round"/>
      <path d="M-9,-11 L-3,-3 L-9,4 L-1,12" fill="none" stroke="#ff6a3d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
      <path d="M-9,-11 L-3,-3 L-9,4 L-1,12" fill="none" stroke="#fff3c4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9,-7 L12,1 L8,6" fill="none" stroke="#ffcf7a" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>
      <path d="M2,-17 C2,-23 6,-25 5,-30 C10,-26 11,-20 7,-16 Z" fill="#ff8a4a" stroke="#ffd9b0" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M4.5,-18 C4.5,-21 6,-22 6,-24 C8,-21 8,-18 6.5,-17 Z" fill="#ffe9a8"/>
    </g>
    <path d="M71,22 L78,28 L74,34" stroke="#fff3c4" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffd166" stroke="#fff3c4" stroke-width="0.6" stroke-linejoin="round">
      <path d="M88,20 l2,4.8 4.8,2 -4.8,2 -2,4.8 -2,-4.8 -4.8,-2 4.8,-2 Z"/>
      <path d="M94,36 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z" opacity="0.9"/>
      <path d="M86,50 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.75"/>
    </g>
    <g fill="#ffb45e" opacity="0.85">
      <circle cx="30" cy="60" r="1.6"/><circle cx="36" cy="16" r="1.3"/><circle cx="76" cy="62" r="1.4"/><circle cx="96" cy="58" r="1"/>
    </g>
  </svg>`,

  frostward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="frostward-bg" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#2a5a8a"/><stop offset="100%" stop-color="#0a1626"/></radialGradient>
      <linearGradient id="frostward-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f2fbff"/><stop offset="45%" stop-color="#b8e2ff"/><stop offset="100%" stop-color="#5a8fd6"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#frostward-bg)"/>
    <g transform="translate(55 41) rotate(-6)">
      <path d="M0,-26 L23,-18 L23,2 C23,16 12,24 0,30 C-12,24 -23,16 -23,2 L-23,-18 Z" fill="url(#frostward-ice)" stroke="#eef7ff" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M0,-26 L23,-18 L23,2 C23,16 12,24 0,30 Z" fill="#4a7ab8" opacity="0.35"/>
      <path d="M0,-18 L15,-13 L15,1 C15,10 8,16 0,21 C-8,16 -15,10 -15,1 L-15,-13 Z" fill="none" stroke="#eaf8ff" stroke-width="1.2" opacity="0.55"/>
      <path d="M0,-26 V30 M-23,-18 L0,0 L23,-18" stroke="#eaf8ff" stroke-width="1" opacity="0.4" fill="none"/>
      <path d="M13,-14 L6,-5 L12,1 L4,12" fill="none" stroke="#0c2036" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
      <path d="M12.4,-13.4 L5.4,-4.6 L11.4,1.4 L3.4,12.4" fill="none" stroke="#eaf8ff" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      <g fill="#eaffff" stroke="#8fc6f0" stroke-width="0.8">
        <path d="M0,-8 l3.4,4.6 -3.4,4.6 -3.4,-4.6 Z" opacity="0.95"/>
        <path d="M-11,22 l3,4 -3,4 -3,-4 Z" opacity="0.9"/>
      </g>
    </g>
    <g transform="translate(83 51) rotate(18)">
      <path d="M0,-7 L8,-3 L8,4 C8,10 4,13 0,15 C-4,13 -8,10 -8,4 L-8,-3 Z" fill="rgba(214,240,255,0.5)" stroke="#eef7ff" stroke-width="1.1" stroke-linejoin="round"/>
    </g>
    <g stroke="#b8e2ff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.8">
      <path d="M88,18 V30 M82,21 L94,27 M94,21 L82,27"/>
      <path d="M26,56 q-4,4 -1,9 M32,58 q-3,3 -1,7" opacity="0.6"/>
    </g>
    <g transform="translate(88 58)">
      <circle cx="0" cy="0" r="7.4" fill="rgba(180,140,255,0.16)" stroke="#d6bcff" stroke-width="1.3" stroke-dasharray="3 3"/>
      <path d="M0,-3 V5 M-3,2 L0,5.4 L3,2" stroke="#e0d0ff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g fill="#d6bcff" opacity="0.8">
      <circle cx="76" cy="66" r="1.3"/><circle cx="98" cy="47" r="1.1"/><circle cx="30" cy="20" r="1.4"/>
    </g>
  </svg>`,

  soulspark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="soulspark-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#1f5a58"/><stop offset="100%" stop-color="#08181c"/></radialGradient>
      <linearGradient id="soulspark-wisp" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#1f7a7a"/><stop offset="55%" stop-color="#5fe0d0"/><stop offset="100%" stop-color="#eafffd"/></linearGradient>
      <radialGradient id="soulspark-aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff9ab0" stop-opacity="0.4"/><stop offset="100%" stop-color="#ff9ab0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#soulspark-bg)"/>
    <ellipse cx="53" cy="44" rx="24" ry="20" fill="url(#soulspark-aura)"/>
    <circle cx="54" cy="40" r="24" fill="none" stroke="#9fe8e0" stroke-width="1" stroke-dasharray="2 5" opacity="0.4"/>
    <g transform="translate(54 39)">
      <path d="M0,-25 C6,-15 15,-7 15,3 C15,14 8,21 0,21 C-8,21 -15,14 -15,3 C-15,-7 -6,-15 0,-25 Z" fill="url(#soulspark-wisp)" stroke="#eafffd" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,-13 C3,-7 8,-2 8,4 C8,10 4,14 0,14 C-4,14 -8,10 -8,4 C-8,-2 -3,-7 0,-13 Z" fill="#eafffd" opacity="0.85"/>
      <path d="M0,7.5 C-6,2.5 -8,-2.5 -5.5,-5.2 C-3,-8 0,-5.5 0,-3.2 C0,-5.5 3,-8 5.5,-5.2 C8,-2.5 6,2.5 0,7.5 Z" fill="none" stroke="#ffd0d8" stroke-width="1.3" stroke-dasharray="2 2"/>
      <path d="M0,7.5 C-6,2.5 -8,-2.5 -5.5,-5.2 C-3,-8 0,-5.5 0,-3.2 Z" fill="#ff8fa8" stroke="#ffd0d8" stroke-width="1"/>
      <path d="M-7,18 C-14,21 -15,27 -8,28 C-3,29 0,26 -2,23" fill="none" stroke="#8ff0e4" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
      <path d="M6,17 C10,22 8,26 4,26" fill="none" stroke="#5fe0d0" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g fill="#9fe8e0">
      <circle cx="42" cy="16" r="1.5" opacity="0.8"/><circle cx="34" cy="30" r="1.1" opacity="0.6"/><circle cx="64" cy="10" r="1.2" opacity="0.7"/>
    </g>
    <g stroke="#8ff0e4" stroke-width="2.2" stroke-linecap="round" opacity="0.9">
      <path d="M24,24 H36 M30,18 V30"/>
    </g>
    <g transform="translate(86 33) rotate(14)">
      <rect x="-7.5" y="-11" width="15" height="22" rx="2.4" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.4"/>
      <path d="M0,-5 L3.4,0 L0,5 L-3.4,0 Z" fill="#1f7a7a"/>
      <path d="M-4,7.5 H4" stroke="#1f7a7a" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>
    </g>
    <path d="M78,18 l1.5,3.8 3.8,1.5 -3.8,1.5 -1.5,3.8 -1.5,-3.8 -3.8,-1.5 3.8,-1.5 Z" fill="#ffe9a8" opacity="0.85"/>
    <circle cx="90" cy="54" r="1.4" fill="#9fe8e0" opacity="0.6"/>
    <circle cx="30" cy="52" r="1.2" fill="#ff9ab0" opacity="0.6"/>
  </svg>`,

  duelistsgambit: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="duelistsgambit-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#6a2a1e"/><stop offset="100%" stop-color="#1c0a0a"/></radialGradient>
      <linearGradient id="duelistsgambit-blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="duelistsgambit-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#e8d4b0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#duelistsgambit-bg)"/>
    <g stroke-linecap="round" fill="none">
      <path d="M40,54 L96,14" stroke="#dfe7f2" stroke-width="3.2"/>
      <path d="M40,54 L96,14" stroke="#ffffff" stroke-width="1.2" opacity="0.8"/>
      <path d="M96,14 L92,21" stroke="#e5bf62" stroke-width="2"/>
      <path d="M35,47 C27,47 22,53 24,60" stroke="#e5bf62" stroke-width="2.4"/>
      <path d="M45,61 C46,66 42,70 37,69" stroke="#e5bf62" stroke-width="2.2"/>
      <path d="M35,47 L45,61" stroke="#e5bf62" stroke-width="1.6" opacity="0.8"/>
      <path d="M33,51 C25,57 26,66 33,66" stroke="#fff3cf" stroke-width="1" opacity="0.8"/>
      <path d="M37,57 L30,64" stroke="#634522" stroke-width="3.6"/>
      <path d="M37,57 L34,60" stroke="#c99a3a" stroke-width="1" opacity="0.8"/>
    </g>
    <circle cx="27" cy="67" r="2.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <g transform="translate(58 43) rotate(-14)">
      <rect x="-9" y="-13" width="18" height="26" rx="2.6" fill="#6a1a2a" stroke="#e5bf62" stroke-width="1.2"/>
      <path d="M0,-7 L4.5,0 L0,7 L-4.5,0 Z" fill="none" stroke="#e5bf62" stroke-width="1" opacity="0.8"/>
    </g>
    <g transform="translate(70 45) rotate(10)">
      <rect x="-9" y="-13" width="18" height="26" rx="2.6" fill="url(#duelistsgambit-face)" stroke="#fff4e0" stroke-width="1.2"/>
      <path d="M0,-7 L4.5,0 L0,7 L-4.5,0 Z" fill="#c94044"/>
      <path d="M-5.5,9.5 H5.5" stroke="#a6833a" stroke-width="1" opacity="0.5" stroke-linecap="round"/>
    </g>
    <path d="M46,62 Q60,70 78,58" stroke="#ffe9a8" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-dasharray="2 4" opacity="0.55"/>
    <g transform="translate(25 24)">
      <circle cx="0" cy="0" r="11" fill="rgba(229,56,77,0.18)" stroke="#ff8a70" stroke-width="1.3" stroke-dasharray="3 3"/>
      <path d="M0,6.5 C-6,2.4 -7.8,-2 -5.4,-4.9 C-3,-7.8 0,-5.4 0,-3 C0,-5.4 3,-7.8 5.4,-4.9 C7.8,-2 6,2.4 0,6.5 Z" fill="#e5384d" stroke="#ffd0c8" stroke-width="1"/>
      <path d="M-2,-1.5 L1.2,0.4 L-1,2.6" stroke="#3a0a12" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M0,11 V15.5 M-2.8,12.7 L0,16 L2.8,12.7" stroke="#ffd0c8" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M96,44 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="88" cy="58" r="1.3" opacity="0.7"/>
      <circle cx="44" cy="16" r="1.5" opacity="0.7"/>
    </g>
  </svg>`,

  channel: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="channel-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#2a3a6a"/><stop offset="100%" stop-color="#0c1024"/></radialGradient>
      <linearGradient id="channel-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eafffd"/><stop offset="45%" stop-color="#5fe0d0"/><stop offset="100%" stop-color="#2a5a9a"/></linearGradient>
      <radialGradient id="channel-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#5fe0d0" stop-opacity="0.55"/><stop offset="100%" stop-color="#5fe0d0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#channel-bg)"/>
    <circle cx="59" cy="40" r="26" fill="url(#channel-glow)"/>
    <g fill="none" stroke="#b8f7ff" stroke-linecap="round">
      <path d="M58,15 A25,25 0 0 1 83,40" stroke-width="1.6" opacity="0.85"/>
      <path d="M83,40 A25,25 0 0 1 66,63" stroke-width="1.6" stroke-dasharray="10 5" opacity="0.7"/>
      <path d="M46,60 A25,25 0 0 1 33,40" stroke-width="1.6" opacity="0.85"/>
      <path d="M33,40 A25,25 0 0 1 47,17" stroke-width="1.6" stroke-dasharray="6 5" opacity="0.6"/>
    </g>
    <g fill="#b8f7ff" opacity="0.8">
      <path d="M58,11 l2.6,3.4 -2.6,3.4 -2.6,-3.4 Z"/>
      <path d="M87,40 l-3.4,2.6 -3.4,-2.6 3.4,-2.6 Z" transform="translate(0 0)"/>
      <circle cx="33" cy="40" r="1.8"/>
      <circle cx="47" cy="17" r="1.4"/>
    </g>
    <g transform="translate(59 40)">
      <path d="M0,-20 L15,0 L0,20 L-15,0 Z" fill="url(#channel-gem)" stroke="#eafffd" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M0,-20 L15,0 L0,20 Z" fill="#1f4a7a" opacity="0.35"/>
      <path d="M0,-20 V20 M-15,0 H15" stroke="#eafffd" stroke-width="0.9" opacity="0.35" fill="none"/>
      <path d="M3,-12 L-6,2 H-0.5 L-3,12 L7,-3 H1 Z" fill="#0e2a44" stroke="#eafffd" stroke-width="0.8" stroke-linejoin="round"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40,56 L34,51 L37,45" stroke="#ff8a70" stroke-width="2"/>
      <path d="M34,51 L29,52" stroke="#ff8a70" stroke-width="1.4" opacity="0.8"/>
    </g>
    <g fill="#d6bcff" opacity="0.85">
      <path d="M31,57 l3,1.6 -1.4,3 -3,-1.4 Z" opacity="0.7"/>
      <circle cx="28" cy="48" r="1.3"/>
    </g>
    <g stroke="#b8f7ff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.75">
      <path d="M90,20 L82,28 M95,27 L86,33"/>
    </g>
    <g fill="#b8f7ff">
      <path d="M92,17 l1.5,3.5 3.5,1.5 -3.5,1.5 -1.5,3.5 -1.5,-3.5 -3.5,-1.5 3.5,-1.5 Z" opacity="0.9"/>
      <circle cx="88" cy="34" r="1.3" opacity="0.7"/>
    </g>
  </svg>`,

  reprieve: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="reprieve-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#1f4a6a"/><stop offset="100%" stop-color="#0a1826"/></radialGradient>
      <linearGradient id="reprieve-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d8e6f8"/><stop offset="55%" stop-color="#8fa4c4"/><stop offset="100%" stop-color="#566a8a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#reprieve-bg)"/>
    <circle cx="55" cy="40" r="26" fill="rgba(255,220,140,0.12)"/>
    <g transform="translate(83 56) rotate(16)">
      <rect x="-8" y="-12" width="16" height="24" rx="2.4" fill="#eafffd" stroke="#5fe0d0" stroke-width="1.2"/>
      <path d="M0,-5 L3.2,0 L0,5 L-3.2,0 Z" fill="#1f7a7a"/>
    </g>
    <g transform="translate(54 41) rotate(-7)">
      <path d="M0,-24 L21,-17 L21,2 C21,15 11,23 0,28 C-11,23 -21,15 -21,2 L-21,-17 Z" fill="url(#reprieve-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-24 L21,-17 L21,2 C21,15 11,23 0,28 Z" fill="#3a4f6e" opacity="0.3"/>
      <path d="M0,-16 L14,-11 L14,2 C14,10 7,16 0,20 C-7,16 -14,10 -14,2 L-14,-11 Z" fill="none" stroke="#eef3fc" stroke-width="1.1" opacity="0.5"/>
      <path d="M-21,4 L-16,2 L-18,8 Z M-14,-14 L-10,-11 L-14,-8 Z M18,10 L14,12 L17,16 Z" fill="#233248" opacity="0.8"/>
      <path d="M-9,-19 L-5,-15 M6,23 L9,18" stroke="#233248" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
      <path d="M-17,-7 H-9" stroke="#cfe0f4" stroke-width="1" opacity="0.6" stroke-linecap="round"/>
    </g>
    <path d="M34,47 H43 L47,36 L53,55 L59,42 L63,47 H77" stroke="#ffe9a8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.3"/>
    <path d="M34,47 H43 L47,36 L53,55 L59,42 L63,47 H77" stroke="#ffe9a8" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M34,47 H43 L47,36 L53,55 L59,42 L63,47 H77" stroke="#fff7dc" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.6">
      <path d="M41,21 l2,3.4 3.4,1.6 -3.4,1.6 -2,3.4 -2,-3.4 -3.4,-1.6 3.4,-1.6 Z"/>
      <path d="M54,17 l2,3.4 3.4,1.6 -3.4,1.6 -2,3.4 -2,-3.4 -3.4,-1.6 3.4,-1.6 Z"/>
      <path d="M67,21 l2,3.4 3.4,1.6 -3.4,1.6 -2,3.4 -2,-3.4 -3.4,-1.6 3.4,-1.6 Z"/>
    </g>
    <path d="M26,26 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#8ff0e4" opacity="0.85"/>
    <circle cx="30" cy="60" r="1.4" fill="#8ff0e4" opacity="0.6"/>
    <circle cx="92" cy="26" r="1.3" fill="#ffe9a8" opacity="0.7"/>
  </svg>`,

  shadowstep: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="shadowstep-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#2a1a4a"/><stop offset="100%" stop-color="#0a0616"/></radialGradient>
      <linearGradient id="shadowstep-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6a4aa8"/><stop offset="100%" stop-color="#2a1a4a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#shadowstep-bg)"/>
    <ellipse cx="55" cy="66" rx="30" ry="6" fill="#0c0618" opacity="0.85"/>
    <ellipse cx="55" cy="66" rx="20" ry="3.4" fill="none" stroke="#8a6ad0" stroke-width="1" opacity="0.5"/>
    <g fill="none" stroke="#8a6ad0" stroke-width="1.4" stroke-linecap="round" opacity="0.5">
      <path d="M28,62 C22,52 28,42 38,38"/>
      <path d="M84,64 C90,56 88,48 82,44"/>
      <path d="M42,68 C36,62 34,56 36,50"/>
    </g>
    <g transform="translate(35 60) rotate(-24)" opacity="0.45">
      <ellipse cx="0" cy="-6" rx="4.4" ry="5.8" fill="#4a346e"/>
      <rect x="-2.4" y="-1.6" width="4.8" height="5.6" rx="2.2" fill="#4a346e"/>
      <ellipse cx="0" cy="6.4" rx="3.2" ry="4.2" fill="#4a346e"/>
    </g>
    <g transform="translate(50 51) rotate(-24)">
      <ellipse cx="0" cy="-6.4" rx="4.8" ry="6.4" fill="#6a4aa8" stroke="#b8a0e0" stroke-width="0.9"/>
      <rect x="-2.6" y="-1.8" width="5.2" height="6" rx="2.4" fill="#6a4aa8" stroke="#b8a0e0" stroke-width="0.9"/>
      <ellipse cx="0" cy="6.8" rx="3.5" ry="4.6" fill="#6a4aa8" stroke="#b8a0e0" stroke-width="0.9"/>
      <circle cx="-3.6" cy="-14" r="1.2" fill="#b8a0e0"/>
      <circle cx="0" cy="-15.4" r="1.3" fill="#b8a0e0"/>
      <circle cx="3.6" cy="-14" r="1.1" fill="#b8a0e0"/>
    </g>
    <g transform="translate(66 37) rotate(-24)">
      <ellipse cx="0" cy="-6.4" rx="4.8" ry="6.4" fill="#b8a0e0" stroke="#e8dcff" stroke-width="1"/>
      <rect x="-2.6" y="-1.8" width="5.2" height="6" rx="2.4" fill="#b8a0e0" stroke="#e8dcff" stroke-width="1"/>
      <ellipse cx="0" cy="6.8" rx="3.5" ry="4.6" fill="#b8a0e0" stroke="#e8dcff" stroke-width="1"/>
      <circle cx="-3.6" cy="-14" r="1.2" fill="#e8dcff"/>
      <circle cx="0" cy="-15.4" r="1.3" fill="#e8dcff"/>
      <circle cx="3.6" cy="-14" r="1.1" fill="#e8dcff"/>
    </g>
    <path d="M44,68 C50,72 62,72 68,66" stroke="#8a6ad0" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(60 58)">
      <path d="M0,-7 C3, -3 4.6, 0 4.6, 2.4 a4.6, 4.1 0 1 1 -9.2, 0 C-4.6, 0 -3, -3 0, -7 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.1"/>
      <path d="M-1.5,2.4 q1.5,2 0,3.8" stroke="#ff9aa6" stroke-width="1" fill="none" stroke-linecap="round"/>
      <circle cx="-6" cy="6" r="1.1" fill="#ff9aa6" opacity="0.8"/>
      <circle cx="6.5" cy="5" r="0.9" fill="#ff9aa6" opacity="0.7"/>
    </g>
    <g transform="translate(79 25) rotate(14)">
      <rect x="-7" y="-10.5" width="14" height="21" rx="2.2" fill="url(#shadowstep-card)" stroke="#b8a0e0" stroke-width="1.1"/>
      <path d="M0,-4.5 L3,0 L0,4.5 L-3,0 Z" fill="#e8dcff" opacity="0.9"/>
    </g>
    <g transform="translate(90 32) rotate(26)">
      <rect x="-7" y="-10.5" width="14" height="21" rx="2.2" fill="#3a2860" stroke="#8a6ad0" stroke-width="1.1"/>
      <path d="M-3,-5 h6 M-3,0 h6 M-3,5 h4" stroke="#b8a0e0" stroke-width="1" opacity="0.7" stroke-linecap="round"/>
    </g>
    <g fill="#d6bcff">
      <path d="M28,26 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z" opacity="0.8"/>
      <circle cx="38" cy="18" r="1.3" opacity="0.6"/>
    </g>
    <circle cx="94" cy="54" r="1.2" fill="#b8a0e0" opacity="0.6"/>
  </svg>`,

  bloodoffering: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bloodoffering-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#5a1420"/><stop offset="100%" stop-color="#180508"/></radialGradient>
      <linearGradient id="bloodoffering-heart" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f05a6a"/><stop offset="55%" stop-color="#c81e3c"/><stop offset="100%" stop-color="#7d1020"/></linearGradient>
      <linearGradient id="bloodoffering-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff7dc"/><stop offset="50%" stop-color="#ffd166"/><stop offset="100%" stop-color="#c9861a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#bloodoffering-bg)"/>
    <circle cx="76" cy="54" r="22" fill="rgba(255,200,90,0.16)"/>
    <g transform="translate(48 30) rotate(-10)">
      <path d="M0,13 C-9,5 -12,-2 -8,-7 C-4,-12 0,-8 0,-4 C0,-8 4,-12 8,-7 C12,-2 9,5 0,13 Z" fill="url(#bloodoffering-heart)" stroke="#ffd9d2" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-5,-7 C-7,-4 -7,0 -4,4" stroke="#ffb0b8" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M-12,-8 L12,8" stroke="#3a0a12" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
      <path d="M-11.4,-8.6 L12.6,7.4" stroke="#ff9aa6" stroke-width="1" stroke-linecap="round" opacity="0.9"/>
    </g>
    <g fill="#e5384d" stroke="#ffd0c8" stroke-width="0.8">
      <path d="M56,44 C58.2,47.4 59.6,49.6 59.6,51.6 a3.6,3.3 0 1 1 -7.2,0 C52.4,49.6 53.8,47.4 56,44 Z"/>
      <path d="M65,52 C66.8,54.8 67.8,56.4 67.8,58 a2.9,2.6 0 1 1 -5.8,0 C62,56.4 63.2,54.8 65,52 Z" opacity="0.9"/>
      <path d="M52,56 C53.4,58.2 54.2,59.4 54.2,60.6 a2.2,2 0 1 1 -4.4,0 C49.8,59.4 50.6,58.2 52,56 Z" opacity="0.8"/>
    </g>
    <g transform="translate(78 55)">
      <path d="M0,-12 L8,0 L0,12 L-8,0 Z" fill="url(#bloodoffering-gem)" stroke="#fff7dc" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,-12 L8,0 L0,12 Z" fill="#a86a10" opacity="0.35"/>
      <path d="M1.5,-7 L-4,1 H-0.5 L-2,7 L4,-1.5 H0.5 Z" fill="#5a2a06"/>
    </g>
    <g fill="#ffd166" stroke="#fff7dc" stroke-width="0.6">
      <path d="M93,32 l1.8,4 4,1.8 -4,1.8 -1.8,4 -1.8,-4 -4,-1.8 4,-1.8 Z"/>
      <path d="M100,44 l1.4,3 3,1.4 -3,1.4 -1.4,3 -1.4,-3 -3,-1.4 3,-1.4 Z" opacity="0.85"/>
    </g>
    <g fill="#ff9aa6" opacity="0.75">
      <circle cx="36" cy="52" r="1.5"/><circle cx="30" cy="40" r="1.1"/><circle cx="64" cy="20" r="1.3"/>
    </g>
  </svg>`,

  crimsonsurge: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="crimsonsurge-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#6a1a10"/><stop offset="100%" stop-color="#1a0506"/></radialGradient>
      <linearGradient id="crimsonsurge-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <radialGradient id="crimsonsurge-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff4a3a" stop-opacity="0.6"/><stop offset="100%" stop-color="#ff4a3a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#crimsonsurge-bg)"/>
    <circle cx="55" cy="40" r="27" fill="url(#crimsonsurge-glow)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M32,64 L44,56 L38,48 L52,42 L46,32 L60,26 L56,16" stroke="#ff2a3a" stroke-width="5" opacity="0.35"/>
      <path d="M32,64 L44,56 L38,48 L52,42 L46,32 L60,26 L56,16" stroke="#ff5a4a" stroke-width="2.6"/>
      <path d="M32,64 L44,56 L38,48 L52,42 L46,32 L60,26 L56,16" stroke="#ffd0c8" stroke-width="1"/>
      <path d="M78,58 L68,50 L74,44 L64,36" stroke="#ff2a3a" stroke-width="4" opacity="0.35"/>
      <path d="M78,58 L68,50 L74,44 L64,36" stroke="#ff5a4a" stroke-width="2"/>
      <path d="M78,58 L68,50 L74,44 L64,36" stroke="#ffd0c8" stroke-width="0.8"/>
      <path d="M44,56 L50,61 M52,42 L58,46 M60,26 L66,31 M68,50 L73,55" stroke="#ff8a70" stroke-width="1.4" opacity="0.9"/>
    </g>
    <g fill="#ffd0c8" opacity="0.85">
      <circle cx="80" cy="22" r="1.6"/><circle cx="70" cy="14" r="1.1"/><circle cx="86" cy="34" r="1"/>
    </g>
    <g transform="translate(59 35) rotate(-10)">
      <polygon points="0,-32 4.5,-22 4,6 -4,6 -4.5,-22" fill="url(#crimsonsurge-blade)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-28 V5" stroke="#ffffff" stroke-width="1.1" opacity="0.75"/>
      <polygon points="0,-32 4.5,-22 4,6 0,6" fill="#8d9bb4" opacity="0.5"/>
      <rect x="-11" y="6" width="22" height="4.6" rx="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <rect x="-2.6" y="10.6" width="5.2" height="11" rx="1.3" fill="#634522"/>
      <circle cx="0" cy="24" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    </g>
    <g fill="#ffd166" stroke="#fff3c4" stroke-width="0.6" stroke-linejoin="round">
      <path d="M88,18 l1.6,3.8 3.8,1.6 -3.8,1.6 -1.6,3.8 -1.6,-3.8 -3.8,-1.6 3.8,-1.6 Z"/>
      <path d="M97,32 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.9"/>
      <path d="M92,46 l1.1,2.6 2.6,1.1 -2.6,1.1 -1.1,2.6 -1.1,-2.6 -2.6,-1.1 2.6,-1.1 Z" opacity="0.75"/>
    </g>
    <path d="M24,24 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z" fill="#ff9aa6" opacity="0.85"/>
    <g fill="#ffd0c8" opacity="0.7">
      <circle cx="34" cy="16" r="1.4"/><circle cx="86" cy="62" r="1.3"/><circle cx="24" cy="48" r="1"/>
    </g>
  </svg>`,

  insight: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="insight-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#3a2a5a"/><stop offset="100%" stop-color="#0e0a1c"/></radialGradient>
      <radialGradient id="insight-orb" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#f6efff"/><stop offset="42%" stop-color="#9f7fe0"/><stop offset="100%" stop-color="#2a1a4a"/></radialGradient>
      <radialGradient id="insight-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#insight-bg)"/>
    <circle cx="56" cy="44" r="26" fill="url(#insight-glow)"/>
    <ellipse cx="56" cy="67" rx="22" ry="4" fill="#0a0614" opacity="0.8"/>
    <path d="M40,64 C45,69 61,69 66,64" stroke="#c99a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M36,68 H70" stroke="#e5bf62" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
    <circle cx="53" cy="45" r="19" fill="url(#insight-orb)" stroke="#e0d0ff" stroke-width="1.6"/>
    <circle cx="53" cy="45" r="19" fill="none" stroke="#ffffff" stroke-width="0.8" opacity="0.35"/>
    <path d="M40,36 A16,16 0 0 1 55,30" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g stroke="#eafffd" stroke-width="0.9" fill="none" opacity="0.7" stroke-linecap="round">
      <path d="M46,39 L57,36 L52,48 L60,53"/>
    </g>
    <g fill="#ffffff">
      <circle cx="46" cy="39" r="1.6"/><circle cx="57" cy="36" r="1.9"/><circle cx="52" cy="48" r="1.4"/><circle cx="60" cy="53" r="1.2"/><circle cx="48" cy="54" r="1"/>
    </g>
    <path d="M57,36 l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6 Z" fill="#ffe9a8" opacity="0.95"/>
    <g transform="translate(83 38) rotate(-12)">
      <rect x="-7" y="-10.5" width="14" height="21" rx="2.2" fill="#3a2860" stroke="#b8a0e0" stroke-width="1.1"/>
      <path d="M0,-4.5 L3,0 L0,4.5 L-3,0 Z" fill="none" stroke="#d6bcff" stroke-width="0.9"/>
    </g>
    <g transform="translate(93 43) rotate(10)">
      <rect x="-7" y="-10.5" width="14" height="21" rx="2.2" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.1"/>
      <path d="M0,-4.5 L3,0 L0,4.5 L-3,0 Z" fill="#7a5fd0"/>
      <path d="M-3.5,7.5 H3.5" stroke="#a6833a" stroke-width="1" opacity="0.6" stroke-linecap="round"/>
    </g>
    <g transform="translate(27 25)">
      <circle cx="0" cy="0" r="9.5" fill="rgba(255,220,120,0.16)" stroke="#ffe9a8" stroke-width="1.1" stroke-dasharray="2.5 3"/>
      <path d="M0,-6 L4.5,0 L0,6 L-4.5,0 Z" fill="#ffd166" stroke="#fff7dc" stroke-width="1"/>
      <path d="M0,-2.5 L1.8,0 L0,2.5 L-1.8,0 Z" fill="#7a3df0"/>
      <path d="M8,6 q5,4 4,10" stroke="#ffe9a8" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M88,18 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z" opacity="0.9"/>
      <circle cx="34" cy="52" r="1.3" opacity="0.6"/>
      <circle cx="74" cy="16" r="1.1" opacity="0.6"/>
    </g>
  </svg>`,

  foresight: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="foresight-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#3a2a6a"/><stop offset="100%" stop-color="#0e0a20"/></radialGradient>
      <linearGradient id="foresight-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#d6a848"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <radialGradient id="foresight-lens" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#eafffd"/><stop offset="55%" stop-color="#8ff0e4"/><stop offset="100%" stop-color="#2a6a8a"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#foresight-bg)"/>
    <g stroke="#b8a0e0" stroke-width="0.8" opacity="0.5" fill="none">
      <path d="M24,20 L32,26 L41,19 L46,29"/>
    </g>
    <g fill="#d6c4ff">
      <circle cx="24" cy="20" r="1.7"/>
      <circle cx="32" cy="26" r="1.2"/>
      <circle cx="41" cy="19" r="1.4"/>
      <circle cx="46" cy="29" r="1"/>
    </g>
    <path d="M24,20 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#e8dcff" opacity="0.9"/>
    <path d="M59,36 L94,13 L97,27 Z" fill="rgba(143,240,228,0.16)"/>
    <g transform="translate(33 52) rotate(-31)">
      <rect x="-5" y="-4.4" width="27" height="8.8" rx="2" fill="url(#foresight-brass)" stroke="#fff3cf" stroke-width="1.1"/>
      <rect x="1" y="-5.1" width="3" height="10.2" rx="1.2" fill="#b9852e" stroke="#fff3cf" stroke-width="0.7"/>
      <rect x="8" y="-5.1" width="2.4" height="10.2" rx="1" fill="#b9852e"/>
      <path d="M22,-4.4 L30,-6.2 L30,6.2 L22,4.4 Z" fill="url(#foresight-brass)" stroke="#fff3cf" stroke-width="1.1" stroke-linejoin="round"/>
      <ellipse cx="30" cy="0" rx="2.2" ry="5.8" fill="url(#foresight-lens)" stroke="#ffe9a8" stroke-width="1.3"/>
      <ellipse cx="29.4" cy="-2" rx="0.7" ry="1.6" fill="#ffffff" opacity="0.85"/>
      <rect x="-12" y="-3.2" width="8" height="6.4" rx="1.6" fill="#241636" stroke="#e8d8a8" stroke-width="1"/>
      <circle cx="-12" cy="0" r="2.6" fill="#0e0a20" stroke="#e8d8a8" stroke-width="1"/>
    </g>
    <g stroke-linecap="round">
      <path d="M42,52 L33,70" stroke="#5a3a1e" stroke-width="3"/>
      <path d="M42,52 L50,70" stroke="#5a3a1e" stroke-width="3"/>
      <path d="M42,52 L43,68" stroke="#3a2410" stroke-width="2.4"/>
      <path d="M42,52 L33,70" stroke="#d6a848" stroke-width="1" opacity="0.55"/>
    </g>
    <g fill="#d6a848" stroke="#fff3cf" stroke-width="0.6">
      <circle cx="33" cy="70" r="1.6"/><circle cx="50" cy="70" r="1.6"/><circle cx="43" cy="68" r="1.3"/>
    </g>
    <g transform="translate(73 22) rotate(-16)">
      <rect x="-5.5" y="-7" width="11" height="14" rx="2" fill="#f6efff" stroke="#b8f7ff" stroke-width="0.9"/>
      <path d="M0,-3.4 L1,-1 L3.4,0 L1,1 L0,3.4 L-1,1 L-3.4,0 L-1,-1 Z" fill="#7a5fd0"/>
    </g>
    <g transform="translate(86 16) rotate(8)">
      <rect x="-5.5" y="-7" width="11" height="14" rx="2" fill="#f6efff" stroke="#b8f7ff" stroke-width="0.9"/>
      <path d="M0,-3.4 L1,-1 L3.4,0 L1,1 L0,3.4 L-1,1 L-3.4,0 L-1,-1 Z" fill="#7a5fd0"/>
    </g>
    <g transform="translate(89 32) rotate(26)" opacity="0.85">
      <rect x="-5.5" y="-7" width="11" height="14" rx="2" fill="rgba(246,239,255,0.14)" stroke="#d6c4ff" stroke-width="0.9" stroke-dasharray="2 2"/>
      <path d="M0,-3.2 L0.9,-0.9 L3.2,0 L0.9,0.9 L0,3.2 L-0.9,0.9 L-3.2,0 L-0.9,-0.9 Z" fill="none" stroke="#d6c4ff" stroke-width="0.8"/>
      <path d="M5,9 h3 M6.5,7.5 v3" stroke="#ffe9a8" stroke-width="1" stroke-linecap="round"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M28,42 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.85"/>
      <circle cx="68" cy="50" r="1.3" opacity="0.6"/>
      <circle cx="90" cy="50" r="1.4" opacity="0.6"/>
      <circle cx="76" cy="60" r="1" opacity="0.5"/>
    </g>
  </svg>`,

  perfecttiming: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="perfecttiming-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#2a4a6a"/><stop offset="100%" stop-color="#0a1220"/></radialGradient>
      <linearGradient id="perfecttiming-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#d6a848"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <radialGradient id="perfecttiming-face" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#fffaf0"/><stop offset="70%" stop-color="#f0e2c4"/><stop offset="100%" stop-color="#d8c49a"/></radialGradient>
      <linearGradient id="perfecttiming-blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#perfecttiming-bg)"/>
    <circle cx="45" cy="43" r="25" fill="rgba(255,210,120,0.1)"/>
    <path d="M46,16 C34,18 26,30 24,44" stroke="#b9852e" stroke-width="1.6" fill="none" stroke-dasharray="2.4 2.8" stroke-linecap="round" opacity="0.85"/>
    <circle cx="24" cy="44" r="2" fill="#d6a848" stroke="#fff3cf" stroke-width="0.6"/>
    <path d="M14,70 L86,18" stroke="url(#perfecttiming-blade)" stroke-width="3" stroke-linecap="round"/>
    <path d="M14,70 L86,18" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <g transform="rotate(-8 46 44)">
      <circle cx="46" cy="44" r="21" fill="url(#perfecttiming-brass)" stroke="#fff3cf" stroke-width="1.5"/>
      <circle cx="46" cy="44" r="17" fill="url(#perfecttiming-face)" stroke="#8a5f1c" stroke-width="1.2"/>
      <g stroke="#8a6a3a" stroke-width="1" stroke-linecap="round">
        <path d="M46,29 V32"/><path d="M46,56 V59"/><path d="M31,44 H34"/><path d="M58,44 H61"/>
        <path d="M35.4,33.4 L37.6,35.6"/><path d="M54.4,52.4 L56.6,54.6"/><path d="M56.6,33.4 L54.4,35.6"/><path d="M37.6,52.4 L35.4,54.6"/>
      </g>
      <path d="M46,44 L46,32.4" stroke="#2a1a08" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M46,44 L53,48" stroke="#2a1a08" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46,44 L46,36" stroke="#e5384d" stroke-width="0.9" stroke-linecap="round" opacity="0.9"/>
      <circle cx="46" cy="44" r="2.4" fill="#d6a848" stroke="#fff3cf" stroke-width="0.8"/>
      <rect x="42.4" y="19.4" width="7.2" height="5.2" rx="1.6" fill="#d6a848" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="45" y="14.8" width="2" height="5" fill="#d6a848"/>
      <circle cx="46" cy="12.4" r="2.6" fill="none" stroke="#e5bf62" stroke-width="1.5"/>
    </g>
    <g>
      <path d="M16,70 C9,69 8,61 14,58" stroke="#e5bf62" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M14,64 C18,70 26,70 28,64" stroke="#e5bf62" stroke-width="1.8" fill="none"/>
      <path d="M15,66 L24,61" stroke="#e5bf62" stroke-width="1.3"/>
      <path d="M20,72 L27,76" stroke="#634522" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="27.6" cy="76.4" r="2.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7"/>
    </g>
    <g transform="translate(82 13) rotate(-12)">
      <rect x="-6" y="-7.5" width="12" height="15" rx="2" fill="#f6efff" stroke="#ffe9a8" stroke-width="1"/>
      <path d="M0,-3.6 L3.4,0 L0,3.6 L-3.4,0 Z" fill="#c94044"/>
    </g>
    <g transform="translate(79 24)">
      <circle r="6" fill="rgba(255,220,120,0.25)"/>
      <path d="M0,-6 L1.4,-1.4 L6,0 L1.4,1.4 L0,6 L-1.4,1.4 L-6,0 L-1.4,-1.4 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.5"/>
    </g>
    <g transform="translate(27 32)">
      <path d="M0,-7 L-4.4,1 H-0.8 L-2.6,8 L3.4,-1 H0 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="0.8" stroke-linejoin="round"/>
    </g>
    <g transform="translate(70 58)">
      <g transform="rotate(-20)">
        <rect x="-5" y="-7" width="10" height="14" rx="1.8" fill="#5a7096" stroke="#c8d8f0" stroke-width="0.8"/>
      </g>
      <g transform="rotate(0)">
        <rect x="-5" y="-7" width="10" height="14" rx="1.8" fill="#6a80a8" stroke="#c8d8f0" stroke-width="0.8"/>
      </g>
      <g transform="rotate(20)">
        <rect x="-5" y="-7" width="10" height="14" rx="1.8" fill="#7a90b8" stroke="#ffe9a8" stroke-width="1"/>
        <path d="M0,-3 L2.8,0 L0,3 L-2.8,0 Z" fill="#ffe9a8"/>
      </g>
    </g>
    <g fill="#ffe9a8">
      <path d="M98,46 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.85"/>
      <circle cx="104" cy="58" r="1.2" opacity="0.6"/>
      <circle cx="30" cy="18" r="1.3" opacity="0.6"/>
    </g>
  </svg>`,

  gather: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="gather-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#6a3a14"/><stop offset="100%" stop-color="#1c0c06"/></radialGradient>
      <linearGradient id="gather-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f4fffd"/><stop offset="100%" stop-color="#c8f4ec"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#gather-bg)"/>
    <circle cx="42" cy="52" r="22" fill="rgba(255,150,80,0.16)"/>
    <g stroke="#ffd166" stroke-width="1.4" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.75">
      <path d="M72,30 Q64,44 52,54"/>
      <path d="M84,38 Q72,48 56,58"/>
      <path d="M76,50 Q66,56 56,61"/>
    </g>
    <g transform="translate(38 54) rotate(-28)">
      <path d="M-13,10 V-1 A13,13 0 0 1 13,-1 V10" fill="none" stroke="#3a0c0a" stroke-width="11"/>
      <path d="M-13,10 V-1 A13,13 0 0 1 13,-1 V10" fill="none" stroke="#c8302e" stroke-width="8.6"/>
      <path d="M-15.5,6 V-1 A15.5,15.5 0 0 1 -6,-15.5" fill="none" stroke="#ff8a7a" stroke-width="1.6" opacity="0.7"/>
      <rect x="-17.6" y="8" width="9.2" height="8" rx="1.4" fill="#c9d3e6" stroke="#f2f7ff" stroke-width="1"/>
      <rect x="8.4" y="8" width="9.2" height="8" rx="1.4" fill="#c9d3e6" stroke="#f2f7ff" stroke-width="1"/>
    </g>
    <g transform="translate(50 42)">
      <circle r="7" fill="rgba(255,220,120,0.22)"/>
      <path d="M0,-6.5 L-4,1 H-0.8 L-2.4,7.5 L3.2,-1 H0 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="0.8" stroke-linejoin="round"/>
    </g>
    <g transform="translate(74 24) rotate(-18)">
      <rect x="-6" y="-7.5" width="12" height="15" rx="2" fill="url(#gather-card)" stroke="#5fe0d0" stroke-width="1"/>
      <path d="M0,-3.4 L1,-1 L3.4,0 L1,1 L0,3.4 L-1,1 L-3.4,0 L-1,-1 Z" fill="#1f7a7a"/>
    </g>
    <g transform="translate(86 36) rotate(8)">
      <rect x="-6" y="-7.5" width="12" height="15" rx="2" fill="url(#gather-card)" stroke="#5fe0d0" stroke-width="1"/>
      <path d="M0,-3.4 L1,-1 L3.4,0 L1,1 L0,3.4 L-1,1 L-3.4,0 L-1,-1 Z" fill="#1f7a7a"/>
    </g>
    <g transform="translate(74 48) rotate(26)">
      <rect x="-6" y="-7.5" width="12" height="15" rx="2" fill="url(#gather-card)" stroke="#5fe0d0" stroke-width="1"/>
      <path d="M0,-3.4 L1,-1 L3.4,0 L1,1 L0,3.4 L-1,1 L-3.4,0 L-1,-1 Z" fill="#1f7a7a"/>
    </g>
    <g fill="#ffd166">
      <path d="M30,30 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.85"/>
      <circle cx="24" cy="46" r="1.3" opacity="0.6"/>
      <circle cx="92" cy="18" r="1.4" opacity="0.7"/>
      <circle cx="96" cy="52" r="1.1" opacity="0.5"/>
    </g>
    <g stroke="#9fe8e0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.6">
      <path d="M58,46 l-3,-4 M56,50 l-5,-1"/>
    </g>
  </svg>`,
};
