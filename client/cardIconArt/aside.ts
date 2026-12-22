import type { CardId } from '../../shared/types';

/** Hand-crafted aside icons. */
export const ASIDE_ICON_ART: Partial<Record<CardId, string>> = {
  ignite: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="ignite-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#c81e3c"/><stop offset="45%" stop-color="#ff7a2a"/><stop offset="100%" stop-color="#ffd166"/></linearGradient>
      <radialGradient id="ignite-glow" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#ffb066" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,130,60,0.3)"/>
    <circle cx="60" cy="44" r="26" fill="url(#ignite-glow)"/>
    <ellipse cx="60" cy="60" rx="25" ry="7" fill="none" stroke="#ff9a4a" stroke-width="1.8" opacity="0.85"/>
    <ellipse cx="60" cy="60" rx="17" ry="4.6" fill="none" stroke="#ffd166" stroke-width="1" stroke-dasharray="2 4" opacity="0.8"/>
    <g fill="#ffd166">
      <polygon points="35,57 38,60 35,63 32,60"/>
      <polygon points="85,57 88,60 85,63 82,60"/>
      <polygon points="60,67 63,64 60,61 57,64"/>
    </g>
    <path d="M47,59 L42,54 M73,59 L78,54" stroke="#7a2a1a" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <path d="M60,56 C50,55 43,49 44,39 C45,32 50,29 52,21 C55,25 57,26 58,22 C59,16 62,12 65,7 C64,16 71,19 73,27 C76,37 72,50 60,56 Z" fill="url(#ignite-flame)" stroke="#ffe3bd" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,52 C54,50 50,45 51,40 C52,35 55,33 56,28 C58,31 62,33 63,38 C64,44 63,48 60,52 Z" fill="#ffe9a8" opacity="0.9"/>
    <path d="M59,49 C56,47 56,43 58,40 C59,43 61,44 60,47 C60,48 60,49 59,49 Z" fill="#fff7dc"/>
    <path d="M47,40 C43,44 44,50 48,53 M72,34 C76,38 76,45 71,50" stroke="#ffb066" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g fill="#ffd166">
      <path d="M40,22 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <path d="M79,14 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.9"/>
      <circle cx="72" cy="24" r="1.4" opacity="0.8"/>
      <circle cx="44" cy="32" r="1.2" opacity="0.7"/>
    </g>
  </svg>`,
  frostvial: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="frostvial-bg" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#2a5a8a"/><stop offset="100%" stop-color="#0c1c34"/></radialGradient>
      <linearGradient id="frostvial-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaf8ff" stop-opacity="0.75"/><stop offset="100%" stop-color="#8cc8f0" stop-opacity="0.35"/></linearGradient>
      <linearGradient id="frostvial-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaf8ff"/><stop offset="100%" stop-color="#6fb6e8"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#frostvial-bg)"/>
    <ellipse cx="56" cy="62" rx="24" ry="6" fill="rgba(160,220,255,0.16)" stroke="#bfe4ff" stroke-width="1.2" opacity="0.7"/>
    <g transform="translate(50 46) rotate(-18)">
      <rect x="-5" y="-27" width="10" height="14" fill="url(#frostvial-glass)" stroke="#eef7ff" stroke-width="1.4"/>
      <path d="M-5,-27 L-2,-23 L0,-26 L3,-22 L5,-27" fill="none" stroke="#eef7ff" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="-7" y="-30" width="14" height="4" rx="2" fill="#a8d8f5" stroke="#eef7ff" stroke-width="1"/>
      <path d="M-5,-14 C-10,-11 -14,-5 -14,2 A14,14 0 0 1 14,2 C14,-5 10,-11 5,-14 Z" fill="url(#frostvial-glass)" stroke="#eef7ff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-12,6 C-8,9 8,9 12,6 C12,12 7,17 0,17 C-7,17 -12,12 -12,6 Z" fill="#59b8e8" stroke="#bfe4ff" stroke-width="1"/>
      <path d="M-9,-4 C-11,0 -11,5 -9,9" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.65"/>
      <path d="M-3,-14 L0,-9 L-3,-5 L1,-1" stroke="#eef7ff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.9"/>
      <circle cx="-4" cy="9" r="1.6" fill="#eaf8ff" opacity="0.8"/>
      <circle cx="3" cy="12" r="1.2" fill="#eaf8ff" opacity="0.6"/>
    </g>
    <g fill="url(#frostvial-ice)" stroke="#eef7ff" stroke-width="1" stroke-linejoin="round">
      <polygon points="34,14 40,18 35,24 30,19"/>
      <polygon points="44,8 49,11 45,16 41,12"/>
      <polygon points="28,24 32,27 29,31 25,27"/>
    </g>
    <g transform="translate(72 14) rotate(28)">
      <rect x="-6" y="-3.5" width="12" height="7" rx="2" fill="#b08a5a" stroke="#f0d9b0" stroke-width="1"/>
      <path d="M-2,-3 V3 M2,-3 V3" stroke="#8a6438" stroke-width="1" opacity="0.8"/>
    </g>
    <path d="M42,20 C36,15 28,17 26,23 M48,16 C42,9 32,9 27,14 M58,22 C64,18 70,19 73,24" stroke="#bfe4ff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(80 44)" stroke="#eaf8ff" stroke-width="1.7" stroke-linecap="round" fill="none">
      <path d="M0,-11 V11 M-9.5,-5.5 L9.5,5.5 M-9.5,5.5 L9.5,-5.5"/>
      <path d="M-2.5,-7.5 L0,-11 L2.5,-7.5 M-2.5,7.5 L0,11 L2.5,7.5 M-6.5,-2.5 L-11,0 L-6.5,2.5"/>
      <path d="M6.5,4 L10,8" stroke="#59b8e8" stroke-width="2.2"/>
    </g>
    <path d="M73,52 L80,48 M76,58 L84,55" stroke="#bfe4ff" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>
    <g fill="#bfe4ff">
      <circle cx="90" cy="32" r="1.6" opacity="0.8"/>
      <circle cx="24" cy="40" r="1.4" opacity="0.6"/>
      <circle cx="30" cy="50" r="1.1" opacity="0.5"/>
    </g>
  </svg>`,
  hexmark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="hexmark-bg" cx="50%" cy="44%" r="60%"><stop offset="0%" stop-color="#4a2a7a"/><stop offset="100%" stop-color="#180c2c"/></radialGradient>
      <radialGradient id="hexmark-iris" cx="50%" cy="42%" r="55%"><stop offset="0%" stop-color="#ffe9ff"/><stop offset="55%" stop-color="#c86bff"/><stop offset="100%" stop-color="#6a2ab0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#hexmark-bg)"/>
    <circle cx="60" cy="40" r="25" fill="none" stroke="#b48ef0" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.8"/>
    <circle cx="60" cy="40" r="20" fill="rgba(180,140,255,0.08)" stroke="#d6bcff" stroke-width="1" opacity="0.75"/>
    <path d="M60,22 L79,53 L41,53 Z" fill="rgba(180,140,255,0.14)" stroke="#d6bcff" stroke-width="2" stroke-linejoin="round"/>
    <g fill="#d6bcff">
      <polygon points="60,19 63,23 60,27 57,23"/>
      <polygon points="81,55 85,52 88,56 84,59"/>
      <polygon points="39,55 35,52 32,56 36,59"/>
    </g>
    <path d="M46,40 Q60,28 74,40 Q60,52 46,40 Z" fill="#241038" stroke="#e0d0ff" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="60" cy="40" r="5.6" fill="url(#hexmark-iris)"/>
    <ellipse cx="60" cy="40" rx="1.6" ry="5" fill="#1a0828"/>
    <circle cx="58" cy="38" r="1.2" fill="#ffffff" opacity="0.9"/>
    <path d="M49,40 Q60,33 71,40" stroke="#b48ef0" stroke-width="1" fill="none" opacity="0.7"/>
    <g stroke="#ffe9ff" stroke-width="1.6" stroke-linecap="round" fill="none">
      <path d="M85,24 L79,30 L84,35 L78,40" opacity="0.95"/>
      <path d="M88,30 L84,33" opacity="0.6"/>
    </g>
    <path d="M34,28 L38,32 M30,42 L34,44" stroke="#b48ef0" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
    <path d="M78,62 q6,-6 3,-12 M87,60 q4,-5 2,-9" stroke="#c86bff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.55"/>
    <path d="M24,58 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" fill="#ffe9ff" opacity="0.9"/>
    <circle cx="30" cy="20" r="1.6" fill="#d6bcff" opacity="0.8"/>
    <circle cx="92" cy="48" r="1.2" fill="#ffe9ff" opacity="0.6"/>
  </svg>`,
  bloodmark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bloodmark-bg" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#6a1626"/><stop offset="100%" stop-color="#20060c"/></radialGradient>
      <linearGradient id="bloodmark-drop" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b7a"/><stop offset="55%" stop-color="#c81e3c"/><stop offset="100%" stop-color="#6e0a1a"/></linearGradient>
      <linearGradient id="bloodmark-needle" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef3fc"/><stop offset="100%" stop-color="#77839e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#bloodmark-bg)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#e5384d" stroke-width="1" stroke-dasharray="3 5" opacity="0.45"/>
    <g fill="#8a1424" opacity="0.9">
      <path d="M28,32 L33,28 L31,35 Z"/>
      <path d="M31,50 L36,47 L33,54 Z"/>
      <path d="M88,54 L83,51 L87,47 Z"/>
    </g>
    <path d="M56,16 C63,28 67,36 67,44 A11,9.5 0 1 1 45,44 C45,36 49,28 56,16 Z" fill="url(#bloodmark-drop)" stroke="#ffd9d2" stroke-width="2" stroke-linejoin="round"/>
    <path d="M50,40 C50,46 52,50 56,52" stroke="#ff9aa6" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M53,33 L57,39 L53,43 L58,49" stroke="#5a0612" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M53,33 L57,39 L53,43 L58,49" stroke="#ff8a96" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
    <g transform="translate(86 16) rotate(40)">
      <circle cx="0" cy="0" r="2.4" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.7"/>
      <rect x="-1.7" y="1.5" width="3.4" height="9" rx="1.4" fill="#4a2f1c"/>
      <rect x="-6.5" y="10" width="13" height="3.2" rx="1.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7"/>
      <polygon points="0,13 2,17 1,30 -1,30 -2,17" fill="url(#bloodmark-needle)" stroke="#eef3fc" stroke-width="0.8" stroke-linejoin="round"/>
      <path d="M0,15 V28" stroke="#ffffff" stroke-width="0.6" opacity="0.8"/>
    </g>
    <circle cx="67" cy="34" r="3" fill="#e5384d" stroke="#ffd9d2" stroke-width="1"/>
    <circle cx="67" cy="34" r="1" fill="#ffb3bd"/>
    <g fill="#c81e3c" stroke="#ffd9d2" stroke-width="0.8">
      <path d="M48,60 C50.5,63 51.5,65.5 51.5,67 a3.4,3 0 1 1 -6.8,0 C44.5,65.5 45.5,63 48,60 Z"/>
      <path d="M62,58 C64,60.5 64.8,62.5 64.8,64 a3,2.6 0 1 1 -6,0 C58.8,62.5 60,60.5 62,58 Z"/>
    </g>
    <circle cx="40" cy="56" r="2" fill="#e5384d" opacity="0.85"/>
    <circle cx="74" cy="52" r="1.5" fill="#ff8a96" opacity="0.7"/>
    <circle cx="84" cy="26" r="1.3" fill="#ffb3bd" opacity="0.6"/>
    <path d="M30,66 q3,-4 6,0 M84,64 q3,-4 6,0" stroke="#ff8a96" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.45"/>
  </svg>`,
  ironmark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="ironmark-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="50%" stop-color="#9aa6bd"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
      <linearGradient id="ironmark-cuff" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7d8ba3"/><stop offset="100%" stop-color="#3a4560"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,180,220,0.28)"/>
    <circle cx="60" cy="40" r="27" fill="none" stroke="#ffd166" stroke-width="1.4" stroke-dasharray="4 6" opacity="0.5"/>
    <g stroke="#ffe9a8" stroke-width="2" stroke-linecap="round" opacity="0.85">
      <path d="M86,18 L94,11"/><path d="M92,32 L102,30"/><path d="M82,8 L85,1"/>
      <path d="M34,18 L26,11"/><path d="M28,32 L18,30"/>
    </g>
    <g>
      <path d="M46,56 H74 L71,68 H49 Z" fill="url(#ironmark-cuff)" stroke="#eef3fc" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M49,60 H71" stroke="#2e3850" stroke-width="1.4"/>
      <circle cx="53" cy="63.5" r="1.4" fill="#c7d2e8"/>
      <circle cx="60" cy="63.5" r="1.4" fill="#c7d2e8"/>
      <circle cx="67" cy="63.5" r="1.4" fill="#c7d2e8"/>
      <rect x="46" y="42" width="28" height="16" rx="5" fill="url(#ironmark-steel)" stroke="#eef3fc" stroke-width="1.6"/>
      <path d="M46,47 C40,46.5 37.5,51 40.5,55 C42.5,58 46.5,57 48,54 Z" fill="#8393b0" stroke="#eef3fc" stroke-width="1.4" stroke-linejoin="round"/>
      <g fill="#9aa6bd" stroke="#eef3fc" stroke-width="1.3">
        <rect x="45" y="33" width="8" height="12" rx="3.5"/>
        <rect x="53.5" y="31.5" width="8" height="13.5" rx="3.5"/>
        <rect x="62" y="31" width="8" height="14" rx="3.5"/>
        <rect x="70.5" y="33" width="8" height="12" rx="3.5"/>
      </g>
      <g fill="#55627d">
        <circle cx="49" cy="37" r="1.2"/><circle cx="57.5" cy="35.5" r="1.2"/><circle cx="66" cy="35" r="1.2"/><circle cx="74.5" cy="37" r="1.2"/>
      </g>
      <path d="M48,45 H72" stroke="#c7d2e8" stroke-width="1.2" opacity="0.6"/>
      <path d="M50,49 L58,52 M62,52 L70,49" stroke="#3a4560" stroke-width="1.1" opacity="0.6"/>
    </g>
    <g fill="#ffd166" stroke="#fff3c4" stroke-width="0.6">
      <path d="M60,18 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z"/>
      <path d="M78,22 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <path d="M42,22 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.85"/>
    </g>
    <circle cx="90" cy="50" r="2" fill="#ffd166" opacity="0.8"/>
    <circle cx="30" cy="52" r="1.6" fill="#ffd166" opacity="0.7"/>
    <circle cx="74" cy="66" r="1.2" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,
  bloodlust: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bloodlust-bg" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#5a1024"/><stop offset="100%" stop-color="#1a0508"/></radialGradient>
      <linearGradient id="bloodlust-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a18"/><stop offset="35%" stop-color="#f0cd78"/><stop offset="100%" stop-color="#b8872e"/></linearGradient>
      <radialGradient id="bloodlust-glow" cx="50%" cy="45%" r="50%"><stop offset="0%" stop-color="#ff8a96" stop-opacity="0.3"/><stop offset="100%" stop-color="#ff8a96" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#bloodlust-bg)"/>
    <circle cx="60" cy="38" r="26" fill="url(#bloodlust-glow)"/>
    <ellipse cx="60" cy="68" rx="20" ry="4.5" fill="rgba(120,10,30,0.45)"/>
    <path d="M43,39 C43,51 50,58 60,58 C70,58 77,51 77,39 Z" fill="url(#bloodlust-gold)" stroke="#fff3cf" stroke-width="1.6"/>
    <path d="M43,39 C43,51 50,58 60,58 C54,55 48,49 47,39 Z" fill="#8a5a18" opacity="0.45"/>
    <ellipse cx="60" cy="39" rx="17" ry="5" fill="#e8bd52" stroke="#fff3cf" stroke-width="1.4"/>
    <ellipse cx="60" cy="39.5" rx="13.5" ry="3.4" fill="#a81f38"/>
    <path d="M50,39 Q60,36.5 70,39" stroke="#ff8a96" stroke-width="1.2" fill="none" opacity="0.8"/>
    <rect x="57" y="58" width="6" height="8" fill="#c99a3a"/>
    <ellipse cx="60" cy="68" rx="13" ry="4" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.2"/>
    <path d="M60,8 C65,16 68,21 68,25 A8,7 0 1 1 52,25 C52,21 55,16 60,8 Z" fill="#c81e3c" stroke="#ffd9d2" stroke-width="1.4"/>
    <path d="M60,29 C56,26 54,24 54,21.5 C54,19.5 56,18.5 57.5,19.5 C58.5,20 59.2,21 60,22 C60.8,21 61.5,20 62.5,19.5 C64,18.5 66,19.5 66,21.5 C66,24 64,26 60,29 Z" fill="#ffd9d2" opacity="0.9"/>
    <path d="M48,14 C44,18 42,22 42,26" stroke="#ff8a96" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M72,20 C76,24 78,28 78,32" stroke="#ff8a96" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M36,48 C38,51 39,53 39,54.6 a3,2.6 0 1 1 -6,0 C33,53 34,51 36,48 Z" opacity="0.9"/>
      <path d="M84,44 C86,47 87,49 87,50.6 a3,2.6 0 1 1 -6,0 C81,49 82,47 84,44 Z" opacity="0.8"/>
    </g>
    <circle cx="30" cy="32" r="1.4" fill="#ffb3bd" opacity="0.6"/>
    <circle cx="90" cy="30" r="1.8" fill="#ffb3bd" opacity="0.5"/>
  </svg>`,
  guardianangel: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="guardianangel-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#3a4a7a"/><stop offset="100%" stop-color="#0c1226"/></radialGradient>
      <linearGradient id="guardianangel-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e0"/><stop offset="100%" stop-color="#d8c8a0"/></linearGradient>
      <linearGradient id="guardianangel-shield" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3cf"/><stop offset="100%" stop-color="#d8a848"/></linearGradient>
      <radialGradient id="guardianangel-glow" cx="50%" cy="45%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#guardianangel-bg)"/>
    <circle cx="60" cy="42" r="27" fill="url(#guardianangel-glow)"/>
    <g stroke="#ffe9a8" stroke-width="1.6" stroke-linecap="round" opacity="0.35">
      <path d="M60,6 V13"/><path d="M26,18 L31,24"/><path d="M94,18 L89,24"/>
      <path d="M16,42 L23,42"/><path d="M104,42 L97,42"/>
      <path d="M24,64 L30,59"/><path d="M96,64 L90,59"/>
    </g>
    <g transform="translate(0 0)">
      <path d="M53,38 C42,27 27,24 14,30 C22,32 27,36 30,41 C23,40 17,43 13,48 C22,47 29,50 33,55 C38,48 46,43 53,41 Z" fill="url(#guardianangel-wing)" stroke="#fff8e0" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M48,36 C38,30 27,29 20,32 M45,42 C36,38 26,38 19,41 M43,47 C37,44 30,44 24,46" stroke="#b8a878" stroke-width="1" fill="none" opacity="0.6"/>
    </g>
    <g transform="translate(120 0) scale(-1 1)">
      <path d="M53,38 C42,27 27,24 14,30 C22,32 27,36 30,41 C23,40 17,43 13,48 C22,47 29,50 33,55 C38,48 46,43 53,41 Z" fill="url(#guardianangel-wing)" stroke="#fff8e0" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M48,36 C38,30 27,29 20,32 M45,42 C36,38 26,38 19,41 M43,47 C37,44 30,44 24,46" stroke="#b8a878" stroke-width="1" fill="none" opacity="0.6"/>
    </g>
    <ellipse cx="60" cy="19" rx="9.5" ry="3.2" fill="none" stroke="#ffe9a8" stroke-width="2.4"/>
    <ellipse cx="60" cy="19" rx="9.5" ry="3.2" fill="none" stroke="#fff8e0" stroke-width="1" opacity="0.8"/>
    <path d="M60,30 L73,35 L73,45 C73,53 67,58 60,61 C53,58 47,53 47,45 L47,35 Z" fill="url(#guardianangel-shield)" stroke="#fff8e0" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,30 L73,35 L73,45 C73,53 67,58 60,61 Z" fill="#c99a3a" opacity="0.35"/>
    <path d="M60,34 L69,37.5 L69,45 C69,50 65,54 60,56.5 Z" fill="none" stroke="#fff8e0" stroke-width="1" opacity="0.6"/>
    <path d="M60,38 V52 M53,45 H67" stroke="#c94044" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M60,38 V52 M53,45 H67" stroke="#ff9aa6" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    <g fill="#ffe9a8">
      <path d="M32,20 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <path d="M90,56 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.9"/>
      <path d="M84,16 l1,2.6 2.6,1 -2.6,1 -1,2.6 -1,-2.6 -2.6,-1 2.6,-1 Z" opacity="0.8"/>
    </g>
    <circle cx="26" cy="66" r="1.4" fill="#fff8e0" opacity="0.6"/>
    <circle cx="94" cy="32" r="1.2" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,
  vengeance: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="vengeance-bg" cx="50%" cy="42%" r="60%"><stop offset="0%" stop-color="#5a1830"/><stop offset="100%" stop-color="#180610"/></radialGradient>
      <linearGradient id="vengeance-heart" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b7a"/><stop offset="55%" stop-color="#c81e3c"/><stop offset="100%" stop-color="#6e0a1a"/></linearGradient>
      <linearGradient id="vengeance-blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#vengeance-bg)"/>
    <circle cx="60" cy="42" r="27" fill="none" stroke="#ff8a96" stroke-width="1" stroke-dasharray="2 5" opacity="0.3"/>
    <path d="M50,60 C39,52 31,45 31,37 C31,30.5 36,26.5 42,26.5 C45.8,26.5 48.5,28.5 50,31.5 C51.5,28.5 54.2,26.5 58,26.5 C64,26.5 69,30.5 69,37 C69,45 61,52 50,60 Z" fill="url(#vengeance-heart)" stroke="#ffd9d2" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M50,32 L46,38 L52,42 L47,48 L52,53 L49,58" stroke="#3a0a14" stroke-width="2.4" fill="none" stroke-linejoin="round"/>
    <path d="M50,32 L46,38 L52,42 L47,48 L52,53 L49,58" stroke="#ff8a96" stroke-width="0.8" fill="none" stroke-linejoin="round" opacity="0.8"/>
    <path d="M34,54 C29,46 33,35 42,29" stroke="#2a1a20" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <g fill="#5a2a3a" stroke="#ffb3bd" stroke-width="0.6">
      <path d="M33,50 L28,46 L34,44 Z"/>
      <path d="M31,40 L26,39 L31,35 Z"/>
      <path d="M38,31 L36,26 L42,28 Z"/>
    </g>
    <g transform="translate(58 34) rotate(52)">
      <polygon points="0,-38 4,-30 3.6,-6 -3.6,-6 -4,-30" fill="url(#vengeance-blade)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="0,-38 4,-30 3.6,-6 0,-6" fill="#8d9bb4" opacity="0.6"/>
      <path d="M0,-34 V-7" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>
      <rect x="-9" y="-6" width="18" height="4" rx="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <rect x="-2.6" y="-2" width="5.2" height="10" rx="1.5" fill="#4a2f1c"/>
      <path d="M-1.5,0 h3 M-1.5,3 h3 M-1.5,6 h3" stroke="#c99a3a" stroke-width="0.7"/>
      <circle cx="0" cy="9" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <path d="M70,24 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8" opacity="0.95"/>
    <path d="M78,32 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffe9a8" opacity="0.7"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8">
      <path d="M78,50 C80,53 81,55 81,56.6 a3,2.6 0 1 1 -6,0 C75,55 76,53 78,50 Z"/>
      <path d="M72,58 C73.6,60.4 74.4,61.8 74.4,63 a2.4,2.1 0 1 1 -4.8,0 C69.6,61.8 70.4,60.4 72,58 Z" opacity="0.8"/>
    </g>
    <circle cx="86" cy="42" r="1.8" fill="#ff8a96" opacity="0.7"/>
    <circle cx="30" cy="22" r="1.4" fill="#ffb3bd" opacity="0.6"/>
    <path d="M84,64 q3,-4 6,0 M26,62 q3,-4 6,0" stroke="#ff8a96" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.4"/>
  </svg>`,
  study: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="study-bg" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#2a3a5a"/><stop offset="100%" stop-color="#0c1222"/></radialGradient>
      <linearGradient id="study-page" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="100%" stop-color="#d8c8a8"/></linearGradient>
      <radialGradient id="study-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d6bcff" stop-opacity="0.55"/><stop offset="100%" stop-color="#d6bcff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#study-bg)"/>
    <circle cx="60" cy="30" r="24" fill="url(#study-glow)"/>
    <ellipse cx="60" cy="64" rx="30" ry="5" fill="rgba(0,0,0,0.35)"/>
    <path d="M22,50 C34,40 48,40 60,44 C72,40 86,40 98,50 L98,66 C86,58 72,58 60,63 C48,58 34,58 22,66 Z" fill="#4a3a6a" stroke="#b8a8e8" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M26,48 C36,40 48,39 59,43 L59,59 C48,55 37,56 26,63 Z" fill="url(#study-page)" stroke="#fff8e8" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M94,48 C84,40 72,39 61,43 L61,59 C72,55 83,56 94,63 Z" fill="url(#study-page)" stroke="#fff8e8" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,44 V61" stroke="#b8a8e8" stroke-width="1.2" opacity="0.8"/>
    <g stroke="#a8906a" stroke-width="1" fill="none" opacity="0.6" stroke-linecap="round">
      <path d="M33,48 C41,44 49,44 55,46.5"/>
      <path d="M33,53 C41,49 49,49 55,51.5"/>
      <path d="M87,48 C79,44 71,44 65,46.5"/>
      <path d="M87,53 C79,49 71,49 65,51.5"/>
    </g>
    <g transform="rotate(-8 60 24)">
      <rect x="51" y="11" width="18" height="25" rx="2.5" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.4"/>
      <rect x="51" y="11" width="18" height="7" rx="2.5" fill="#d6bcff" opacity="0.7"/>
      <path d="M60,20 L56,26 H59 L57,32 L64,25 H61 L63,20 Z" fill="#7a3df0" stroke="#e0d0ff" stroke-width="0.6" stroke-linejoin="round"/>
    </g>
    <g transform="translate(84 34) rotate(28)">
      <path d="M0,0 C7,3 10,12 4,22 C-2,14 -4,6 0,0 Z" fill="#cfe8ff" stroke="#eef7ff" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M1,3 L3,20" stroke="#8fa0c0" stroke-width="1"/>
      <path d="M2,7 L-1,9 M3,11 L0,13 M4,15 L1,17" stroke="#8fa0c0" stroke-width="0.7" opacity="0.8"/>
      <path d="M4,22 L1,27" stroke="#eef7ff" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <path d="M40,22 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" fill="#d6bcff" opacity="0.9"/>
    <path d="M78,16 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffe9a8" opacity="0.85"/>
    <circle cx="30" cy="30" r="1.4" fill="#b8a8e8" opacity="0.7"/>
    <circle cx="94" cy="24" r="1.6" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="36" cy="70" r="1.2" fill="#b8a8e8" opacity="0.5"/>
  </svg>`,
  battlerhythm: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="battlerhythm-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#1f4a5a"/><stop offset="100%" stop-color="#08161e"/></radialGradient>
      <linearGradient id="battlerhythm-blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="battlerhythm-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8703e"/><stop offset="100%" stop-color="#5a3418"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#battlerhythm-bg)"/>
    <g stroke="#8ff0e4" fill="none" stroke-linecap="round">
      <path d="M60,34 A20,20 0 0 0 40,54" stroke-width="2.6" opacity="0.95"/>
      <path d="M62,28 A30,30 0 0 0 32,58" stroke-width="2.2" opacity="0.65" stroke-dasharray="4 5"/>
      <path d="M64,22 A40,40 0 0 0 24,62" stroke-width="1.8" opacity="0.4" stroke-dasharray="2 6"/>
    </g>
    <g fill="#8ff0e4">
      <circle cx="40" cy="54" r="1.8" opacity="0.9"/>
      <circle cx="32" cy="58" r="1.5" opacity="0.6"/>
      <circle cx="24" cy="62" r="1.2" opacity="0.4"/>
    </g>
    <g transform="translate(74 40)">
      <circle r="17" fill="url(#battlerhythm-wood)" stroke="#c9d3e6" stroke-width="3"/>
      <g stroke="#4a2a12" stroke-width="1.1" opacity="0.6">
        <path d="M-8,-14.8 V14.8"/><path d="M-2,-16.9 V16.9"/><path d="M4,-16.5 V16.5"/><path d="M10,-13.7 V13.7"/>
      </g>
      <circle r="11" fill="none" stroke="#c99a3a" stroke-width="1.2" opacity="0.9"/>
      <g fill="#c9d3e6" stroke="#eef3fc" stroke-width="0.5">
        <circle cx="0" cy="-13.5" r="1.1"/><circle cx="13" cy="4" r="1.1"/><circle cx="-13" cy="4" r="1.1"/><circle cx="7" cy="11.5" r="1.1"/><circle cx="-7" cy="11.5" r="1.1"/>
      </g>
      <circle r="6" fill="#c9d3e6" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M-3,1.5 L0,-2.5 L3,1.5" stroke="#55627d" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-8,6 C-11,1 -10,-7 -5,-11" stroke="#e8c89a" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    </g>
    <path d="M59,35 l1.6,3.6 3.6,1.6 -3.6,1.6 -1.6,3.6 -1.6,-3.6 -3.6,-1.6 3.6,-1.6 Z" fill="#ffffff" opacity="0.95"/>
    <g transform="translate(30 66) rotate(43)">
      <polygon points="0,-42 4.2,-32 3.8,0 -3.8,0 -4.2,-32" fill="url(#battlerhythm-blade)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="0,-42 4.2,-32 3.8,0 0,0" fill="#8d9bb4" opacity="0.55"/>
      <path d="M0,-38 V-1" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>
      <rect x="-10" y="0" width="20" height="4" rx="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="-2.8" y="4" width="5.6" height="9" rx="1.5" fill="#4a2f1c"/>
      <path d="M-1.5,6 h3 M-1.5,9 h3" stroke="#c99a3a" stroke-width="0.7"/>
      <circle cx="0" cy="14" r="2.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M58,30 l1.8,4.4 4.4,1.8 -4.4,1.8 -1.8,4.4 -1.8,-4.4 -4.4,-1.8 4.4,-1.8 Z"/>
      <path d="M90,20 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.85"/>
      <circle cx="48" cy="22" r="1.4" opacity="0.7"/>
      <circle cx="96" cy="58" r="1.2" opacity="0.6"/>
    </g>
    <path d="M20,34 q5,-5 10,0 M14,26 q5,-5 10,0" stroke="#8ff0e4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.45"/>
  </svg>`,
  arcanecho: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="arcanecho-bg" cx="42%" cy="45%" r="65%"><stop offset="0%" stop-color="#3a2a7a"/><stop offset="100%" stop-color="#100a26"/></radialGradient>
      <linearGradient id="arcanecho-rune" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e8ff"/><stop offset="100%" stop-color="#9a62f0"/></linearGradient>
      <radialGradient id="arcanecho-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#c8a0ff" stop-opacity="0.55"/><stop offset="100%" stop-color="#c8a0ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="arcanecho-gem" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e0a83a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#arcanecho-bg)"/>
    <circle cx="46" cy="40" r="24" fill="url(#arcanecho-glow)"/>
    <g fill="none" stroke="#b48ef0" stroke-linecap="round">
      <path d="M55.8,27.4 A16,16 0 0 1 55.8,52.6" stroke-width="2.4" opacity="0.9"/>
      <path d="M59.5,22.7 A22,22 0 0 1 59.5,57.3" stroke-width="1.8" opacity="0.55"/>
      <path d="M63.2,17.9 A28,28 0 0 1 63.2,62.1" stroke-width="1.4" opacity="0.3" stroke-dasharray="3 5"/>
    </g>
    <circle cx="46" cy="40" r="15" fill="rgba(160,110,255,0.1)" stroke="url(#arcanecho-rune)" stroke-width="1.8"/>
    <circle cx="46" cy="40" r="15" fill="none" stroke="#d6bcff" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.7"/>
    <g stroke="#d6bcff" stroke-width="1.6" stroke-linecap="round" opacity="0.9">
      <path d="M46,21 V25"/><path d="M46,55 V59"/><path d="M27,40 H31"/><path d="M61,40 H65"/>
      <path d="M32.6,26.6 L35.4,29.4"/><path d="M56.6,50.6 L59.4,53.4"/><path d="M59.4,26.6 L56.6,29.4"/><path d="M35.4,50.6 L32.6,53.4"/>
    </g>
    <path d="M46,30 L50,36.5 L56.5,40 L50,43.5 L46,50 L42,43.5 L35.5,40 L42,36.5 Z" fill="url(#arcanecho-rune)" stroke="#f0e8ff" stroke-width="0.8" stroke-linejoin="round"/>
    <circle cx="46" cy="40" r="2.6" fill="#2a1555" stroke="#f0e8ff" stroke-width="0.8"/>
    <path d="M60,56 C72,60 84,50 86,36" stroke="#ffe9a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-dasharray="3 4" opacity="0.85"/>
    <path d="M70,55 L75,58 L70,61" stroke="#ffe9a8" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(88 26)">
      <polygon points="0,-9 8,0 0,9 -8,0" fill="url(#arcanecho-gem)" stroke="#fff3c4" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M1,-5 L-3,1 H0 L-1,5 L4,-1 H1 Z" fill="#7a4a10"/>
    </g>
    <g transform="translate(27 64) rotate(-14)">
      <rect x="-9" y="-12" width="18" height="24" rx="2.5" fill="#4d3a8a" stroke="#d6bcff" stroke-width="1.4"/>
      <path d="M0,-6 L2,-1.5 L6.5,0 L2,1.5 L0,6 L-2,1.5 L-6.5,0 L-2,-1.5 Z" fill="#ffe9a8"/>
      <path d="M-5,-9 H5" stroke="#b48ef0" stroke-width="1.2" opacity="0.8"/>
    </g>
    <g fill="#d6bcff">
      <path d="M70,12 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="24" cy="28" r="1.5" opacity="0.7"/>
      <circle cx="98" cy="54" r="1.3" opacity="0.6"/>
      <circle cx="78" cy="64" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  wardensoath: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="wardensoath-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#2a5a3a"/><stop offset="100%" stop-color="#08180e"/></radialGradient>
      <linearGradient id="wardensoath-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="55%" stop-color="#9aa6bd"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
      <linearGradient id="wardensoath-ribbon" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2f7a4a"/><stop offset="50%" stop-color="#8fe3a0"/><stop offset="100%" stop-color="#2f7a4a"/></linearGradient>
      <linearGradient id="wardensoath-gem" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eafff0"/><stop offset="100%" stop-color="#3f9e63"/></linearGradient>
      <radialGradient id="wardensoath-glow" cx="50%" cy="45%" r="50%"><stop offset="0%" stop-color="#8fe3a0" stop-opacity="0.4"/><stop offset="100%" stop-color="#8fe3a0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#wardensoath-bg)"/>
    <circle cx="60" cy="40" r="27" fill="url(#wardensoath-glow)"/>
    <path d="M40,16 A30,30 0 0 1 80,16" stroke="#7fe0a0" stroke-width="1.2" fill="none" stroke-dasharray="2 4" opacity="0.55"/>
    <g fill="#b6f7c6" stroke="#eafff0" stroke-width="0.6">
      <circle cx="46" cy="11.8" r="2.2"/>
      <circle cx="60" cy="8.4" r="2.6"/>
      <circle cx="74" cy="11.8" r="2.2"/>
    </g>
    <g>
      <path d="M60,14 L78,20 L78,38 C78,52 70,60 60,64 C50,60 42,52 42,38 L42,20 Z" fill="url(#wardensoath-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M60,14 L78,20 L78,38 C78,52 70,60 60,64 Z" fill="#74809a" opacity="0.85"/>
      <path d="M60,20 L72,24 L72,38 C72,48 66,54 60,57 C54,54 48,48 48,38 L48,24 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"/>
      <path d="M60,28 L68,38 L60,50 L52,38 Z" fill="url(#wardensoath-gem)" stroke="#eafff0" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M55,38 H65 M60,33 V43" stroke="#eafff0" stroke-width="2" stroke-linecap="round"/>
      <path d="M49,26 L55,23" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g fill="none" stroke="#6fce7e" stroke-width="2" stroke-linecap="round">
      <path d="M52,66 C40,60 33,50 32,38"/>
      <path d="M68,66 C80,60 87,50 88,38"/>
    </g>
    <g fill="#8fe3a0" stroke="#d2ffd9" stroke-width="0.6">
      <path d="M37,54 C32,52 29,47 30,43 C34,46 36,50 37,54 Z"/>
      <path d="M33,44 C28,41 27,35 29,31 C32,35 33,39 33,44 Z"/>
      <path d="M31,34 C27,30 27,24 30,20 C32,25 32,29 31,34 Z"/>
      <path d="M83,54 C88,52 91,47 90,43 C86,46 84,50 83,54 Z"/>
      <path d="M87,44 C92,41 93,35 91,31 C88,35 87,39 87,44 Z"/>
      <path d="M89,34 C93,30 93,24 90,20 C88,25 88,29 89,34 Z"/>
    </g>
    <g>
      <path d="M74,20 C82,22 86,26 88,31" stroke="#c99a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <circle cx="88" cy="31" r="1.7" fill="#f0cd78"/>
      <g transform="translate(87 42) rotate(18)">
        <rect x="-6.5" y="-10" width="13" height="20" rx="2" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.2"/>
        <path d="M-3.5,-5 H3.5 M-3.5,-1.5 H3.5 M-3.5,2 H1.5" stroke="#a6833a" stroke-width="1" stroke-linecap="round"/>
      </g>
      <circle cx="90.5" cy="49" r="3.8" fill="#3f9e63" stroke="#d2ffd9" stroke-width="1"/>
      <path d="M89,49 l1,1.4 2,-2.4" stroke="#eafff0" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g fill="#d2ffd9">
      <path d="M28,20 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="94" cy="48" r="1.5" opacity="0.7"/>
      <circle cx="30" cy="62" r="1.2" opacity="0.55"/>
    </g>
  </svg>`,
  markedfordeath: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="markedfordeath-bg" cx="55%" cy="40%" r="62%"><stop offset="0%" stop-color="#5a1622"/><stop offset="100%" stop-color="#16040a"/></radialGradient>
      <linearGradient id="markedfordeath-rod" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#55627d"/><stop offset="55%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <linearGradient id="markedfordeath-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4a3a40"/><stop offset="100%" stop-color="#1c1216"/></linearGradient>
      <radialGradient id="markedfordeath-heat" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff8a3d" stop-opacity="0.75"/><stop offset="60%" stop-color="#e5384d" stop-opacity="0.3"/><stop offset="100%" stop-color="#e5384d" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#markedfordeath-bg)"/>
    <circle cx="72" cy="26" r="24" fill="url(#markedfordeath-heat)"/>
    <g>
      <path d="M26,70 L68,30" stroke="url(#markedfordeath-rod)" stroke-width="5" stroke-linecap="round"/>
      <path d="M28,68 L66,32" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
      <g transform="translate(38 58) rotate(-43)">
        <rect x="-3.6" y="-13" width="7.2" height="26" rx="2.6" fill="#4a2f1c" stroke="#a8703e" stroke-width="1"/>
        <path d="M-3,-8 H3 M-3,-3 H3 M-3,2 H3 M-3,7 H3" stroke="#7a4a24" stroke-width="1.2"/>
        <circle cx="0" cy="14" r="3" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.8"/>
      </g>
      <path d="M70,28 L78,20" stroke="#8d9bb4" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M70,28 L78,20" stroke="#e8eef8" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g transform="translate(72 26)">
      <polygon points="0,-14 11,-7 11,7 0,14 -11,7 -11,-7" fill="url(#markedfordeath-iron)" stroke="#c7d2e8" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="0,-9 7,-4.5 7,4.5 0,9 -7,4.5 -7,-4.5" fill="none" stroke="#ff8a3d" stroke-width="0.8" opacity="0.6"/>
      <path d="M-6,-6 L6,6 M6,-6 L-6,6" stroke="#e5384d" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M-6,-6 L6,6 M6,-6 L-6,6" stroke="#ffd166" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="2" fill="#fff3c4"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M74,42 C76.5,45.5 77.5,48 77.5,49.6 a3.4,3 0 1 1 -6.8,0 C70.5,48 71.5,45.5 74,42 Z"/>
      <path d="M65,46 C67,48.6 67.8,50.4 67.8,51.6 a2.7,2.4 0 1 1 -5.4,0 C62.4,50.4 63.2,48.6 65,46 Z" opacity="0.85"/>
      <circle cx="82" cy="48" r="1.6" opacity="0.8"/>
    </g>
    <g stroke="#b48ef0" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.45">
      <path d="M84,14 q5,-5 2,-11"/>
      <path d="M91,20 q5,-5 3,-11"/>
      <path d="M62,10 q-3,-5 0,-9"/>
    </g>
    <g fill="#ff8a3d">
      <circle cx="88" cy="10" r="1.3" opacity="0.8"/>
      <circle cx="54" cy="8" r="1" opacity="0.6"/>
      <circle cx="90" cy="34" r="1.1" opacity="0.6"/>
    </g>
  </svg>`,
  ragebound: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="ragebound-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#6a1a1a"/><stop offset="100%" stop-color="#1a0404"/></radialGradient>
      <linearGradient id="ragebound-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#c81e3c"/><stop offset="55%" stop-color="#ff7a2a"/><stop offset="100%" stop-color="#ffd166"/></linearGradient>
      <linearGradient id="ragebound-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0b8a0"/><stop offset="60%" stop-color="#d98872"/><stop offset="100%" stop-color="#a85a48"/></linearGradient>
      <linearGradient id="ragebound-chain" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eef3fc"/><stop offset="50%" stop-color="#9aa6bd"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#ragebound-bg)"/>
    <path d="M36,62 C24,48 28,32 40,26 C38,36 42,40 46,42 C42,26 52,14 62,6 C60,20 76,28 78,44 C80,56 70,64 58,64 Z" fill="url(#ragebound-flame)" stroke="#ffd9a8" stroke-width="1.4" stroke-linejoin="round" opacity="0.9"/>
    <path d="M46,60 C38,50 40,38 48,32 C47,40 50,43 53,45 C51,33 56,24 62,18 C61,28 70,34 70,46 C70,55 64,61 57,61 Z" fill="#ffe9a8" opacity="0.55"/>
    <path d="M76,44 C82,36 90,38 88,46 C92,44 94,50 90,55 C86,60 80,56 78,50 Z" fill="#ff7a2a" stroke="#ffd9a8" stroke-width="1" stroke-linejoin="round" opacity="0.9"/>
    <g>
      <rect x="52" y="52" width="22" height="16" rx="6" fill="url(#ragebound-skin)" stroke="#5a2418" stroke-width="1.4"/>
      <path d="M45,45 V34 C45,30 47,27.5 51,27.5 C53,27.5 54.5,28.5 55.5,30 C56.5,28 58.5,26.5 61,26.5 C63.5,26.5 65,28 66,30 C67,28.5 68.5,27.5 70.5,27.5 C74.5,27.5 76.5,30 76.5,34 C79,34 81,36 81,39 V45 C81,52 75,57 67,57 H58 C50,57 45,52 45,45 Z" fill="url(#ragebound-skin)" stroke="#5a2418" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M52.5,30 V44 M60,28.5 V44 M67.5,30 V44" stroke="#8a4434" stroke-width="1.2" opacity="0.55"/>
      <path d="M48,32 C46,34 45.5,37 46,40" stroke="#f0b8a0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>
      <path d="M70,30 C74,31 76,34 76,38" stroke="#a85a48" stroke-width="1.8" fill="none" opacity="0.5"/>
      <path d="M46,43 C42.5,46.5 43.5,52 47.5,55 C50.5,57 54,56 55.5,53.5 C52,54 48.5,51.5 48,47.5 C47.7,45.5 47,44 46,43 Z" fill="url(#ragebound-skin)" stroke="#5a2418" stroke-width="1.3" stroke-linejoin="round"/>
    </g>
    <g fill="none" stroke="url(#ragebound-chain)" stroke-width="1.6">
      <g transform="translate(50 59) rotate(10)">
        <ellipse rx="3.4" ry="2"/>
        <ellipse rx="3.4" ry="2" transform="translate(5.6 0.8) rotate(90)"/>
        <ellipse rx="3.4" ry="2" transform="translate(11.2 1.8)"/>
        <ellipse rx="3.4" ry="2" transform="translate(16.8 3) rotate(90)"/>
        <ellipse rx="3.4" ry="2" transform="translate(22.4 4.4)"/>
        <ellipse rx="3.4" ry="2" transform="translate(28 5.8) rotate(90)"/>
      </g>
      <g transform="translate(49 40) rotate(-14)">
        <ellipse rx="3.4" ry="2"/>
        <ellipse rx="3.4" ry="2" transform="translate(5.6 0) rotate(90)"/>
        <ellipse rx="3.4" ry="2" transform="translate(11.2 0)"/>
        <ellipse rx="3.4" ry="2" transform="translate(16.8 0) rotate(90)"/>
        <ellipse rx="3.4" ry="2" transform="translate(22.4 0)"/>
        <ellipse rx="3.4" ry="2" transform="translate(28 0) rotate(90)"/>
      </g>
    </g>
    <g stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M28,22 L34,15 L40,22"/>
      <path d="M28,31 L34,24 L40,31"/>
    </g>
    <path d="M34,58 C36.5,61.5 37.5,64 37.5,65.6 a3.4,3 0 1 1 -6.8,0 C30.5,64 31.5,61.5 34,58 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9"/>
    <g fill="#ffb066">
      <circle cx="88" cy="52" r="1.4" opacity="0.8"/>
      <circle cx="26" cy="44" r="1.2" opacity="0.6"/>
      <circle cx="86" cy="12" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  arcanemark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="arcanemark-bg" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#3a2870"/><stop offset="100%" stop-color="#0c0820"/></radialGradient>
      <linearGradient id="arcanemark-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e8ff"/><stop offset="100%" stop-color="#8a5fe0"/></linearGradient>
      <linearGradient id="arcanemark-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8a6fe0"/><stop offset="100%" stop-color="#3a2868"/></linearGradient>
      <radialGradient id="arcanemark-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#c8a0ff" stop-opacity="0.5"/><stop offset="100%" stop-color="#c8a0ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#arcanemark-bg)"/>
    <circle cx="60" cy="40" r="26" fill="url(#arcanemark-glow)"/>
    <circle cx="60" cy="40" r="21" fill="none" stroke="url(#arcanemark-ring)" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.8"/>
    <circle cx="60" cy="40" r="16" fill="rgba(160,110,255,0.08)" stroke="#d6bcff" stroke-width="1.2" opacity="0.85"/>
    <path d="M60,22 L72,40 L60,58 L48,40 Z" fill="none" stroke="#b48ef0" stroke-width="1.6" stroke-linejoin="round" opacity="0.8"/>
    <path d="M60,28 L66.5,40 L60,52 L53.5,40 Z" fill="rgba(200,160,255,0.18)" stroke="#e0d0ff" stroke-width="1" stroke-linejoin="round"/>
    <g stroke="#d6bcff" stroke-width="1.6" stroke-linecap="round" opacity="0.9">
      <path d="M60,6 V11"/><path d="M60,69 V74"/><path d="M26,40 H19"/><path d="M101,40 H94"/>
      <path d="M36,16 L40,20"/><path d="M84,64 L80,60"/><path d="M84,16 L80,20"/><path d="M36,64 L40,60"/>
    </g>
    <g transform="translate(52 42) rotate(-18)" opacity="0.35">
      <rect x="-9" y="-12" width="18" height="24" rx="2.5" fill="none" stroke="#d6bcff" stroke-width="1.6"/>
    </g>
    <g transform="translate(60 43) rotate(-8)">
      <rect x="-10" y="-13.5" width="20" height="27" rx="2.8" fill="url(#arcanemark-card)" stroke="#e0d0ff" stroke-width="1.6"/>
      <rect x="-6.5" y="-9" width="13" height="18" rx="1.5" fill="none" stroke="#f0e8ff" stroke-width="0.8" opacity="0.5"/>
      <path d="M0,-4 L1.8,0.8 L6.5,2.5 L1.8,4.2 L0,9 L-1.8,4.2 L-6.5,2.5 L-1.8,0.8 Z" fill="#fff3c4" stroke="#ffe9a8" stroke-width="0.5"/>
      <path d="M-6.5,10 H6.5" stroke="#d6bcff" stroke-width="1" opacity="0.7"/>
    </g>
    <path d="M30,52 A32,32 0 0 1 44,14" stroke="#d6bcff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="3 5" opacity="0.6"/>
    <path d="M74,20 L78,13 L82,20" stroke="#ffe9a8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M80,28 L83,23 L86,28" stroke="#ffe9a8" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
    <g fill="#d6bcff">
      <path d="M90,58 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="30" cy="26" r="1.4" opacity="0.7"/>
      <circle cx="88" cy="10" r="1.2" opacity="0.6"/>
      <circle cx="24" cy="56" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  eternalflame: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="eternalflame-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#5a2a10"/><stop offset="100%" stop-color="#180702"/></radialGradient>
      <linearGradient id="eternalflame-fire" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#c81e3c"/><stop offset="45%" stop-color="#ff7a2a"/><stop offset="100%" stop-color="#ffe08a"/></linearGradient>
      <linearGradient id="eternalflame-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a7a72"/><stop offset="100%" stop-color="#3a2e2a"/></linearGradient>
      <radialGradient id="eternalflame-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb066" stop-opacity="0.6"/><stop offset="100%" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#eternalflame-bg)"/>
    <circle cx="60" cy="34" r="24" fill="url(#eternalflame-glow)"/>
    <g fill="none" stroke="#ffd166" stroke-width="1.3" opacity="0.85">
      <ellipse cx="60" cy="32" rx="26" ry="9" transform="rotate(-14 60 32)" stroke-dasharray="5 5"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="83" cy="25" r="2.2"/>
      <circle cx="37" cy="39" r="1.8"/>
      <circle cx="71" cy="41" r="1.2" opacity="0.7"/>
    </g>
    <path d="M60,8 C66,18 74,26 72,38 C70,48 66,52 60,54 C54,52 50,48 48,38 C46,26 54,18 60,8 Z" fill="url(#eternalflame-fire)" stroke="#ffe3bd" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M48,38 C42,42 41,49 46,53 C43,48 44,43 48,38 Z" fill="#ff9a4a" stroke="#ffe3bd" stroke-width="0.8"/>
    <path d="M72,38 C78,42 79,49 74,53 C77,48 76,43 72,38 Z" fill="#ff9a4a" stroke="#ffe3bd" stroke-width="0.8"/>
    <path d="M60,22 C64,30 66,34 65,40 C64,46 62,49 60,50 C58,49 56,46 55,40 C54,34 56,30 60,22 Z" fill="#ffe08a"/>
    <path d="M60,34 C62,38 62.5,41 62,44 C61,47 60,48 60,48 C60,48 59,47 58,44 C57.5,41 58,38 60,34 Z" fill="#fff7dc"/>
    <g>
      <ellipse cx="60" cy="53" rx="21" ry="4.6" fill="#5a4a42" stroke="#c9b8a8" stroke-width="1.4"/>
      <path d="M39,53 C42,62 78,62 81,53 L77,62 C71,67 49,67 43,62 Z" fill="url(#eternalflame-stone)" stroke="#c9b8a8" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M45,56 C48,61 72,61 75,56" stroke="#1c1210" stroke-width="1.6" fill="none" opacity="0.6"/>
      <rect x="56.5" y="64" width="7" height="5" fill="#4a3a34" stroke="#c9b8a8" stroke-width="1"/>
      <ellipse cx="60" cy="70" rx="12" ry="3.2" fill="#4a3a34" stroke="#c9b8a8" stroke-width="1.2"/>
      <circle cx="60" cy="53" r="2.2" fill="#ffd166" opacity="0.9"/>
    </g>
    <g stroke="#ffb066" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.65">
      <path d="M50,14 q-4,-5 -1,-10"/>
      <path d="M70,16 q4,-5 1,-10"/>
    </g>
    <g fill="#ffd166">
      <path d="M86,42 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="30" cy="20" r="1.4" opacity="0.7"/>
      <circle cx="88" cy="12" r="1.1" opacity="0.55"/>
    </g>
  </svg>`,
  cursedveil: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="cursedveil-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#3a2450"/><stop offset="100%" stop-color="#100616"/></radialGradient>
      <linearGradient id="cursedveil-cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a4a9a"/><stop offset="60%" stop-color="#3a2458"/><stop offset="100%" stop-color="#1c1030"/></linearGradient>
      <linearGradient id="cursedveil-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8d8e0"/><stop offset="100%" stop-color="#a890a8"/></linearGradient>
      <radialGradient id="cursedveil-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0b8" stop-opacity="0.4"/><stop offset="100%" stop-color="#8ff0b8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#cursedveil-bg)"/>
    <circle cx="60" cy="42" r="26" fill="url(#cursedveil-glow)"/>
    <ellipse cx="60" cy="47" rx="11" ry="14" fill="url(#cursedveil-face)" stroke="#5a3a5a" stroke-width="1.1" opacity="0.9"/>
    <g fill="#3a2440" opacity="0.55">
      <ellipse cx="55.5" cy="45" rx="2.8" ry="1.8"/>
      <ellipse cx="64.5" cy="45" rx="2.8" ry="1.8"/>
      <path d="M58.5,53 Q60,51.5 61.5,53 Q60,54.5 58.5,53 Z"/>
    </g>
    <path d="M60,12 C46,13 38,21 36,34 C35,42 37,50 40,58 L45,51 L48,60 L52,50 L56,58 L60,46 L64,58 L68,50 L72,60 L75,51 L80,58 C83,50 85,42 84,34 C82,21 74,13 60,12 Z" fill="url(#cursedveil-cloth)" stroke="#b48ef0" stroke-width="0.9" opacity="0.85"/>
    <g fill="none" stroke="#b48ef0" stroke-width="1" opacity="0.45" stroke-linecap="round">
      <path d="M44,24 C40,34 41,44 45,50"/>
      <path d="M76,24 C80,34 79,44 75,50"/>
      <path d="M52,17 C48,27 49,36 52,42"/>
      <path d="M68,17 C72,27 71,36 68,42"/>
      <path d="M60,16 V30"/>
    </g>
    <g>
      <ellipse cx="55" cy="44" rx="3.6" ry="1.8" fill="#8ff0b8"/>
      <ellipse cx="65" cy="44" rx="3.6" ry="1.8" fill="#8ff0b8"/>
      <circle cx="55" cy="44" r="1" fill="#eafff0"/>
      <circle cx="65" cy="44" r="1" fill="#eafff0"/>
      <ellipse cx="55" cy="44" rx="6" ry="3.4" fill="none" stroke="#8ff0b8" stroke-width="0.8" opacity="0.4"/>
      <ellipse cx="65" cy="44" rx="6" ry="3.4" fill="none" stroke="#8ff0b8" stroke-width="0.8" opacity="0.4"/>
    </g>
    <g>
      <path d="M55,12 L49,7 M65,12 L71,7" stroke="#3a2458" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M55,12 L49,7 M65,12 L71,7" stroke="#b48ef0" stroke-width="0.9" stroke-linecap="round"/>
      <polygon points="60,6 65,12 60,18 55,12" fill="#5fbf8e" stroke="#eafff0" stroke-width="1.1" stroke-linejoin="round"/>
      <polygon points="60,9 62.5,12 60,15 57.5,12" fill="#eafff0" opacity="0.7"/>
    </g>
    <g stroke="#8ff0b8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.55">
      <path d="M32,62 q4,-6 0,-12 q-3,-5 1,-9"/>
      <path d="M88,60 q-4,-6 0,-12 q3,-5 -1,-9"/>
      <path d="M26,50 q3,-4 0,-8"/>
    </g>
    <g fill="#b6f79d">
      <circle cx="33" cy="38" r="1.4" opacity="0.8"/>
      <circle cx="87" cy="38" r="1.2" opacity="0.7"/>
      <circle cx="72" cy="66" r="1" opacity="0.5"/>
    </g>
    <path d="M44,68 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#8ff0b8" opacity="0.8"/>
  </svg>`,
  fencerspoise: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="fencerspoise-bg" cx="48%" cy="44%" r="62%"><stop offset="0%" stop-color="#2a3a5e"/><stop offset="100%" stop-color="#0a0e1c"/></radialGradient>
      <linearGradient id="fencerspoise-blade" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="fencerspoise-mesh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a4560"/><stop offset="100%" stop-color="#141a2a"/></linearGradient>
      <linearGradient id="fencerspoise-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a18"/><stop offset="50%" stop-color="#f0cd78"/><stop offset="100%" stop-color="#b8872e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#fencerspoise-bg)"/>
    <path d="M20,72 C10,54 18,32 38,18" stroke="#8fa0c0" stroke-width="1.4" fill="none" stroke-dasharray="3 5" opacity="0.45"/>
    <g transform="translate(36 60) rotate(-40)">
      <polygon points="7,-1.1 80,-0.5 80,0.5 7,1.1" fill="url(#fencerspoise-blade)" stroke="#ffffff" stroke-width="0.6" stroke-linejoin="round"/>
      <path d="M12,0 H78" stroke="#ffffff" stroke-width="0.5" opacity="0.8"/>
      <ellipse cx="0" cy="0" rx="8" ry="3.8" fill="none" stroke="url(#fencerspoise-gold)" stroke-width="1.9"/>
      <path d="M-6,2 C-9,6 -7,11 -3,12 M6,2 C9,6 7,11 3,12" stroke="url(#fencerspoise-gold)" stroke-width="1.6" fill="none"/>
      <rect x="-14" y="-1.6" width="9" height="3.2" rx="1.4" fill="#4a2f1c" stroke="#c99a3a" stroke-width="0.7"/>
      <circle cx="-16.5" cy="0" r="2.5" fill="url(#fencerspoise-gold)" stroke="#fff3cf" stroke-width="0.7"/>
    </g>
    <g transform="translate(58 36) rotate(-8)">
      <path d="M-10,9 L-7.5,21 H7.5 L10,9 Z" fill="#1c2438" stroke="#8fa0c0" stroke-width="1.3" stroke-linejoin="round"/>
      <g stroke="#c9d3e6" stroke-width="0.7" opacity="0.4">
        <path d="M-7,13 H7"/><path d="M-7.8,17 H7.8"/>
      </g>
      <ellipse cx="0" cy="0" rx="13.8" ry="15.8" fill="url(#fencerspoise-mesh)" stroke="#eef3fc" stroke-width="2"/>
      <g stroke="#c9d3e6" stroke-width="0.8" fill="none" opacity="0.55">
        <path d="M-11,-9.5 Q0,-8 11,-9.5"/>
        <path d="M-13.2,-4.8 Q0,-3.3 13.2,-4.8"/>
        <path d="M-13.8,0 Q0,1.5 13.8,0"/>
        <path d="M-13.2,4.8 Q0,6.3 13.2,4.8"/>
        <path d="M-11,9.5 Q0,11 11,9.5"/>
      </g>
      <path d="M0,-14.8 V14.8" stroke="#8fa0c0" stroke-width="0.7" opacity="0.5"/>
      <path d="M-7.5,-10.5 C-10.5,-7 -11.5,-3 -11.5,2" stroke="#ffffff" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g transform="translate(88 57) rotate(14)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.2"/>
      <path d="M0,-3.8 L1.3,-0.7 L4.6,0 L1.3,0.7 L0,3.8 L-1.3,0.7 L-4.6,0 L-1.3,-0.7 Z" fill="#c99a3a"/>
      <path d="M-4.5,5 H4.5" stroke="#c99a3a" stroke-width="0.8" opacity="0.8"/>
    </g>
    <path d="M80,40 L83.5,33.5 L87,40" stroke="#ffe9a8" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#ffe9a8">
      <path d="M28,24 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z"/>
      <circle cx="92" cy="26" r="1.5" opacity="0.8"/>
      <circle cx="24" cy="48" r="1.2" opacity="0.6"/>
      <circle cx="80" cy="12" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  bloodtithe: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bloodtithe-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#5c1220"/><stop offset="100%" stop-color="#180408"/></radialGradient>
      <linearGradient id="bloodtithe-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a18"/><stop offset="45%" stop-color="#f0cd78"/><stop offset="100%" stop-color="#b8872e"/></linearGradient>
      <linearGradient id="bloodtithe-blood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b7a"/><stop offset="55%" stop-color="#c81e3c"/><stop offset="100%" stop-color="#6e0a1a"/></linearGradient>
      <radialGradient id="bloodtithe-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff8a96" stop-opacity="0.4"/><stop offset="100%" stop-color="#ff8a96" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#bloodtithe-bg)"/>
    <circle cx="60" cy="42" r="26" fill="url(#bloodtithe-glow)"/>
    <g stroke="url(#bloodtithe-gold)" stroke-linecap="round">
      <path d="M60,18 V66" stroke-width="2.4"/>
      <path d="M34,31.5 L86,26.5" stroke-width="2.8"/>
      <path d="M34,33.5 V45" stroke-width="1.1" stroke-dasharray="2 2.6"/>
      <path d="M86,28.5 V38" stroke-width="1.1" stroke-dasharray="2 2.6"/>
    </g>
    <polygon points="60,12 64.5,18 60,24 55.5,18" fill="url(#bloodtithe-gold)" stroke="#fff3cf" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="60" cy="29" r="4.6" fill="url(#bloodtithe-gold)" stroke="#fff3cf" stroke-width="1"/>
    <circle cx="60" cy="29" r="1.8" fill="#6e0a1a"/>
    <circle cx="34" cy="31.5" r="2.2" fill="url(#bloodtithe-gold)"/>
    <circle cx="86" cy="26.5" r="2.2" fill="url(#bloodtithe-gold)"/>
    <ellipse cx="60" cy="67" rx="15" ry="3.4" fill="#4a2a10" stroke="url(#bloodtithe-gold)" stroke-width="1.4"/>
    <path d="M52,64 H68 L65,58 H55 Z" fill="#5a3418" stroke="url(#bloodtithe-gold)" stroke-width="1.1"/>
    <path d="M22,49 Q34,59 46,49" fill="rgba(200,30,60,0.25)" stroke="url(#bloodtithe-gold)" stroke-width="1.9"/>
    <path d="M20,47.5 Q34,52 48,47.5" stroke="#fff3cf" stroke-width="1" fill="none" opacity="0.7"/>
    <path d="M76,43 Q88,53 100,43" fill="rgba(200,30,60,0.2)" stroke="url(#bloodtithe-gold)" stroke-width="1.9"/>
    <path d="M74,41.5 Q88,46 102,41.5" stroke="#fff3cf" stroke-width="1" fill="none" opacity="0.7"/>
    <path d="M34,32 C37.5,37.5 39,40.5 39,42.6 a5,4.4 0 1 1 -10,0 C29,40.5 30.5,37.5 34,32 Z" fill="url(#bloodtithe-blood)" stroke="#ffd9d2" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M31.5,40 C31.5,43 32.5,45 34,46.5" stroke="#ff9aa6" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(86 33) rotate(-9)">
      <rect x="-6" y="-8.5" width="12" height="17" rx="1.8" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.2"/>
      <path d="M0,-3.5 L1.2,-0.8 L4,0 L1.2,0.8 L0,3.5 L-1.2,0.8 L-4,0 L-1.2,-0.8 Z" fill="#c99a3a"/>
      <path d="M-4,4.5 H4" stroke="#c99a3a" stroke-width="0.8" opacity="0.8"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M32,61 C33.6,63.6 34.4,65.2 34.4,66.4 a2.4,2.1 0 1 1 -4.8,0 C29.6,65.2 30.4,63.6 32,61 Z" opacity="0.9"/>
      <path d="M40,65 C41.4,67.2 42,68.5 42,69.5 a2,1.8 0 1 1 -4,0 C38,68.5 38.6,67.2 40,65 Z" opacity="0.75"/>
    </g>
    <path d="M32,57 V54 M40,61 V58" stroke="#ff8a96" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    <g fill="#ffb3bd">
      <path d="M90,54 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.85"/>
      <circle cx="24" cy="30" r="1.4" opacity="0.7"/>
      <circle cx="94" cy="16" r="1.2" opacity="0.6"/>
    </g>
  </svg>`,
};
