import type { CardId } from '../../shared/types';

/** Hand-crafted power icons. */
export const POWER_ICON_ART: Partial<Record<CardId, string>> = {
  thornaura: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(190,70,90,0.26)"/>
    <circle cx="60" cy="40" r="29" fill="none" stroke="#a8e6a0" stroke-width="1.2" stroke-dasharray="2 5" opacity="0.4"/>
    <path d="M58,12 C75,11 88,24 87,41 C86,57 74,67 60,67 C45,67 32,56 32,41 C32,27 43,13 58,12 Z" fill="none" stroke="#255c33" stroke-width="5" stroke-linecap="round"/>
    <path d="M58,12 C75,11 88,24 87,41 C86,57 74,67 60,67 C45,67 32,56 32,41 C32,27 43,13 58,12 Z" fill="none" stroke="#7fe0a0" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="9 5" opacity="0.55"/>
    <g fill="#d2ffd9" stroke="#4a9a5a" stroke-width="0.9" stroke-linejoin="round">
      <path d="M40,14 L34,6 L47,10 Z"/>
      <path d="M80,21 L91,15 L86,27 Z"/>
      <path d="M88,49 L98,53 L88,58 Z"/>
      <path d="M72,64 L78,74 L65,68 Z"/>
      <path d="M44,65 L35,72 L42,61 Z"/>
    </g>
    <path d="M38,24 q-9,-5 -13,2 q8,5 13,-2 Z" fill="#7fe0a0" stroke="#d2ffd9" stroke-width="0.8"/>
    <path d="M60,29 C64,35 66,38.5 66,42.5 a6,5.6 0 1 1 -12,0 C54,38.5 56,35 60,29 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M57,42 a3.2,3 0 0 0 2,4.2" stroke="#ff9aa6" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M68,62 C70,66 71,68 71,69.5 a3,2.6 0 1 1 -6,0 C65,68 66,66 68,62 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8"/>
    <path d="M84,37 C92,33 98,28 102,23" stroke="#ffe9a8" stroke-width="1.4" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.75"/>
    <path d="M84,36 L107,18 L98,41 Z" fill="#eaffd9" stroke="#7fe0a0" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M100,24 L106,20" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <g stroke="#ffd9a8" stroke-width="1.8" stroke-linecap="round">
      <path d="M109,16 L114,12"/><path d="M110,23 L116,23"/><path d="M106,13 L105,7"/>
    </g>
    <circle cx="26" cy="30" r="1.6" fill="#ffd9d2" opacity="0.6"/>
    <circle cx="24" cy="52" r="1.2" fill="#a8e6a0" opacity="0.6"/>
  </svg>`,
  soulharvest: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="soulharvest-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f2fff8"/><stop offset="55%" stop-color="#8ff0c8"/><stop offset="100%" stop-color="#3f8f8a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(110,230,170,0.24)"/>
    <path d="M28,74 L62,24" stroke="#a8763e" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M28,74 L62,24" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
    <rect x="30" y="63" width="10" height="4" rx="2" transform="rotate(-58 35 65)" fill="#5a3a1c"/>
    <path d="M60,22 C76,12 94,16 102,30 C90,26 76,26 64,32 Z" fill="url(#soulharvest-blade)" stroke="#eafff4" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M63,24 C78,16 92,19 99,28" stroke="#ffffff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M62,24 C68,28 70,34 68,40" stroke="#3f8f8a" stroke-width="1.4" fill="none" opacity="0.7"/>
    <g fill="#8ff0c8" opacity="0.9">
      <path d="M40,62 C36,57 38,52 41,48 C43,53 45,57 43,62 Z" stroke="#eafff4" stroke-width="0.8"/>
      <path d="M54,68 C50,63 52,58 55,54 C57,59 59,63 57,68 Z" stroke="#eafff4" stroke-width="0.8" opacity="0.85"/>
      <path d="M70,60 C67,56 69,52 71,49 C73,53 74,56 73,60 Z" stroke="#eafff4" stroke-width="0.8" opacity="0.7"/>
    </g>
    <path d="M44,52 C52,44 62,34 72,24" stroke="#b8ffe0" stroke-width="1.2" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.75"/>
    <path d="M58,50 C64,40 70,30 78,20" stroke="#b8ffe0" stroke-width="1" fill="none" stroke-dasharray="1 5" stroke-linecap="round" opacity="0.55"/>
    <g transform="translate(85 15) rotate(-8)">
      <rect x="-11" y="-13" width="22" height="27" rx="2.8" fill="rgba(234,255,244,0.28)" stroke="#b8ffe0" stroke-width="1.8"/>
      <path d="M0,-6 C3,-2 4,0 4,2 a4,3.6 0 1 1 -8,0 C-4,0 -3,-2 0,-6 Z" fill="#8ff0c8" stroke="#eafff4" stroke-width="0.8"/>
      <path d="M-7,-9 h14" stroke="#eafff4" stroke-width="1" opacity="0.7"/>
      <path d="M-7,8 h9" stroke="#8ff0c8" stroke-width="0.8" opacity="0.6"/>
    </g>
    <path d="M85,29 C83,37 79,43 73,47" stroke="#8ff0c8" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.8"/>
    <circle cx="98" cy="48" r="1.8" fill="#b8ffe0" opacity="0.7"/>
    <circle cx="24" cy="36" r="1.4" fill="#8ff0c8" opacity="0.6"/>
    <circle cx="32" cy="20" r="1" fill="#eafff4" opacity="0.5"/>
  </svg>`,
  bloodprice: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,70,0.3)"/>
    <circle cx="94" cy="32" r="13" fill="rgba(255,120,140,0.16)"/>
    <g fill="#e8b08a" stroke="#ffd9c2" stroke-width="1">
      <rect x="47" y="32" width="6.5" height="20" rx="3.2"/>
      <rect x="54.5" y="28" width="6.5" height="24" rx="3.2"/>
      <rect x="62" y="30" width="6.5" height="22" rx="3.2"/>
      <rect x="69.5" y="34" width="6" height="18" rx="3"/>
      <rect x="-3.5" y="-7" width="7" height="15" rx="3.5" transform="translate(44 52) rotate(-38)"/>
    </g>
    <path d="M43,48 C41,58 42,64 47,68 C53,72 67,72 73,68 C78,64 79,58 77,48 Z" fill="#e8b08a" stroke="#ffd9c2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M52,70 h16 v8 h-16 z" fill="#d9a078" stroke="#ffd9c2" stroke-width="1"/>
    <path d="M52,57 q6,4 12,0 M54,63 q5,3 10,0" stroke="#c98a6a" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M60,8 C63.5,13.5 65,16.5 65,19.5 a5,4.8 0 1 1 -10,0 C55,16.5 56.5,13.5 60,8 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M57,20 a2.6,2.4 0 0 0 1.6,3.4" stroke="#ff9aa6" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M60,26 V38" stroke="#ff9aa6" stroke-width="1.3" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(94 32) rotate(12)">
      <rect x="-10" y="-13" width="20" height="26" rx="2.6" fill="#f4e8d0" stroke="#fff8e0" stroke-width="1.4"/>
      <path d="M0,-6 L5,0 L0,6 L-5,0 Z" fill="#c94044"/>
      <path d="M-6,-9 h7 M-6,10 h12" stroke="#c94044" stroke-width="1.1" opacity="0.55"/>
    </g>
    <path d="M72,22 C78,22 84,24 88,28" stroke="#ff9aa6" stroke-width="1.3" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g fill="#ff9aa6">
      <circle cx="80" cy="52" r="1.8" opacity="0.8"/>
      <circle cx="30" cy="30" r="1.4" opacity="0.6"/>
      <circle cx="36" cy="20" r="1" opacity="0.5"/>
    </g>
    <path d="M22,44 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#ffd9d2" opacity="0.7"/>
  </svg>`,
  sanctuary: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,220,140,0.26)"/>
    <rect x="18" y="68" width="84" height="6" rx="2" fill="#8a7a5a" stroke="#f4ecd8" stroke-width="1"/>
    <rect x="26" y="74" width="68" height="5" rx="2" fill="#6b5a44" stroke="#d8cbaa" stroke-width="0.8"/>
    <path d="M32,68 V42 A28,28 0 0 1 88,42 V68 H79 V43 A19,19 0 0 0 41,43 V68 Z" fill="#b8a888" stroke="#f4ecd8" stroke-width="2" stroke-linejoin="round"/>
    <path d="M41,68 V43 A19,19 0 0 1 79,43 V68 Z" fill="rgba(40,30,20,0.45)"/>
    <g stroke="#8a7a5a" stroke-width="1.2" opacity="0.8">
      <path d="M32,50 H41 M32,58 H41 M79,50 H88 M79,58 H88"/>
      <path d="M36,16 L41,24 M52,10 L54,19 M68,10 L66,19 M84,16 L79,24"/>
    </g>
    <circle cx="60" cy="48" r="14" fill="rgba(160,255,180,0.2)"/>
    <path d="M60,32 L74,38 L74,50 C74,58 68,64 60,67 C52,64 46,58 46,50 L46,38 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="2" stroke-linejoin="round"/>
    <path d="M60,36 L70,40.5 L70,50 C70,56 65.5,60.5 60,63 C54.5,60.5 50,56 50,50 L50,40.5 Z" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1.2"/>
    <path d="M60,41 V57 M52,49 H68" stroke="#8ff0a8" stroke-width="3.8" stroke-linecap="round"/>
    <path d="M60,41 V57 M52,49 H68" stroke="#eafff0" stroke-width="1.4" stroke-linecap="round"/>
    <g fill="#8ff0a8" stroke="#d2ffd9" stroke-width="0.7">
      <path d="M78,14 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z"/>
      <path d="M90,26 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.8"/>
      <path d="M70,7 l1,2.6 2.6,1 -2.6,1 -1,2.6 -1,-2.6 -2.6,-1 2.6,-1 Z" opacity="0.7"/>
    </g>
    <path d="M88,42 C92,40 95,42 95,46 C95,50 91,50 89,48" stroke="#7fe0a0" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M89,48 q-4,2 -3,6 q5,0 5,-4 Z" fill="#7fe0a0" stroke="#d2ffd9" stroke-width="0.7"/>
    <circle cx="24" cy="52" r="1.4" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="96" cy="58" r="1.2" fill="#8ff0a8" opacity="0.6"/>
  </svg>`,
  battletrance: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(170,130,255,0.28)"/>
    <circle cx="60" cy="42" r="27" fill="none" stroke="#b48ef0" stroke-width="1.2" stroke-dasharray="2 5" opacity="0.6"/>
    <path d="M60,20 A22,22 0 0 1 76,58" fill="none" stroke="#d6bcff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M60,57 A15,15 0 0 1 47,31" fill="none" stroke="#ffe9a8" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
    <path d="M60,34 A8,8 0 0 1 66,50" fill="none" stroke="#d6bcff" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(60 42) rotate(-12)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d0" stroke="#fff8e0" stroke-width="1.2"/>
      <path d="M0,-4 L3.4,0 L0,4 L-3.4,0 Z" fill="#b48ef0"/>
      <path d="M-4,-7 h8" stroke="#b48ef0" stroke-width="0.9" opacity="0.6"/>
    </g>
    <g transform="translate(30 21) rotate(-18)">
      <path d="M0,-10 L8.5,-7 L8.5,1 C8.5,7 4,10 0,12 C-4,10 -8.5,7 -8.5,1 L-8.5,-7 Z" fill="#7fa8d8" stroke="#eef3fc" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-6 L4,-1 L0,6 L-4,-1 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(91 28) rotate(16)">
      <path d="M0,-12 L10,-8.5 L10,1 C10,8 5,12 0,14 C-5,12 -10,8 -10,1 L-10,-8.5 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,-7 L5,-1 L0,7 L-5,-1 Z" fill="#fff7dc"/>
    </g>
    <g transform="translate(84 62) rotate(28)">
      <path d="M0,-8 L6.5,-5.5 L6.5,0.5 C6.5,5 3,7.5 0,9 C-3,7.5 -6.5,5 -6.5,0.5 L-6.5,-5.5 Z" fill="#8f7fd0" stroke="#e0d0ff" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M0,-4.5 L3.4,-0.5 L0,4.5 L-3.4,-0.5 Z" fill="#ffe9a8" opacity="0.9"/>
    </g>
    <path d="M38,30 C44,36 48,40 50,44" stroke="#ffe9a8" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <path d="M82,36 C76,38 72,40 68,42" stroke="#d6bcff" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <path d="M72,56 C68,52 66,48 64,46" stroke="#d6bcff" stroke-width="1" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.5"/>
    <g fill="#ffe9a8">
      <circle cx="60" cy="42" r="2" opacity="0.9"/>
      <circle cx="24" cy="46" r="1.4" opacity="0.6"/>
      <circle cx="98" cy="46" r="1.2" opacity="0.5"/>
    </g>
  </svg>`,
  wardecho: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(140,200,255,0.26)"/>
    <path d="M70,26 A27,27 0 0 1 70,62" fill="none" stroke="#bfe4ff" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>
    <path d="M78,20 A35,35 0 0 1 78,68" fill="none" stroke="#bfe4ff" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
    <path d="M86,14 A43,43 0 0 1 86,74" fill="none" stroke="#bfe4ff" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2 4" opacity="0.35"/>
    <path d="M44,20 L66,28 L66,46 C66,59 56,66 44,70 C32,66 22,59 22,46 L22,28 Z" fill="#7fa8d8" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44,20 L66,28 L66,46 C66,59 56,66 44,70 Z" fill="#5a80b0"/>
    <path d="M44,26 L60,32 L60,46 C60,55 53,60 44,63 C35,60 28,55 28,46 L28,32 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>
    <path d="M44,34 L50,41 L44,50 L38,41 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1"/>
    <path d="M34,28 L39,25" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(89 40) rotate(10)">
      <path d="M0,-13 L13,-8.5 L13,1 C13,8.5 6.5,13 0,15 C-6.5,13 -13,8.5 -13,1 L-13,-8.5 Z" fill="rgba(191,228,255,0.2)"/>
      <path d="M0,-13 L13,-8.5 L13,1 C13,8.5 6.5,13 0,15" fill="none" stroke="#bfe4ff" stroke-width="1.4" stroke-dasharray="3 3" stroke-linejoin="round"/>
      <path d="M0,-13 L-13,-8.5 L-13,1 C-13,8.5 -6.5,13 0,15" fill="none" stroke="#eef3fc" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M0,-6 L5,-2 L0,7 L-5,-2 Z" fill="#bfe4ff" opacity="0.6"/>
    </g>
    <g transform="translate(84 14)">
      <path d="M0,-8 L-2,-2 L-8,0 L-2,2 L0,8 Z" fill="#ffe9a8"/>
      <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8" fill="none" stroke="#bfe4ff" stroke-width="1.2" stroke-dasharray="1.5 2" stroke-linejoin="round"/>
    </g>
    <circle cx="76" cy="55" r="1.6" fill="#bfe4ff" opacity="0.7"/>
    <circle cx="24" cy="64" r="1.3" fill="#bfe4ff" opacity="0.5"/>
    <circle cx="24" cy="22" r="1.1" fill="#eef3fc" opacity="0.5"/>
  </svg>`,
  regeneration: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,170,0.22)"/>
    <circle cx="60" cy="40" r="24" fill="none" stroke="#7fe0a0" stroke-width="1.2" stroke-dasharray="2 6" opacity="0.5"/>
    <path d="M60,16 A24,24 0 0 1 84,40" fill="none" stroke="#8ff0a8" stroke-width="3.4" stroke-linecap="round"/>
    <polygon points="79.5,35 88.5,35 84,44" fill="#8ff0a8"/>
    <path d="M60,64 A24,24 0 0 1 36,40" fill="none" stroke="#d2ffd9" stroke-width="3.4" stroke-linecap="round"/>
    <polygon points="31.5,45 40.5,45 36,36" fill="#d2ffd9"/>
    <circle cx="60" cy="40" r="12" fill="rgba(160,255,180,0.2)"/>
    <path d="M60,30 V50 M50,40 H70" stroke="#8ff0a8" stroke-width="8" stroke-linecap="round"/>
    <path d="M60,30 V50 M50,40 H70" stroke="#eafff0" stroke-width="3" stroke-linecap="round"/>
    <g opacity="0.5">
      <path d="M78,24 V34 M73,29 H83" stroke="#d2ffd9" stroke-width="3" stroke-linecap="round" transform="rotate(18 78 29)"/>
      <path d="M42,50 V58 M38,54 H46" stroke="#d2ffd9" stroke-width="2.4" stroke-linecap="round" transform="rotate(-14 42 54)"/>
    </g>
    <path d="M28,34 C24,30 26,24 32,24 C36,24 38,27 38,30" fill="none" stroke="#7fe0a0" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M32,24 q-1,-6 4,-8 q3,5 -1,9 Z" fill="#7fe0a0" stroke="#d2ffd9" stroke-width="0.7"/>
    <path d="M20,52 H28 L31,46 L35,58 L39,50 H44" fill="none" stroke="#8ff0a8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
    <g fill="#d2ffd9">
      <path d="M94,22 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="92" cy="54" r="1.6" opacity="0.7"/>
      <circle cx="26" cy="62" r="1.3" opacity="0.5"/>
    </g>
  </svg>`,
  bloodthirst: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,60,0.3)"/>
    <path d="M26,34 C20,44 22,56 30,62 M94,34 C100,44 98,56 90,62" fill="none" stroke="#ff9aa6" stroke-width="2" stroke-linecap="round" opacity="0.45"/>
    <path d="M40,24 C40,40 47,50 60,52 C73,50 80,40 80,24 Z" fill="#4a2430" stroke="#ffd9a8" stroke-width="2" stroke-linejoin="round"/>
    <path d="M43,26 C45,38 51,45 60,47 C69,45 75,38 77,26 Z" fill="#c9203a"/>
    <ellipse cx="60" cy="24" rx="20" ry="5" fill="#2a1218" stroke="#e5bf62" stroke-width="1.8"/>
    <ellipse cx="60" cy="24" rx="15.5" ry="3.3" fill="#e5384d"/>
    <path d="M72,26 q4,6 1.5,10 q-4.5,-1.5 -3.5,-8 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    <rect x="56" y="51" width="8" height="13" rx="2.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <ellipse cx="60" cy="68" rx="17" ry="5.5" fill="#c99a3a" stroke="#fff3cf" stroke-width="1.4"/>
    <ellipse cx="60" cy="66.5" rx="10" ry="2.6" fill="#8a6a2a" opacity="0.7"/>
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M50,13 L60,4 L70,13" stroke="#ff8a70" stroke-width="3.6"/>
      <path d="M50,20 L60,11 L70,20" stroke="#e5384d" stroke-width="3.2"/>
    </g>
    <path d="M60,4 L60,2" stroke="#ffe9a8" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(24 64)">
      <rect x="0" y="-2.5" width="20" height="5" rx="2.5" fill="#2a1218" stroke="#ffd9a8" stroke-width="0.8"/>
      <rect x="0" y="-2.5" width="9" height="5" rx="2.5" fill="#e5384d"/>
      <path d="M10,-2 V2" stroke="#ffe9a8" stroke-width="0.8" opacity="0.7"/>
    </g>
    <path d="M80,58 C86,54 90,50 92,44" stroke="#ff9aa6" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M90,66 C92,69 93,70.5 93,71.8 a2.6,2.2 0 1 1 -5.2,0 C87.8,70.5 88.6,69 90,66 Z"/>
      <circle cx="34" cy="20" r="1.6"/>
    </g>
    <circle cx="84" cy="18" r="1.3" fill="#ff9aa6" opacity="0.7"/>
  </svg>`,
  secondskin: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="secondskin-body" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#2e7a4a"/><stop offset="60%" stop-color="#6fce7e"/><stop offset="100%" stop-color="#b6ffd0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,230,190,0.24)"/>
    <path d="M22,71 C34,71 38,59 50,55" fill="none" stroke="rgba(234,255,240,0.24)" stroke-width="13.5" stroke-linecap="round"/>
    <path d="M22,71 C34,71 38,59 50,55" fill="none" stroke="rgba(234,255,240,0.55)" stroke-width="1.2" stroke-dasharray="4 3" stroke-linecap="round"/>
    <path d="M23,64.5 C34,65 37,53 49,49.5" fill="none" stroke="rgba(234,255,240,0.35)" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <path d="M20,75 L24,71 M20,67 L25,70" stroke="#eafff0" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
    <path d="M44,50 L48,55 L45,57.5 L51,60 L55,56.5" fill="none" stroke="#eafff0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
    <path d="M24,70 C36,70 40,58 52,54 C64,50 68,36 82,32" fill="none" stroke="url(#secondskin-body)" stroke-width="11" stroke-linecap="round"/>
    <path d="M46,56 C58,52 64,38 80,32" fill="none" stroke="#eafff0" stroke-width="2.2" stroke-linecap="round" opacity="0.5" transform="translate(0 -3)"/>
    <g stroke="#d2ffd9" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.6">
      <path d="M52,57 l3,3 M58,51 l3,3 M64,45 l3,2.6 M70,40 l3,2.6 M76,36 l3,2.4"/>
    </g>
    <g transform="translate(83 30) rotate(-22)">
      <ellipse rx="12" ry="7.2" fill="#6fce7e" stroke="#d2ffd9" stroke-width="1.8"/>
      <path d="M-5,4 Q2,7 9,3" stroke="#2e7a4a" stroke-width="1" fill="none" opacity="0.7"/>
      <circle cx="3.5" cy="-2" r="2" fill="#16323a"/>
      <circle cx="4.2" cy="-2.7" r="0.7" fill="#eafff0"/>
      <circle cx="-6" cy="-1.5" r="0.8" fill="#2e7a4a"/>
    </g>
    <path d="M95,26 q4,-2 6,0 M101,26 l3.5,-2 M101,26 l3.5,2" stroke="#e5384d" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <polygon points="24,70 18,73 22,65" fill="#2e7a4a" stroke="#6fce7e" stroke-width="0.8"/>
    <circle cx="62" cy="46" r="6.5" fill="rgba(255,220,120,0.25)"/>
    <path d="M62,41 L65.5,46 L62,52 L58.5,46 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.8"/>
    <g fill="#b6ffd0">
      <circle cx="30" cy="28" r="1.8" opacity="0.85"/>
      <circle cx="38" cy="20" r="1.5" opacity="0.7"/>
      <circle cx="46" cy="13" r="1.2" opacity="0.55"/>
      <circle cx="22" cy="38" r="1.3" opacity="0.6"/>
    </g>
    <circle cx="98" cy="52" r="1.6" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="18" cy="48" r="1" fill="#d2ffd9" opacity="0.5"/>
  </svg>`,
  deeppockets: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="deeppockets-leather" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8763e"/><stop offset="55%" stop-color="#6b4422"/><stop offset="100%" stop-color="#3a2212"/></linearGradient>
      <linearGradient id="deeppockets-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff7dc"/><stop offset="45%" stop-color="#ffd166"/><stop offset="100%" stop-color="#c9861a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,210,120,0.28)"/>
    <circle cx="60" cy="20" r="15" fill="rgba(255,225,150,0.18)"/>
    <path d="M40,38 C30,44 28,58 36,66 C42,72 78,72 84,66 C92,58 90,44 80,38 Z" fill="url(#deeppockets-leather)" stroke="#d6a86a" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M40,38 C34,46 34,58 40,64" fill="none" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
    <path d="M44,40 C50,34 70,34 76,40 C70,46 50,46 44,40 Z" fill="#2a1a10" stroke="#d6a86a" stroke-width="1.2"/>
    <ellipse cx="60" cy="40" rx="13" ry="4.2" fill="#120a06"/>
    <ellipse cx="60" cy="40" rx="9" ry="2.8" fill="#4a2e12"/>
    <ellipse cx="60" cy="40" rx="4.5" ry="1.5" fill="#8a5c1c" opacity="0.8"/>
    <path d="M45,38 C52,34 68,34 75,38" fill="none" stroke="#e5bf62" stroke-width="2.2" stroke-linecap="round"/>
    <g stroke="#c99a3a" stroke-width="1.4" fill="none" stroke-linecap="round">
      <path d="M47,39 C46,44 45,48 47,52"/>
      <path d="M73,39 C74,44 75,48 73,52"/>
    </g>
    <circle cx="47" cy="53" r="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <circle cx="73" cy="53" r="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M60,9 L69,18 L64,29 L56,29 L51,18 Z" fill="url(#deeppockets-gem)" stroke="#fff7dc" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,9 L64,18 L60,29 L56,18 Z" fill="#ffffff" opacity="0.28"/>
    <path d="M61,13 L57,19 H60 L58,25 L64,18 H61 Z" fill="#fff7dc" stroke="#e8a92a" stroke-width="0.5" stroke-linejoin="round"/>
    <g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round">
      <path d="M44,16 L39,12"/><path d="M76,16 L81,12"/><path d="M60,3 L60,-1"/>
    </g>
    <g fill="#ffd166" stroke="#fff7dc" stroke-width="0.6">
      <polygon points="40,28 44,24 48,29 43,32" opacity="0.9"/>
      <polygon points="76,26 80,22 83,27 78,30" opacity="0.7"/>
    </g>
    <g transform="translate(88 58) rotate(-16)">
      <ellipse rx="7" ry="7" fill="#e8bd52" stroke="#fff3bd" stroke-width="1.2"/>
      <ellipse rx="4.4" ry="4.4" fill="#c99a3a" stroke="#fff3bd" stroke-width="0.8"/>
      <path d="M-1.5,-2.5 L1.5,0 L-1.5,2.5" stroke="#fff7dc" stroke-width="1" fill="none"/>
    </g>
    <g transform="translate(31 60) rotate(14)">
      <ellipse rx="6" ry="6" fill="#e8bd52" stroke="#fff3bd" stroke-width="1.1"/>
      <ellipse rx="3.6" ry="3.6" fill="#c99a3a" stroke="#fff3bd" stroke-width="0.7"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M96,34 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="24" cy="38" r="1.5" opacity="0.6"/>
      <circle cx="22" cy="24" r="1.1" opacity="0.5"/>
    </g>
  </svg>`,
  // Card Sharp: a fan of cards out of a lace cuff, one extra ace slipping free
  // and arcing up in a glow - the free card drawn every turn.
  cardsharp: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="cardsharp-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#e8d4b0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,210,120,0.26)"/>
    <path d="M26,58 Q44,50 58,56" stroke="#ffe9a8" stroke-width="1.2" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.45"/>
    <g transform="translate(54 80)">
      <g transform="rotate(-22)">
        <rect x="-8.5" y="-36" width="17" height="29" rx="2.8" fill="#6a4a72" stroke="#e0d0f0" stroke-width="1"/>
        <path d="M0,-31 L5,-22 L0,-13 L-5,-22 Z" fill="none" stroke="#e0d0f0" stroke-width="0.8" opacity="0.7"/>
      </g>
      <g transform="rotate(-2)">
        <rect x="-8.5" y="-36" width="17" height="29" rx="2.8" fill="rgba(30,16,30,0.45)" transform="translate(-2 2)"/>
        <rect x="-8.5" y="-36" width="17" height="29" rx="2.8" fill="url(#cardsharp-face)" stroke="#fff4e0" stroke-width="1.1"/>
        <path d="M0,-32 C2.4,-28 4,-26 4,-23.5 a4,3.6 0 1 1 -8,0 C-4,-26 -2.4,-28 0,-32 Z" fill="#c94044"/>
        <path d="M-5,-16 h10" stroke="#c94044" stroke-width="1" opacity="0.5"/>
      </g>
    </g>
    <path d="M42,72 Q55,67.5 70,72 L72,78 Q55,82.5 40,78 Z" fill="#5a3a6a" stroke="#e0d0f0" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M42,72 Q55,67.5 70,72" fill="none" stroke="#e0d0f0" stroke-width="1" opacity="0.65"/>
    <g stroke="#f0e8ff" stroke-width="1" opacity="0.7" stroke-linecap="round">
      <path d="M45,73.5 V77"/><path d="M50,72.3 V76"/><path d="M55,71.8 V75.5"/><path d="M60,71.8 V75.5"/><path d="M65,72.4 V76"/><path d="M69,73.4 V77"/>
    </g>
    <path d="M58,44 Q74,28 84,28" stroke="#ffe9a8" stroke-width="1.4" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.85"/>
    <g transform="translate(90 26) rotate(14)">
      <rect x="-9.5" y="-14" width="19" height="28" rx="2.8" fill="#fff8e8" stroke="#ffe9a8" stroke-width="1.7"/>
      <rect x="-6.8" y="-11.2" width="13.6" height="22.4" rx="1.8" fill="none" stroke="#c99a3a" stroke-width="0.8" opacity="0.65"/>
      <path d="M0,-6.5 L5.5,0 L0,6.5 L-5.5,0 Z" fill="#c94044" stroke="#ff9aa6" stroke-width="0.7"/>
    </g>
    <g stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round">
      <path d="M104,12 L109,8"/><path d="M105,18 L111,18"/><path d="M98,10 L97,5"/>
    </g>
    <path d="M26,28 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="72" cy="14" r="1.4" fill="#ffe9a8" opacity="0.7"/>
  </svg>`,
  // Living Wall: a crenellated wall with a mossy stone face wakes up and grows
  // a fresh block into the ward mounted on it - the ward reinforced each turn.
  livingwall: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(130,220,150,0.22)"/>
    <path d="M26,70 V44 H36 V36 H48 V44 H60 V36 H72 V44 H84 V36 H94 V70 Z" fill="#6b7a68" stroke="#d8e8cc" stroke-width="2" stroke-linejoin="round"/>
    <path d="M60,44 H94 V70 H60 Z" fill="#4e5c4c" opacity="0.5"/>
    <g stroke="#3e4a3c" stroke-width="1" opacity="0.65">
      <path d="M26,52 H94 M26,61 H94"/>
      <path d="M38,44 V52 M56,52 V61 M76,44 V52 M44,61 V70 M68,61 V70 M86,61 V70"/>
    </g>
    <path d="M40,49 Q46,45 51,49" fill="none" stroke="#2e3a2c" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    <ellipse cx="46" cy="56" rx="3.2" ry="2.6" fill="#a8ffb8" stroke="#eafff0" stroke-width="0.7"/>
    <ellipse cx="62" cy="56" rx="3.2" ry="2.6" fill="#a8ffb8" stroke="#eafff0" stroke-width="0.7"/>
    <circle cx="46" cy="56" r="1.1" fill="#1e3a22"/><circle cx="62" cy="56" r="1.1" fill="#1e3a22"/>
    <path d="M50,64 Q54,67 58,64" stroke="#2e3a2c" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M28,70 C32,60 28,52 34,46 C37,43 39,40 42,37" fill="none" stroke="#4a9a5a" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#7fe0a0" stroke="#d2ffd9" stroke-width="0.6">
      <path d="M33,56 q-7,-3 -8,4 q7,3 8,-4 Z"/>
      <path d="M34,63 q7,-2 7,5 q-7,2 -7,-5 Z"/>
      <path d="M40,42 q-6,-4 -8,3 q6,4 8,-3 Z"/>
    </g>
    <path d="M92,68 C88,60 92,52 88,46" fill="none" stroke="#4a9a5a" stroke-width="2" stroke-linecap="round"/>
    <path d="M89,55 q7,-3 7,4 q-7,2 -7,-4 Z" fill="#7fe0a0" stroke="#d2ffd9" stroke-width="0.6"/>
    <path d="M60,8 L74,14 L74,27 C74,36 68,41 60,44 C52,41 46,36 46,27 L46,14 Z" fill="rgba(140,200,255,0.2)" stroke="#bfe4ff" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,13 L69,17 L69,27 C69,33 65,36.5 60,38.5 C55,36.5 51,33 51,27 L51,17 Z" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="1" stroke-dasharray="3 3"/>
    <path d="M60,36 V22 M54,28 L60,21 L66,28" stroke="#8ff0a8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#8ff0a8" stroke="#eafff0" stroke-width="0.7">
      <circle cx="52" cy="24" r="2.2"/><circle cx="68" cy="24" r="2.2"/>
    </g>
    <g transform="translate(34 24) rotate(-14)">
      <rect x="-5" y="-5" width="10" height="10" rx="1.8" fill="#8a9a86" stroke="#e8f4dc" stroke-width="1"/>
      <path d="M-2,-1 h4 M0,-3 v4" stroke="#8ff0a8" stroke-width="1" stroke-linecap="round" opacity="0.9"/>
    </g>
    <path d="M40,28 Q46,30 50,30" stroke="#8ff0a8" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.8"/>
    <g fill="#a8ffb8" opacity="0.8"><circle cx="30" cy="30" r="1.4"/><circle cx="96" cy="30" r="1.2"/><circle cx="84" cy="20" r="1"/></g>
  </svg>`,
  // Sanguine Bond: a green healing ring crossed with a barbed blood ring, the
  // two linked like chain - every heal pulls two damage through the bond.
  sanguinebond: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="sanguinebond-heal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eafff0"/><stop offset="55%" stop-color="#8ff0a8"/><stop offset="100%" stop-color="#2e7a4a"/></linearGradient>
      <linearGradient id="sanguinebond-blood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff9aa6"/><stop offset="55%" stop-color="#d92a44"/><stop offset="100%" stop-color="#6b0a1a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(210,50,80,0.28)"/>
    <circle cx="43" cy="35" r="14" fill="rgba(140,255,170,0.12)" stroke="url(#sanguinebond-heal)" stroke-width="4.6"/>
    <path d="M43,29 V41 M37,35 H49" stroke="#eafff0" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="66" cy="45" r="14" fill="rgba(229,56,77,0.14)" stroke="url(#sanguinebond-blood)" stroke-width="4.6"/>
    <path d="M56.8,32.6 A14,14 0 0 1 50.4,46.9" fill="none" stroke="url(#sanguinebond-heal)" stroke-width="4.6"/>
    <path d="M56.8,32.6 A14,14 0 0 1 50.4,46.9" fill="none" stroke="#eafff0" stroke-width="1" opacity="0.5"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8" stroke-linejoin="round">
      <path d="M79,50 L90,54 L81,57 Z"/>
      <path d="M71,58.5 L74,69 L66,62 Z"/>
      <path d="M57,51 L49,56 L56,56.5 Z" opacity="0.9"/>
    </g>
    <path d="M66,59 C68.5,62.5 69.6,65 69.6,67 a3.8,3.3 0 1 1 -7.6,0 C62,65 63,62.5 66,59 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <circle cx="52" cy="66" r="1.6"/>
      <circle cx="82" cy="36" r="1.4"/>
    </g>
    <g fill="#8ff0a8">
      <circle cx="30" cy="22" r="1.6" opacity="0.8"/>
      <path d="M30,52 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.7"/>
    </g>
    <path d="M86,20 l1.3,3.1 3.1,1.3 -3.1,1.3 -1.3,3.1 -1.3,-3.1 -3.1,-1.3 3.1,-1.3 Z" fill="#ffd9d2" opacity="0.6"/>
  </svg>`,
  // Pack Leader: the alpha wolf's snarling face under a full moon, gold claw
  // marks growing sharper as the pack answers - Strength from every Attack.
  packleader: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.28)"/>
    <circle cx="60" cy="35" r="25" fill="rgba(255,240,200,0.14)"/>
    <circle cx="60" cy="35" r="25" fill="none" stroke="#ffe9a8" stroke-width="1" stroke-dasharray="2 5" opacity="0.35"/>
    <path d="M60,13 L51,15 L47,8 L41,17 L35,15 L38,25 C34,29 34,36 38,42 L42,47 L45,43 L47,50 C51,57 56,60 60,60 C64,60 69,57 73,50 L75,43 L78,47 L82,42 C86,36 86,29 82,25 L85,15 L79,17 L73,8 L69,15 Z" fill="#8a94a8" stroke="#e8eef8" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,20 C70,20 78,27 78,36 C78,42 74,45 70,47 L68,53 C65,57 62,58 60,58 C58,58 55,57 52,53 L50,47 C46,45 42,42 42,36 C42,27 50,20 60,20 Z" fill="#c7d2e8"/>
    <path d="M40,56 L34,64 L43,61 L46,70 L53,63 L60,71 L67,63 L74,70 L77,61 L86,64 L80,56 Z" fill="#8a94a8" stroke="#e8eef8" stroke-width="1.4" stroke-linejoin="round" opacity="0.95"/>
    <path d="M60,20 C70,20 78,27 78,36 C78,42 74,45 70,47 L68,53 C65,57 62,58 60,58 Z" fill="#aeb8d0" opacity="0.6"/>
    <path d="M47,13 L43,21 L51,20 Z" fill="#6a4a58" opacity="0.9"/>
    <path d="M73,13 L77,21 L69,20 Z" fill="#6a4a58" opacity="0.9"/>
    <path d="M60,22 L57,28 L60,32 L63,28 Z" fill="#8a94a8" opacity="0.7"/>
    <path d="M60,38 C66,38 70,42 70,47 C70,53 66,56 60,56 C54,56 50,53 50,47 C50,42 54,38 60,38 Z" fill="#f4e8d0" stroke="#fff8e8" stroke-width="1"/>
    <path d="M60,43 L64.5,46.5 L60,50 L55.5,46.5 Z" fill="#2a2430"/>
    <path d="M51,51 Q60,49 69,51 Q65,58.5 60,59.5 Q55,58.5 51,51 Z" fill="#3a1420" stroke="#6a5a52" stroke-width="0.9"/>
    <path d="M52,51.5 L55,56 L57.5,52.5 L60,57.5 L62.5,52.5 L65,56 L68,51.5 Z" fill="#fff8e8" stroke="#d8c8b0" stroke-width="0.5" stroke-linejoin="round"/>
    <path d="M56,59 L58,56.5 L60,59.5 L62,56.5 L64,59" fill="#fff8e8" opacity="0.9"/>
    <path d="M47,33 L54,30.5 L56,33.5 L53,36 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="0.6"/>
    <path d="M73,33 L66,30.5 L64,33.5 L67,36 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="0.6"/>
    <path d="M52,32 L53,35 M68,32 L67,35" stroke="#2a2430" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M46,35.5 L54,36 M74,35.5 L66,36" stroke="#4a5570" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <path d="M45,26.5 L55,29 M75,26.5 L65,29" stroke="#4a5570" stroke-width="2.2" stroke-linecap="round"/>
    <g stroke="#4a5570" stroke-width="1.1" stroke-linecap="round" opacity="0.7" fill="none">
      <path d="M44,40 Q47,42 45,45"/><path d="M76,40 Q73,42 75,45"/>
      <path d="M54,44 Q56,46 55,48"/><path d="M66,44 Q64,46 65,48"/>
    </g>
    <g stroke-linecap="round">
      <path d="M16,68 L30,54" stroke="#8a5a2a" stroke-width="4.4"/>
      <path d="M20,72 L34,58" stroke="#8a5a2a" stroke-width="4.4"/>
      <path d="M26,74 L38,62" stroke="#8a5a2a" stroke-width="4.4"/>
      <path d="M16,68 L30,54" stroke="#ffd166" stroke-width="2"/>
      <path d="M20,72 L34,58" stroke="#ffd166" stroke-width="2"/>
      <path d="M26,74 L38,62" stroke="#ffd166" stroke-width="2"/>
    </g>
    <g fill="#ffe9a8" opacity="0.8">
      <path d="M96,58 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z"/>
      <circle cx="94" cy="22" r="1.5"/>
      <circle cx="28" cy="30" r="1.2" opacity="0.7"/>
    </g>
    <g fill="#4a5570" opacity="0.85">
      <ellipse cx="92" cy="69" rx="4.6" ry="3.6"/>
      <ellipse cx="86.8" cy="64.2" rx="1.6" ry="2" transform="rotate(-24 86.8 64.2)"/>
      <ellipse cx="90.4" cy="62.4" rx="1.6" ry="2"/>
      <ellipse cx="94.2" cy="63.2" rx="1.6" ry="2" transform="rotate(18 94.2 63.2)"/>
      <ellipse cx="97.4" cy="66.4" rx="1.5" ry="1.9" transform="rotate(40 97.4 66.4)"/>
    </g>
    <g fill="#4a5570" opacity="0.55">
      <ellipse cx="104" cy="60" rx="2.8" ry="2.2"/>
      <circle cx="100.6" cy="56.6" r="1"/><circle cx="103.4" cy="55.8" r="1"/><circle cx="106" cy="56.8" r="1"/>
    </g>
  </svg>`,
  // Duelist's Poise: a rapier held level, balanced on one gloved fingertip while
  // teal energy motes gather above the guard - poise turns Instants into Energy.
  duelistspoise: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="duelistspoise-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#aebbd4"/><stop offset="55%" stop-color="#f2f7ff"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <linearGradient id="duelistspoise-guard" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="60%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,220,255,0.22)"/>
    <path d="M50,38 A9,9 0 0 1 62,33" stroke="#7fe8dc" stroke-width="1.3" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g>
      <polygon points="50,45.6 100,44.4 106,46 100,47.6 50,48.4" fill="url(#duelistspoise-blade)" stroke="#eef3fc" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M53,46.8 L99,45.8" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>
      <path d="M50,47.4 L100,46.6" stroke="#5a6886" stroke-width="0.8" opacity="0.6"/>
    </g>
    <path d="M45,46.5 C41,38 49,33 54,38.5 C58,43 54,49.5 48,51" fill="none" stroke="url(#duelistspoise-guard)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M43,42 Q48.5,46.5 46,53.5" fill="none" stroke="#e8bd52" stroke-width="2" stroke-linecap="round"/>
    <circle cx="50" cy="47" r="2.2" fill="#fff3bd" stroke="#8a5f1c" stroke-width="0.7"/>
    <rect x="32" y="44" width="14" height="5.4" rx="2.7" fill="#4a2e3a" stroke="#d6a86a" stroke-width="0.9"/>
    <path d="M36,44.2 V49" stroke="#d6a86a" stroke-width="1" opacity="0.8"/>
    <path d="M40,44.2 V49" stroke="#d6a86a" stroke-width="1" opacity="0.8"/>
    <circle cx="29" cy="46.7" r="3.6" fill="#e8bd52" stroke="#fff3bd" stroke-width="1.1"/>
    <circle cx="28" cy="45.6" r="1.1" fill="#fff8e0" opacity="0.9"/>
    <path d="M46,58 C48,54 56,52 63,54 C69,56 71,62 69,68 C67,73 60,75 54,73 C48,71 44,65 46,58 Z" fill="#3a4462" stroke="#c7d2e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M54.5,54 C53.5,50 54.5,46.8 57.5,46.8 C60.5,46.8 61.5,50 61,54 L60.5,58 L54.5,58 Z" fill="#3a4462" stroke="#c7d2e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M47,60 C44,61 43,65 46,67 C49,69 52,67 53,64" fill="#3a4462" stroke="#c7d2e8" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M64,56 Q66,60 64,64 M61,55 Q63,60 61,66" fill="none" stroke="#c7d2e8" stroke-width="0.9" opacity="0.55" stroke-linecap="round"/>
    <path d="M42,72 Q55,67 68,72 L70,80 Q55,85 40,80 Z" fill="#2a3244" stroke="#c7d2e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M43,72 Q55,67.5 67,72" stroke="#ffd166" stroke-width="1.3" fill="none" opacity="0.8"/>
    <g fill="#7fe8dc" stroke="#eafffb" stroke-width="0.7">
      <path d="M66,27 L71,33 L66,39 L61,33 Z"/>
      <path d="M78,22 L81.5,26 L78,30 L74.5,26 Z" opacity="0.85"/>
      <path d="M52,22 L55,25.5 L52,29 L49,25.5 Z" opacity="0.7"/>
    </g>
    <g fill="none" stroke="#7fe8dc" stroke-linecap="round" opacity="0.6">
      <circle cx="66" cy="33" r="9" stroke-width="0.9" stroke-dasharray="1.5 3"/>
      <path d="M66,44 V41" stroke-width="1.2"/>
    </g>
    <path d="M86,56 C90,54 92,50 92,46" stroke="#7fe8dc" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <circle cx="92" cy="44" r="1.6" fill="#7fe8dc" opacity="0.7"/>
    <circle cx="28" cy="26" r="1.4" fill="#7fe8dc" opacity="0.5"/>
    <circle cx="100" cy="62" r="1.2" fill="#eafffb" opacity="0.4"/>
  </svg>`,
  // Arcane Ward: a crystalline ward inside a spinning hex rune lattice, fed by
  // a dissolving Power card - every Power leaves 3 Block behind.
  arcaneward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="arcaneward-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaf4ff"/><stop offset="55%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#5a6fd6"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(160,120,255,0.26)"/>
    <g fill="none" stroke="#b48ef0" stroke-linejoin="round">
      <path d="M91,38 L75.5,64.8 L44.5,64.8 L29,38 L44.5,11.2 L75.5,11.2 Z" stroke-width="1.6" opacity="0.85"/>
      <path d="M84,38 L71.9,59 L48.1,59 L36,38 L48.1,17 L71.9,17 Z" stroke-width="1" stroke-dasharray="2 4" opacity="0.6"/>
    </g>
    <g stroke="#d6bcff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.9">
      <path d="M91,38 h-4 M91,38 l-2,-3.4"/>
      <path d="M75.5,64.8 l-2,-3.4 M75.5,64.8 l-3.6,1"/>
      <path d="M44.5,64.8 l2,-3.4 M44.5,64.8 l-3.6,1"/>
      <path d="M29,38 h4 M29,38 l2,-3.4"/>
      <path d="M44.5,11.2 l2,3.4 M44.5,11.2 l-3.6,-1"/>
      <path d="M75.5,11.2 l-2,3.4 M75.5,11.2 l3.6,-1"/>
    </g>
    <path d="M60,20 L68.66,25 L68.66,35 L60,40 L51.34,35 L51.34,25 Z" fill="rgba(160,210,255,0.22)" stroke="#bfe4ff" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M51.34,35 L60,40 L60,50 L51.34,55 L42.68,50 L42.68,40 Z" fill="rgba(160,210,255,0.18)" stroke="#bfe4ff" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M68.66,35 L77.32,40 L77.32,50 L68.66,55 L60,50 L60,40 Z" fill="rgba(160,210,255,0.18)" stroke="#bfe4ff" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M60,40 L68.66,35 L77.32,40 L68.66,45 Z" fill="#9fd0ff" opacity="0.25"/>
    <path d="M60,25 L65.2,28 L65.2,32 L60,35 L54.8,32 L54.8,28 Z" fill="url(#arcaneward-glass)" stroke="#eaffff" stroke-width="1" stroke-linejoin="round"/>
    <path d="M51.34,40 L56.5,43 L56.5,47 L51.34,50 L46.2,47 L46.2,43 Z" fill="url(#arcaneward-glass)" stroke="#eaffff" stroke-width="1" stroke-linejoin="round" opacity="0.85"/>
    <path d="M68.66,40 L73.8,43 L73.8,47 L68.66,50 L63.5,47 L63.5,43 Z" fill="url(#arcaneward-glass)" stroke="#eaffff" stroke-width="1" stroke-linejoin="round" opacity="0.85"/>
    <g fill="#eaffff">
      <circle cx="60" cy="30" r="1.5"/><circle cx="51.34" cy="45" r="1.5"/><circle cx="68.66" cy="45" r="1.5"/>
    </g>
    <g transform="translate(26 61) rotate(-14)">
      <rect x="-7" y="-10" width="14" height="20" rx="2.2" fill="#f4e8d0" stroke="#fff8e0" stroke-width="1.3"/>
      <path d="M0,-5 L3.4,0 L0,5 L-3.4,0 Z" fill="#c99a3a"/>
      <path d="M-4,-7 h8" stroke="#c99a3a" stroke-width="0.8" opacity="0.6"/>
    </g>
    <path d="M34,54 C40,50 44,45 48,42" stroke="#9fe8ff" stroke-width="1.3" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.8"/>
    <g fill="#9fe8ff">
      <circle cx="37" cy="52" r="1.4" opacity="0.9"/>
      <circle cx="42" cy="47.5" r="1.1" opacity="0.7"/>
      <circle cx="45" cy="44" r="0.9" opacity="0.6"/>
    </g>
    <g fill="#d6bcff">
      <path d="M96,20 l1.3,3.1 3.1,1.3 -3.1,1.3 -1.3,3.1 -1.3,-3.1 -3.1,-1.3 3.1,-1.3 Z" opacity="0.9"/>
      <circle cx="100" cy="50" r="1.4" opacity="0.6"/>
      <circle cx="22" cy="30" r="1.2" opacity="0.5"/>
    </g>
  </svg>`,
  // Vengeful Echo: a wound in your ward rings outward like a struck bell and the
  // echo lands as a red vulnerable rune on the enemy's shield - hurt them back.
  vengefulecho: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="vengefulecho-rune" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe0e4"/><stop offset="55%" stop-color="#ff5c70"/><stop offset="100%" stop-color="#a01c34"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(210,70,120,0.26)"/>
    <g fill="none" stroke="#ff8a9a" stroke-linecap="round">
      <path d="M38,24 A16,16 0 0 1 38,56" stroke-width="2.2" opacity="0.85"/>
      <path d="M38,16 A24,24 0 0 1 38,64" stroke-width="1.7" opacity="0.55"/>
      <path d="M38,8 A32,32 0 0 1 38,72" stroke-width="1.3" stroke-dasharray="3 5" opacity="0.3"/>
    </g>
    <g transform="rotate(-6 30 40)">
      <path d="M30,22 L43,27 L43,44 C43,53 37,59 30,62 C23,59 17,53 17,44 L17,27 Z" fill="#56637f" stroke="#c7d2e8" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M30,22 L43,27 L43,44 C43,53 37,59 30,62 Z" fill="#3e4a62" opacity="0.6"/>
      <path d="M30,26 L26,34 L32,38 L27,46 L31,54" fill="none" stroke="#2a3244" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M30,26 L26,34 L32,38 L27,46 L31,54" fill="none" stroke="#ff8a9a" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>
      <path d="M26,30 C25,34 24,36 24,38 a3.4,2.9 0 1 0 6.8,0 C30.8,36 29,33 26,30 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    </g>
    <g transform="rotate(8 86 40)">
      <path d="M86,21 L101,26.5 L101,42 C101,52 94.5,58.5 86,62 C77.5,58.5 71,52 71,42 L71,26.5 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M86,21 L101,26.5 L101,42 C101,52 94.5,58.5 86,62 Z" fill="#5a6886" opacity="0.55"/>
      <path d="M86,27 L94,30 L94,42 C94,48 90.5,52 86,54.5 C81.5,52 78,48 78,42 L78,30 Z" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.1"/>
      <path d="M86,33 L92,40 L86,49 L80,40 Z" fill="url(#vengefulecho-rune)" stroke="#ffe0e4" stroke-width="1" stroke-linejoin="round"/>
      <path d="M86,36 V45" stroke="#7d1424" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
      <path d="M97,32 L92,37 M98,44 L92,45 M94,53 L90,49" stroke="#2a3244" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
      <path d="M74,25 L78,29" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g transform="translate(70 39)" fill="#ffe0e4" stroke="#ff5c70" stroke-width="0.7">
      <path d="M0,-7 L2,-2 L7,0 L2,2 L0,7 L-2,2 L-7,0 L-2,-2 Z"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <circle cx="50" cy="62" r="1.8"/>
      <circle cx="56" cy="68" r="1.3" opacity="0.8"/>
      <path d="M44,66 C45.6,68.4 46.3,69.6 46.3,70.6 a2.3,2 0 1 1 -4.6,0 C41.7,69.6 42.4,68.4 44,66 Z"/>
    </g>
    <circle cx="24" cy="20" r="1.4" fill="#ff8a9a" opacity="0.6"/>
    <circle cx="104" cy="20" r="1.2" fill="#ffe0e4" opacity="0.5"/>
  </svg>`,
  // Stoneborn: a huge stone fist heaves up from rubble while a small ward sinks
  // into its knuckles, gilding every crack - wards raised are Strength gained.
  stoneborn: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="stoneborn-rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a89a80"/><stop offset="50%" stop-color="#7a6a52"/><stop offset="100%" stop-color="#3e3226"/></linearGradient>
      <linearGradient id="stoneborn-ward" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaf6ff"/><stop offset="60%" stop-color="#8fd0ff"/><stop offset="100%" stop-color="#4a7fc0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.26)"/>
    <ellipse cx="60" cy="73" rx="28" ry="4" fill="rgba(20,16,12,0.4)"/>
    <g fill="#5a4c3a" stroke="#c8b89a" stroke-width="0.8">
      <ellipse cx="27" cy="71" rx="6" ry="3.6"/>
      <ellipse cx="41" cy="75" rx="4.6" ry="2.8"/>
      <ellipse cx="76" cy="75" rx="5.6" ry="3.2"/>
      <ellipse cx="92" cy="71" rx="4.6" ry="2.8"/>
    </g>
    <path d="M46,56 L72,56 L78,76 L40,76 Z" fill="url(#stoneborn-rock)" stroke="#e8dcc0" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M60,56 L72,56 L78,76 L60,76 Z" fill="#2e2418" opacity="0.3"/>
    <path d="M50,62 H68 M48,68 H66" stroke="#2e2418" stroke-width="1" opacity="0.5" stroke-linecap="round"/>
    <g transform="rotate(-6 60 46)">
      <path d="M40,38 C40,30 46,25 53,26 L69,26 C77,26 83,31 83,38 L83,48 C83,57 75,62 61,62 C47,62 39,57 39,48 Z" fill="url(#stoneborn-rock)" stroke="#e8dcc0" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M61,26 L69,26 C77,26 83,31 83,38 L83,48 C83,57 75,62 61,62 Z" fill="#2e2418" opacity="0.28"/>
      <g fill="url(#stoneborn-rock)" stroke="#e8dcc0" stroke-width="1.4">
        <rect x="41" y="30" width="14" height="14" rx="5"/>
        <rect x="52" y="27" width="14" height="17" rx="5"/>
        <rect x="63" y="28" width="14" height="16" rx="5"/>
        <rect x="73" y="32" width="12" height="12" rx="5"/>
        <rect x="36" y="43" width="20" height="14" rx="7" transform="rotate(-24 46 50)"/>
      </g>
      <g fill="none" stroke="#2e2418" stroke-width="1.1" stroke-linecap="round" opacity="0.6">
        <path d="M51,34 Q51,38 52,41"/>
        <path d="M61,33 Q61,37 62,40"/>
        <path d="M71,35 Q71,38 71,41"/>
        <path d="M40,50 Q44,48 47,50"/>
      </g>
      <path d="M60,7 L71,11.5 L71,19 C71,25 66,28.5 60,31 C54,28.5 49,25 49,19 L49,11.5 Z" fill="rgba(140,200,255,0.28)" stroke="#bfe4ff" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M60,11 L66,13.8 L66,19 C66,22.5 63.5,24.5 60,26 C56.5,24.5 54,22.5 54,19 L54,13.8 Z" fill="url(#stoneborn-ward)" opacity="0.7"/>
      <path d="M60,14 L63.5,19 L60,24 L56.5,19 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.8"/>
      <path d="M54,29 C57,32 58,34 59,36 M60,31 V36 M66,29 C63,32 62,34 61,36" stroke="#8fd0ff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-dasharray="2 2" opacity="0.85"/>
      <g fill="none" stroke="#ffd166" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M59,36 L56,41 L60,45 L57,50"/>
        <path d="M52,32 L46,35 L42,33"/>
        <path d="M68,32 L74,35 L78,33"/>
        <path d="M74,50 L80,52"/>
        <path d="M44,52 L38,54"/>
      </g>
      <g fill="none" stroke="#ffe9a8" stroke-width="0.9" stroke-linecap="round" opacity="0.7">
        <path d="M46,35 L46,32 M42,33 L40,31"/>
        <path d="M74,35 L74,32 M78,33 L80,31"/>
      </g>
      <g fill="#6fae5a" stroke="#b6ffc6" stroke-width="0.6" opacity="0.9">
        <path d="M34,64 q-6,-3 -7,3 q6,3 7,-3 Z"/>
        <path d="M38,69 q5,-2 5,4 q-5,1 -5,-4 Z"/>
        <path d="M82,62 q6,-3 7,3 q-6,3 -7,-3 Z"/>
        <path d="M52,72 q4,-2 4,3 q-4,1 -4,-3 Z"/>
      </g>
    </g>
    <g fill="#8a7a66" stroke="#e8dcc0" stroke-width="0.7">
      <path d="M20,46 l4,-2 3,3 -2,4 -4,-1 Z" opacity="0.9"/>
      <path d="M94,44 l3,-1 2,3 -2,3 -3,-2 Z" opacity="0.8"/>
      <path d="M30,26 l2.4,-1 1.6,2 -1.4,2.4 -2.4,-1 Z" opacity="0.7"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M92,20 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.85"/>
      <circle cx="26" cy="22" r="1.4" opacity="0.6"/>
      <circle cx="96" cy="58" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  // Warden's Resolve: a cracked warden's shield gripped by a gauntlet; every
  // wound in it seeds a fresh little ward, and one bead of blood falls.
  wardensresolve: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wardensresolve-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="45%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="wardensresolve-ward" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="60%" stop-color="#8fd8ff"/><stop offset="100%" stop-color="#4a7fc0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.26)"/>
    <g transform="rotate(-4 60 40)">
      <path d="M60,6 L85,15.5 L85,37 C85,53 74,63.5 60,70 C46,63.5 35,53 35,37 L35,15.5 Z" fill="url(#wardensresolve-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M60,6 L85,15.5 L85,37 C85,53 74,63.5 60,70 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M60,12 L79,19.5 L79,37 C79,49 71,57 60,62.5 C49,57 41,49 41,37 L41,19.5 Z" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.3"/>
      <path d="M66,13 L60,23 L65,30 L58,37" fill="none" stroke="#2a3244" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M66,13 L60,23 L65,30 L58,37" fill="none" stroke="#bfe4ff" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round" opacity="0.7"/>
      <path d="M60,44 L68,50 L60,57 L52,50 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M60,47 L64,50 L60,53 L56,50 Z" fill="#fff7dc"/>
    </g>
    <g>
      <path d="M28,26 L38,30 L38,48 L28,52 C22,44 22,34 28,26 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="1.6" stroke-linejoin="round"/>
      <g fill="#9aa8c4" stroke="#eef3fc" stroke-width="1">
        <rect x="31" y="29" width="9" height="4.6" rx="2.3" transform="rotate(-8 35.5 31.3)"/>
        <rect x="32" y="35" width="9" height="4.6" rx="2.3"/>
        <rect x="32" y="41" width="9" height="4.6" rx="2.3"/>
        <rect x="31" y="46.5" width="8" height="4" rx="2" transform="rotate(8 35 48.5)"/>
      </g>
      <path d="M26,44 C20,48 16,54 14,60 L24,64 C27,58 30,54 34,52" fill="#56637f" stroke="#c7d2e8" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="38" cy="36" r="1.5" fill="#ffe9a8"/>
    </g>
    <g transform="translate(68 30)">
      <path d="M0,-10 L8.7,-5 L8.7,5 L0,10 L-8.7,5 L-8.7,-5 Z" fill="url(#wardensresolve-ward)" stroke="#eaffff" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,6 V-5 M-4,-1 L0,-6 L4,-1" stroke="#eaffff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="13" fill="none" stroke="#8fd8ff" stroke-width="1" stroke-dasharray="2 4" opacity="0.7"/>
    </g>
    <path d="M68,14 C74,11 80,13 82,18" stroke="#8fd8ff" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <path d="M60,66 C62.4,69 63.4,71 63.4,72.6 a3.4,3 0 1 1 -6.8,0 C56.6,71 57.6,69 60,66 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1"/>
    <path d="M33,63 C38,60 42,58 46,58" stroke="#bfe4ff" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <g fill="#bfe4ff">
      <circle cx="30" cy="20" r="1.5" opacity="0.7"/>
      <circle cx="94" cy="52" r="1.3" opacity="0.6"/>
      <path d="M92,18 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Assassin's Poise: a dagger held in a steady reverse grip while a four-part
  // chance dial behind it lights a single quarter - the 25% Bleed on each hit.
  assassinspoise: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="assassinspoise-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="50%" stop-color="#f2f7ff"/><stop offset="100%" stop-color="#5a6886"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,90,180,0.26)"/>
    <circle cx="60" cy="38" r="25" fill="none" stroke="rgba(230,210,255,0.22)" stroke-width="1"/>
    <path d="M60,63 A25,25 0 0 1 35,38 A25,25 0 0 1 60,13" fill="none" stroke="rgba(200,180,255,0.22)" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M60,13 A25,25 0 0 1 85,38" fill="none" stroke="rgba(255,92,112,0.25)" stroke-width="8" stroke-linecap="round"/>
    <path d="M60,13 A25,25 0 0 1 85,38" fill="none" stroke="#ff5c70" stroke-width="4.2" stroke-linecap="round"/>
    <g stroke="#ffe0e4" stroke-width="1.4" stroke-linecap="round" opacity="0.85">
      <path d="M60,8 V12"/><path d="M90,38 H86"/><path d="M60,68 V64"/><path d="M30,38 H34"/>
    </g>
    <g fill="#ff8a9a" opacity="0.9">
      <path d="M77,17 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z"/>
      <circle cx="86" cy="30" r="1.2" opacity="0.7"/>
    </g>
    <g>
      <circle cx="60" cy="14" r="3.2" fill="#e8bd52" stroke="#fff3bd" stroke-width="1"/>
      <rect x="56.6" y="16.5" width="6.8" height="13" rx="2.2" fill="#3a2430" stroke="#d6a86a" stroke-width="0.8"/>
      <path d="M57,20 h6.4 M57,24 h6.4 M57,28 h6.4" stroke="#d6a86a" stroke-width="0.8" opacity="0.8"/>
      <path d="M49,30 Q60,34 71,30 L69.5,34.5 Q60,38 50.5,34.5 Z" fill="#e8bd52" stroke="#fff3bd" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="48.6" cy="31" r="1.8" fill="#e8bd52" stroke="#fff3bd" stroke-width="0.7"/>
      <circle cx="71.4" cy="31" r="1.8" fill="#e8bd52" stroke="#fff3bd" stroke-width="0.7"/>
      <path d="M56.5,34 L63.5,34 L62,52 L60,60 L58,52 Z" fill="url(#assassinspoise-steel)" stroke="#eef3fc" stroke-width="1" stroke-linejoin="round"/>
      <path d="M60,35 V58" stroke="#ffffff" stroke-width="0.9" opacity="0.75"/>
      <path d="M57.4,36 L58.6,52" stroke="#4a5878" stroke-width="0.7" opacity="0.6"/>
      <path d="M58.4,40 L59,50" stroke="#c9203a" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
    </g>
    <g>
      <path d="M63,17 C69,19 71,25 69,30 C67,34 63,33.5 61.5,30 L61.5,19 Z" fill="#3a3048" stroke="#c8b8e0" stroke-width="1.1" stroke-linejoin="round"/>
      <g fill="#4a3e5c" stroke="#c8b8e0" stroke-width="0.8">
        <rect x="55.5" y="18.5" width="10.5" height="3.6" rx="1.8" transform="rotate(-4 60.8 20.3)"/>
        <rect x="55.5" y="22.5" width="11" height="3.6" rx="1.8"/>
        <rect x="55.8" y="26.5" width="10.5" height="3.4" rx="1.7" transform="rotate(4 61 28.2)"/>
      </g>
      <path d="M57,29.5 C54.5,28 54,25 55.5,23.5 C57,22.5 58.5,24 58.6,26" fill="#3a3048" stroke="#c8b8e0" stroke-width="0.9"/>
      <path d="M64,18.5 l2.5,1.5" stroke="#c8b8e0" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M60,61 C61.8,63.6 62.6,64.9 62.6,66 a2.6,2.3 0 1 1 -5.2,0 C57.4,64.9 58.2,63.6 60,61 Z"/>
      <circle cx="60" cy="71" r="1.3" opacity="0.8"/>
    </g>
    <path d="M68,54 C74,58 78,62 80,68" stroke="#c8b8e0" stroke-width="1" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.45"/>
    <circle cx="26" cy="22" r="1.3" fill="#d6bcff" opacity="0.6"/>
    <circle cx="96" cy="58" r="1.1" fill="#ff8a9a" opacity="0.5"/>
  </svg>`,
  // Bloodrage: a gashed heart bleeding onto the mat while barbed rage chevrons
  // climb out of it - every point of HP lost is Strength gained.
  bloodrage: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(220,45,60,0.3)"/>
    <circle cx="60" cy="40" r="27" fill="none" stroke="#ff8a9a" stroke-width="1" stroke-dasharray="2 6" opacity="0.35"/>
    <path d="M52,60 C40,50 35,43 35,35 C35,28.5 40,24 46,24 C49.5,24 51.5,26 52,29 C52.5,26 55.5,24 59,24 C65,24 69,28.5 69,35 C69,43 64,50 52,60 Z" fill="#c9203a" stroke="#ffd9d2" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M52,60 C64,50 69,43 69,35 C69,28.5 65,24 59,24 C56,24 53.5,26 52,29 Z" fill="#7d1024" opacity="0.5"/>
    <path d="M41,30 C41,34 43,38.5 46,41.5" stroke="#ff9aa6" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.75"/>
    <path d="M52,27 L47.5,35 L52.5,39.5 L48.5,48" stroke="#3a0810" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M51.3,27.6 L46.9,35 L51.9,39.5 L47.8,47.6" stroke="#ff9aa6" stroke-width="0.8" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="0.8"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M49,63 C50.6,65.6 51.4,67 51.4,68.2 a2.5,2.3 0 1 1 -5,0 C46.4,67 47.2,65.6 49,63 Z"/>
      <path d="M56,69 C57,70.6 57.5,71.4 57.5,72.1 a1.6,1.5 0 1 1 -3.2,0 C54.3,71.4 54.8,70.6 56,69 Z" opacity="0.9"/>
      <circle cx="43" cy="69" r="1.5" stroke="none"/>
    </g>
    <path d="M60,48 C66,43 70,38 73,32" stroke="#ff8a9a" stroke-width="1.2" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.6"/>
    <path d="M66,30 C72,24 78,18 85,12" stroke="#ff6b6b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M66,30 L62,29 M66,30 L64.5,34" stroke="#ff6b6b" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M85,12 L98,6 L89,20 Z" fill="#ffe9a8" stroke="#ff8a9a" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M70,25 L76,20" stroke="#ffb199" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
    <g fill="#ffe9a8">
      <circle cx="92" cy="27" r="1.3" opacity="0.8"/>
      <circle cx="88" cy="35" r="1" opacity="0.6"/>
    </g>
  </svg>`,
  // Sigil of Power: a rune-sealed ring converts a Power card fed in from the
  // left into a bolt of Energy out the right - each Power played pays energy.
  sigilofpower: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="sigilofpower-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff7dc"/><stop offset="55%" stop-color="#ffd166"/><stop offset="100%" stop-color="#c9861a"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(180,140,255,0.28)"/>
    <circle cx="60" cy="40" r="19" fill="none" stroke="#b48ef0" stroke-width="3.2"/>
    <circle cx="60" cy="40" r="14" fill="none" stroke="#d6bcff" stroke-width="1" stroke-dasharray="2 4" opacity="0.65"/>
    <circle cx="60" cy="40" r="24.5" fill="none" stroke="#d6bcff" stroke-width="0.8" stroke-dasharray="1 5" opacity="0.45"/>
    <g stroke="#d6bcff" stroke-width="1.5" stroke-linecap="round" opacity="0.85">
      <path d="M60,21 V16"/><path d="M60,59 V64"/><path d="M41,40 H36"/><path d="M79,40 H84"/>
      <path d="M46.6,26.6 L43,23"/><path d="M73.4,26.6 L77,23"/><path d="M46.6,53.4 L43,57"/><path d="M73.4,53.4 L77,57"/>
    </g>
    <path d="M60,12.5 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" fill="#d6bcff" opacity="0.9"/>
    <path d="M60,29 L63,37 L71,40 L63,43 L60,51 L57,43 L49,40 L57,37 Z" fill="url(#sigilofpower-core)" stroke="#fff7dc" stroke-width="1"/>
    <path d="M60,34.5 L62,40 L60,45.5 L58,40 Z" fill="#fff7dc"/>
    <g transform="translate(28 51) rotate(-22)">
      <rect x="-7" y="-10" width="14" height="20" rx="2.2" fill="#f4e8d0" stroke="#fff8e0" stroke-width="1.2"/>
      <path d="M0,-5 L3.4,0 L0,5 L-3.4,0 Z" fill="#b48ef0"/>
      <path d="M-4,-7 H4" stroke="#b48ef0" stroke-width="0.8" opacity="0.6"/>
      <path d="M-4,7 H1" stroke="#b48ef0" stroke-width="0.8" opacity="0.5"/>
    </g>
    <path d="M15,61 C19,58 23,55 26,53" stroke="#d6bcff" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <circle cx="80" cy="37" r="12" fill="rgba(255,233,168,0.16)"/>
    <path d="M78,36 L89,27 L85.5,26 L100,11 L91,26 L94.5,27 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.8" stroke-linejoin="round"/>
    <circle cx="80" cy="37" r="2.4" fill="#ffe9a8"/>
    <g fill="#ffe9a8">
      <path d="M86,46 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.85"/>
      <circle cx="93" cy="35" r="1.2" opacity="0.7"/>
      <circle cx="78" cy="12" r="1.1" opacity="0.6"/>
    </g>
    <circle cx="26" cy="26" r="1.3" fill="#d6bcff" opacity="0.5"/>
  </svg>`,
  // Spellweave: a small loom with a shuttle throwing gold weft across blue warp;
  // the cloth rises into a woven ward shield - each Power woven leaves Block.
  spellweave: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="spellweave-cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(191,228,255,0.45)"/><stop offset="100%" stop-color="rgba(90,140,210,0.5)"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,200,255,0.24)"/>
    <g stroke="#bfe4ff" stroke-width="0.9" opacity="0.5">
      <path d="M32,16 V64"/><path d="M42,16 V64"/><path d="M52,16 V64"/><path d="M62,16 V64"/><path d="M72,16 V64"/><path d="M82,16 V64"/>
    </g>
    <rect x="18" y="11" width="84" height="4.5" rx="2.2" fill="#8a5a2a" stroke="#c99a3a" stroke-width="0.8"/>
    <rect x="18" y="65" width="84" height="4.5" rx="2.2" fill="#8a5a2a" stroke="#c99a3a" stroke-width="0.8"/>
    <rect x="21" y="12" width="4" height="56" rx="2" fill="#6b4a2a" stroke="#c99a3a" stroke-width="0.7"/>
    <rect x="95" y="12" width="4" height="56" rx="2" fill="#6b4a2a" stroke="#c99a3a" stroke-width="0.7"/>
    <path d="M30,42 H90 V64 H30 Z" fill="url(#spellweave-cloth)"/>
    <g stroke="#ffe9a8" stroke-width="1" fill="none" opacity="0.75">
      <path d="M30,45 Q40,43 50,45 T70,45 T90,45"/>
      <path d="M30,50 Q40,48 50,50 T70,50 T90,50"/>
      <path d="M30,55 Q40,53 50,55 T70,55 T90,55"/>
      <path d="M30,60 Q40,58 50,60 T70,60 T90,60"/>
    </g>
    <path d="M30,42 H90" stroke="#eaffff" stroke-width="0.9" opacity="0.6"/>
    <g transform="translate(60 57) rotate(-6)">
      <path d="M-16,0 C-10,-3.6 10,-3.6 16,0 C10,3.6 -10,3.6 -16,0 Z" fill="#8a5a2a" stroke="#e8c48a" stroke-width="1"/>
      <path d="M-7,0 C-3.5,-1.6 3.5,-1.6 7,0 C3.5,1.6 -3.5,1.6 -7,0 Z" fill="#ffe9a8" opacity="0.8"/>
    </g>
    <path d="M74,55 C80,52 84,48 87,42" stroke="#ffe9a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M46,55 C40,52 36,48 33,42" stroke="#ffe9a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M60,19 L72,24 L72,35 C72,43 66.5,48 60,51 C53.5,48 48,43 48,35 L48,24 Z" fill="rgba(140,200,255,0.16)" stroke="#bfe4ff" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,23 L68,26.5 L68,35 C68,41 64,44.5 60,47 C56,44.5 52,41 52,35 L52,26.5 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="0.9" stroke-dasharray="2 3"/>
    <g stroke="#bfe4ff" stroke-width="0.7" opacity="0.6">
      <path d="M53,28 V41"/><path d="M60,26.5 V43.5"/><path d="M67,28 V41"/>
    </g>
    <g stroke="#ffe9a8" stroke-width="0.7" opacity="0.55">
      <path d="M51,31.5 H69"/><path d="M50,37 H70"/>
    </g>
    <path d="M60,31.5 L63.5,36.5 L60,41.5 L56.5,36.5 Z" fill="#ffe9a8" stroke="#fff7dc" stroke-width="0.7"/>
    <g fill="#ffe9a8">
      <circle cx="88" cy="20" r="1.4" opacity="0.8"/>
      <circle cx="30" cy="26" r="1.1" opacity="0.5"/>
    </g>
    <circle cx="92" cy="58" r="1.2" fill="#bfe4ff" opacity="0.5"/>
  </svg>`,
  // Temporal Echo: an hourglass mid-fall while ghosted Aside cards ring out on
  // both sides - each Aside played repeats as a drawn card.
  temporalecho: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(170,130,255,0.28)"/>
    <g fill="none" stroke-linecap="round">
      <path d="M32,30 A18,18 0 0 0 32,50" stroke="#d6bcff" stroke-width="1.6" opacity="0.5"/>
      <path d="M24,24 A26,26 0 0 0 24,56" stroke="#d6bcff" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.3"/>
      <path d="M88,30 A18,18 0 0 1 88,50" stroke="#8ff0a8" stroke-width="1.6" opacity="0.55"/>
      <path d="M96,24 A26,26 0 0 1 96,56" stroke="#8ff0a8" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.3"/>
    </g>
    <g fill="rgba(143,240,168,0.14)" stroke="#8ff0a8" stroke-width="1">
      <g transform="translate(35 48) rotate(-18)"><rect x="-6.5" y="-9" width="13" height="18" rx="2"/><path d="M0,-4 L2.8,0 L0,4 L-2.8,0 Z" fill="#8ff0a8" stroke="none"/></g>
      <g transform="translate(85 44) rotate(14)"><rect x="-6.5" y="-9" width="13" height="18" rx="2"/><path d="M0,-4 L2.8,0 L0,4 L-2.8,0 Z" fill="#8ff0a8" stroke="none"/></g>
    </g>
    <path d="M46,14 V66 M74,14 V66" stroke="#8a5a2a" stroke-width="1.8" opacity="0.5"/>
    <path d="M48,14 C48,26 57,32 59,39.5 C57,47 48,53 48,66 H72 C72,53 63,47 61,39.5 C63,32 72,26 72,14 Z" fill="rgba(214,188,255,0.1)" stroke="#d6bcff" stroke-width="1.6"/>
    <path d="M50,16 C50,25 56.5,30 58.5,36.5 H61.5 C63.5,30 70,25 70,16 Z" fill="#ffd166" opacity="0.92"/>
    <path d="M52,19.5 H68" stroke="#ffe9a8" stroke-width="1" opacity="0.85"/>
    <path d="M60,38.5 V52" stroke="#ffe9a8" stroke-width="1.4" stroke-dasharray="2 2.5"/>
    <path d="M50,64 C51.5,56 55,52.5 60,50.5 C65,52.5 68.5,56 70,64 Z" fill="#ffd166" opacity="0.92"/>
    <path d="M53,60.5 C55,56.5 57,54.5 60,53" stroke="#fff3c4" stroke-width="0.9" fill="none" opacity="0.8"/>
    <path d="M52,18 C52,26 56,31 58,36" stroke="#f0e8ff" stroke-width="1.1" fill="none" opacity="0.5" stroke-linecap="round"/>
    <rect x="43" y="9" width="34" height="4.5" rx="2.2" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.9"/>
    <rect x="43" y="66" width="34" height="4.5" rx="2.2" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.9"/>
    <g transform="translate(92 19)">
      <circle r="6.5" fill="rgba(30,20,50,0.55)" stroke="#d6bcff" stroke-width="1.3"/>
      <path d="M0,0 V-4 M0,0 L3.2,1.6" stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round"/>
      <circle r="1" fill="#ffe9a8"/>
    </g>
    <g fill="#8ff0a8"><circle cx="28" cy="36" r="1.3" opacity="0.7"/><circle cx="94" cy="52" r="1.1" opacity="0.5"/></g>
    <g fill="#d6bcff">
      <circle cx="32" cy="60" r="1.2" opacity="0.6"/>
      <path d="M88,12 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Perfect Form: an Instant folded into an origami crane rising over gold
  // strength chevrons - flawless execution of an Instant sharpens you.
  perfectform: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(140,240,220,0.24)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#7fe8dc" stroke-width="1" stroke-dasharray="2 6" opacity="0.35"/>
    <g transform="translate(-2 1)">
      <path d="M64,44 L80,30 L74,48 Z" fill="#38a8a0" stroke="#eafffb" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M50,48 L30,54 L54,58 Z" fill="#7fe8dc" stroke="#eafffb" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M50,48 L64,40 L76,46 L56,58 Z" fill="#5fe0d0" stroke="#eafffb" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M64,40 L76,46 L56,58 Z" fill="#3fb8b0" stroke="#eafffb" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M58,42 L44,16 L68,34 Z" fill="#a8fff2" stroke="#eafffb" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M58,42 L68,34 L62,32 Z" fill="#5fe0d0" opacity="0.8"/>
      <path d="M70,47 C75,40 80,33 84,27 L88,30 C83,37 78,44 73,49 Z" fill="#5fe0d0" stroke="#eafffb" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M83,23 L90,24 L86,31 L80,27 Z" fill="#a8fff2" stroke="#eafffb" stroke-width="1" stroke-linejoin="round"/>
      <path d="M89,24 L96,21.5 L90,28 Z" fill="#ffe9a8" stroke="#eafffb" stroke-width="0.5"/>
      <circle cx="86" cy="26" r="1.1" fill="#0e3a3a"/>
      <path d="M64,40 L58,52 M58,42 L52,50 M64,40 L70,44" stroke="#eafffb" stroke-width="0.8" opacity="0.6" fill="none"/>
      <path d="M60,30 L57,34 L60,34 L58,38 L63,33 L60,33 Z" fill="#fff7dc" stroke="#eafffb" stroke-width="0.4"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M46,68 L58,60 L70,68" stroke="#e8bd52" stroke-width="3.6"/>
      <path d="M52,74 L60,68.5 L68,74" stroke="#c99a3a" stroke-width="3"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="26" cy="24" r="1.4" opacity="0.7"/>
      <circle cx="96" cy="56" r="1.2" opacity="0.6"/>
      <path d="M90,12 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Ley Line: a rune-carved standing stone on a hill, glowing earth-currents
  // running beneath it and feeding a small ward - asides tap the land's ward.
  leyline: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(110,240,170,0.24)"/>
    <path d="M16,62 Q60,53 104,62 L104,73 Q60,80 16,73 Z" fill="#1e3a2e" stroke="#4a9a5a" stroke-width="1" opacity="0.9"/>
    <g fill="none" stroke-linecap="round">
      <path d="M22,68 C34,64 42,60 52,58" stroke="#2e7a5a" stroke-width="4.4"/>
      <path d="M22,68 C34,64 42,60 52,58" stroke="#8ff0b8" stroke-width="1.5"/>
      <path d="M98,68 C86,64 78,60 68,58" stroke="#2e7a5a" stroke-width="4.4"/>
      <path d="M98,68 C86,64 78,60 68,58" stroke="#8ff0b8" stroke-width="1.5"/>
      <path d="M60,77 V62" stroke="#2e7a5a" stroke-width="3.6"/>
      <path d="M60,77 V62" stroke="#8ff0b8" stroke-width="1.3"/>
      <path d="M30,69 C34,66 37,64.5 41,63.5" stroke="#8ff0b8" stroke-width="1" opacity="0.6"/>
      <path d="M90,69 C86,66 83,64.5 79,63.5" stroke="#8ff0b8" stroke-width="1" opacity="0.6"/>
    </g>
    <circle cx="60" cy="60" r="2.2" fill="#b6ffd0"/>
    <g fill="#5a6a58" stroke="#a8b89a" stroke-width="0.9">
      <path d="M30,60 L26,51 L33,47 L37,56 Z"/>
      <path d="M88,58 L85,51 L91,48 L94,55 Z" opacity="0.85"/>
    </g>
    <path d="M52,57 L49,33 L54,17 L62,12 L70,20 L68,57 Z" fill="#6b7a6a" stroke="#d8e8cc" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M60,57 L68,57 L70,20 L62,12 Z" fill="#3e4a3c" opacity="0.45"/>
    <path d="M53,50 L51,34" stroke="#a8b89a" stroke-width="1" opacity="0.6"/>
    <path d="M58,24 L54,31 L60,35 L56,43 L61,48" fill="none" stroke="#8ff0b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M58,24 L54,31 L60,35 L56,43 L61,48" fill="none" stroke="#eafff0" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(84 30)">
      <path d="M0,-9 L7,-5.5 L7,2 C7,7 3.5,10 0,11.5 C-3.5,10 -7,7 -7,2 L-7,-5.5 Z" fill="rgba(140,200,255,0.22)" stroke="#bfe4ff" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,-4 L2.4,1 L0,6 L-2.4,1 Z" fill="#bfe4ff" opacity="0.85"/>
    </g>
    <path d="M78,41 C73,46 69,50 65,55" stroke="#8ff0b8" stroke-width="1" fill="none" stroke-dasharray="2 3" opacity="0.65"/>
    <g fill="#b6ffd0">
      <circle cx="40" cy="26" r="1.4" opacity="0.7"/>
      <circle cx="34" cy="36" r="1" opacity="0.5"/>
      <path d="M92,16 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Vampiric Edge: a fanged crimson dagger with bat-wing guard and heart pommel;
  // a thread of the enemy's blood curls from the tip back into the heart gem.
  vampiric: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="vampiric-blade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff8a9a"/><stop offset="45%" stop-color="#c9203a"/><stop offset="100%" stop-color="#4a0610"/></linearGradient>
      <linearGradient id="vampiric-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a2a4a"/><stop offset="100%" stop-color="#2a1024"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,90,0.3)"/>
    <path d="M60,21 C54.5,16 51,13 51,9.8 C51,7 53.4,5.2 55.8,5.2 C58,5.2 59.5,6.4 60,8.2 C60.5,6.4 62,5.2 64.2,5.2 C66.6,5.2 69,7 69,9.8 C69,13 65.5,16 60,21 Z" fill="#ff5c70" stroke="#ffd9d2" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M60,17 C57,13.6 55.4,11.6 55.4,9.4" stroke="#ffd0d8" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.7"/>
    <rect x="56.6" y="20" width="6.8" height="11" rx="2.2" fill="#3a1424" stroke="#d6a8c0" stroke-width="0.8"/>
    <path d="M57.4,23 H63 M57.4,26 H63 M57.4,29 H63" stroke="#d6a8c0" stroke-width="0.7" opacity="0.7"/>
    <g fill="url(#vampiric-wing)" stroke="#d6a8c0" stroke-width="1.1" stroke-linejoin="round">
      <path d="M56,31 L24,23 L31,31 L25,38 L35,38 L33,48 L42,41 L44,49 L50,40 L56,35 Z"/>
      <path d="M64,31 L96,23 L89,31 L95,38 L85,38 L87,48 L78,41 L76,49 L70,40 L64,35 Z"/>
    </g>
    <g stroke="#d6a8c0" stroke-width="0.6" fill="none" opacity="0.5">
      <path d="M54,31 C46,28 36,25 28,24"/>
      <path d="M53,34 C46,33 38,33 32,35"/>
      <path d="M66,31 C74,28 84,25 92,24"/>
      <path d="M67,34 C74,33 82,33 88,35"/>
    </g>
    <path d="M52,33 C47,43 45,52 51,63 L57,69 C61,57 63,45 68,33 Z" fill="url(#vampiric-blade)" stroke="#ffd0d8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M58,37 C56,46 55,55 56,63" stroke="#ffd0d8" stroke-width="1" fill="none" opacity="0.6" stroke-linecap="round"/>
    <path d="M50,44 L45,47.5 L51,48.5 Z" fill="#ffe0e4" opacity="0.9"/>
    <path d="M48,54 L44,57.5 L50,58 Z" fill="#ffe0e4" opacity="0.8"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M55,69 C56.4,71.2 57.2,72.4 57.2,73.4 a2.2,2 0 1 1 -4.4,0 C52.8,72.4 53.6,71.2 55,69 Z"/>
      <circle cx="50" cy="73.5" r="1.5" stroke="none"/>
      <circle cx="58" cy="75.5" r="1" stroke="none"/>
    </g>
    <path d="M56,67 C66,62 71,52 69,42 C68,34 65,28 63,23" stroke="#ff5c70" stroke-width="1.2" fill="none" stroke-dasharray="2.5 3" stroke-linecap="round" opacity="0.75"/>
    <path d="M63,23 L61,26 L65,25 Z" fill="#ff5c70" opacity="0.85"/>
    <g fill="#ff8a9a"><circle cx="30" cy="54" r="1.3" opacity="0.6"/><circle cx="92" cy="52" r="1.1" opacity="0.5"/></g>
  </svg>`,
  // Ward Song: a lyre with a glowing heart in its soundbox; the notes it sings
  // condense into a little ward shield - each heal may chime a ward into being.
  wardsong: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wardsong-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c08c4e"/><stop offset="100%" stop-color="#6b4a2a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,200,255,0.26)"/>
    <path d="M34,60 C34,55 38,53 44,53 H60 C66,53 70,55 70,60 C70,67 66,70 60,70 H44 C38,70 34,67 34,60 Z" fill="url(#wardsong-wood)" stroke="#e8c48a" stroke-width="1.4"/>
    <circle cx="52" cy="60" r="9" fill="rgba(143,240,168,0.18)"/>
    <path d="M52,68.5 C47,64 44.5,61 44.5,58 C44.5,55.8 46.2,54.2 48.3,54.2 C50,54.2 51.2,55.2 52,56.7 C52.8,55.2 54,54.2 55.7,54.2 C57.8,54.2 59.5,55.8 59.5,58 C59.5,61 57,64 52,68.5 Z" fill="#8ff0a8" stroke="#eafff0" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M38,54 C25,40 27,21 40,7" fill="none" stroke="#8a5a2a" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M38,54 C25,40 27,21 40,7" fill="none" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M66,54 C79,40 77,21 64,7" fill="none" stroke="#8a5a2a" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M66,54 C79,40 77,21 64,7" fill="none" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M40,7 Q52,2 64,7" fill="none" stroke="#c99a3a" stroke-width="2.6" stroke-linecap="round"/>
    <g stroke="#bfe4ff" stroke-width="1.1" opacity="0.85">
      <path d="M44,9 V52"/><path d="M52,5.5 V52"/><path d="M60,5.5 V52"/><path d="M68,9 V52"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="44" cy="8" r="1.4"/><circle cx="52" cy="4.6" r="1.4"/><circle cx="60" cy="4.6" r="1.4"/><circle cx="68" cy="8" r="1.4"/>
    </g>
    <g transform="translate(84 26)">
      <ellipse cx="-3" cy="3" rx="3.2" ry="2.4" transform="rotate(-18 -3 3)" fill="#bfe4ff"/>
      <path d="M0,2 V-8 C2.8,-7 4.6,-5.2 5.2,-2.6 C3.8,-4.4 2,-4.8 0,-4.4 Z" fill="#bfe4ff"/>
    </g>
    <g transform="translate(90 13) scale(0.72)">
      <ellipse cx="-3" cy="3" rx="3.2" ry="2.4" transform="rotate(-18 -3 3)" fill="#8ff0a8"/>
      <path d="M0,2 V-8 C2.8,-7 4.6,-5.2 5.2,-2.6 C3.8,-4.4 2,-4.8 0,-4.4 Z" fill="#8ff0a8"/>
    </g>
    <g transform="translate(84 56)">
      <path d="M0,-10 L9,-6.5 L9,2 C9,8 4.5,11.5 0,13 C-4.5,11.5 -9,8 -9,2 L-9,-6.5 Z" fill="rgba(140,200,255,0.2)" stroke="#bfe4ff" stroke-width="1.4" stroke-linejoin="round"/>
      <ellipse cx="-1" cy="5" rx="2.2" ry="1.7" fill="#eaffff"/>
      <path d="M1.2,4.4 V-4 L5.5,-5.2 V-1.2" stroke="#eaffff" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M72,44 C76,48 79,51 81,54" stroke="#bfe4ff" stroke-width="1" fill="none" stroke-dasharray="2 3" opacity="0.6"/>
    <g fill="#bfe4ff">
      <circle cx="28" cy="30" r="1.3" opacity="0.6"/>
      <path d="M96,34 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" opacity="0.7"/>
    </g>
    <circle cx="26" cy="62" r="1.1" fill="#8ff0a8" opacity="0.5"/>
  </svg>`,
};
