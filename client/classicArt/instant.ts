import type { CardId } from '../../shared/types';

/** Hand-crafted instant icons for the classic set. */
export const CLASSIC_INSTANT_ART: Partial<Record<CardId, string>> = {
  // Bloodletting: a thorn-cut chalice brimming with blood; the spill ignites
  // into golden energy sparks and a card rises out of the cup.
  bloodletting: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bloodletting-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#5a1420"/><stop offset="100%" stop-color="#180508"/></radialGradient>
      <linearGradient id="bloodletting-cup" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a2a30"/><stop offset="55%" stop-color="#3a141a"/><stop offset="100%" stop-color="#1e0a0e"/></linearGradient>
      <linearGradient id="bloodletting-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3cf"/><stop offset="50%" stop-color="#e5bf62"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <radialGradient id="bloodletting-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd166" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#bloodletting-bg)"/>
    <circle cx="66" cy="28" r="24" fill="url(#bloodletting-glow)"/>
    <ellipse cx="50" cy="69.5" rx="24" ry="3.4" fill="#0e0204" opacity="0.8"/>
    <path d="M42,10 C44.8,14.2 46.6,17 46.6,19.5 a4.6,4.2 0 1 1 -9.2,0 C37.4,17 39.2,14.2 42,10 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1"/>
    <path d="M42,3 V7" stroke="#ff9aa6" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <path d="M42,25 V30" stroke="#ff9aa6" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/>
    <ellipse cx="50" cy="66" rx="13.5" ry="4" fill="url(#bloodletting-gold)" stroke="#fff3cf" stroke-width="1"/>
    <path d="M47,53 H53 L52,64 H48 Z" fill="url(#bloodletting-gold)" stroke="#8a5f1c" stroke-width="0.8"/>
    <circle cx="50" cy="58.5" r="3.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
    <path d="M35,36 C36,46 42,53 50,55 C58,53 64,46 65,36 Z" fill="url(#bloodletting-cup)" stroke="#e5bf62" stroke-width="1.3" stroke-linejoin="round"/>
    <ellipse cx="50" cy="36" rx="15" ry="4.8" fill="url(#bloodletting-gold)" stroke="#fff3cf" stroke-width="0.9"/>
    <ellipse cx="50" cy="36" rx="12.6" ry="3.5" fill="#c81e3c"/>
    <ellipse cx="50" cy="36" rx="12.6" ry="3.5" fill="#e5384d" opacity="0.45"/>
    <path d="M42,35 Q46,33.6 51,34" stroke="#ff9aa6" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M62,38 C63.5,42 62.5,45 61.5,47" stroke="#e5384d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M61,47 C62.8,50 63.8,52 63.8,53.6 a2.9,2.6 0 1 1 -5.8,0 C58,52 59.2,50 61,47 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8"/>
    <path d="M50,42 L53,46 L50,50 L47,46 Z" fill="none" stroke="#ffd166" stroke-width="1.1" opacity="0.85"/>
    <path d="M50,43.5 V48.5" stroke="#ffd166" stroke-width="0.9" opacity="0.7"/>
    <path d="M54,33 L60,24 L56.5,24 L62,14" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.3"/>
    <path d="M54,33 L60,24 L56.5,24 L62,14" stroke="#ffd166" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M54,33 L60,24 L56.5,24 L62,14" stroke="#fff3c4" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60,24 L66,19" stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    <path d="M64,32 L68,26 L65.5,26 L69,20" stroke="#e5bf62" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    <g transform="translate(88 26) rotate(14)">
      <rect x="-8" y="-11" width="16" height="22" rx="2.4" fill="#1a0508" opacity="0.6" transform="translate(1.5 1.5)"/>
      <rect x="-8" y="-11" width="16" height="22" rx="2.4" fill="#f4e8d4" stroke="#ffd166" stroke-width="1.2"/>
      <path d="M0,-5 L3.6,0 L0,5 L-3.6,0 Z" fill="#c81e3c"/>
      <path d="M-4,8 H4" stroke="#a6833a" stroke-width="1" opacity="0.6" stroke-linecap="round"/>
    </g>
    <circle cx="74" cy="12" r="1.6" fill="#ffd166" opacity="0.9"/>
    <circle cx="84" cy="46" r="1.3" fill="#ff9aa6" opacity="0.7"/>
    <circle cx="32" cy="22" r="1.4" fill="#ffd166" opacity="0.6"/>
    <path d="M88,54 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffd166" opacity="0.8"/>
  </svg>`,

  // Sap: a blade swallowed by a hanging bead of amber tree sap, a fly caught
  // in it and a card dragged free on a strand of goo.
  sap: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="sap-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#55501c"/><stop offset="100%" stop-color="#141206"/></radialGradient>
      <linearGradient id="sap-blob" x1="0.1" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#ffd166"/><stop offset="45%" stop-color="#d89a2a"/><stop offset="100%" stop-color="#7a4a08"/></linearGradient>
      <linearGradient id="sap-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#sap-bg)"/>
    <ellipse cx="46" cy="72" rx="22" ry="2.6" fill="#0c0a02" opacity="0.7"/>
    <path d="M3,8 C16,9 30,14 40,18 L38,24 C27,20 14,16 2,15 Z" fill="#5a4020" stroke="#c99a6a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M7,11 C17,12 27,16 34,20" stroke="#8a6a3a" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.7"/>
    <ellipse cx="39" cy="21" rx="2.4" ry="4" fill="#d8b070" stroke="#8a6a3a" stroke-width="0.9"/>
    <path d="M10,7 C16,2 23,3 26,7 C21,12 14,11 10,7 Z" fill="#7a9a3a" stroke="#c8e08a" stroke-width="0.8"/>
    <path d="M37,24 C38.6,27 39.6,29 39.6,30.6 a2.7,2.4 0 1 1 -5.4,0 C35.2,29 36.4,27 37,24 Z" fill="#d8a53a" stroke="#ffe9a8" stroke-width="0.7"/>
    <g transform="translate(78 54) rotate(-60)">
      <polygon points="0,-30 3.4,-22 3.4,8 -3.4,8 -3.4,-22" fill="url(#sap-blade)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="0,-30 3.4,-22 3.4,8 0,8" fill="#8d9bb4" opacity="0.4"/>
      <path d="M0,-26 V6" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
      <rect x="-10" y="8" width="20" height="4.6" rx="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="-2.8" y="12.6" width="5.6" height="10" rx="1.4" fill="#634522"/>
      <path d="M-2,14.5 H2 M-2,17.5 H2" stroke="#a6833a" stroke-width="0.7"/>
      <circle cx="0" cy="25" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
    </g>
    <path d="M28,26 C30,18 40,14 47,18 C56,16 61,24 58,31 C64,37 62,46 55,48 C58,56 52,64 46,62 C44,70 36,70 35,62 C28,62 23,54 27,47 C21,40 22,31 28,26 Z" fill="url(#sap-blob)" fill-opacity="0.8" stroke="#ffe9a8" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M32,30 C34,24 40,22 44,23" stroke="#fff3c4" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.75"/>
    <ellipse cx="33" cy="42" rx="2.4" ry="4.4" fill="#fff3c4" opacity="0.45" transform="rotate(14 33 42)"/>
    <circle cx="52" cy="42" r="2.2" fill="#ffe9a8" opacity="0.4"/>
    <circle cx="56" cy="34" r="1.4" fill="#ffe9a8" opacity="0.35"/>
    <circle cx="49" cy="54" r="1.6" fill="#ffe9a8" opacity="0.3"/>
    <path d="M45,62 C47,66 48,69 48,70.5 a3.2,2.8 0 1 1 -6.4,0 C41.6,69 43,66 44,62 Z" fill="#d8a53a" stroke="#ffe9a8" stroke-width="0.8"/>
    <g transform="translate(36 36) rotate(-16) scale(1.5)">
      <ellipse cx="-3.4" cy="-3.4" rx="3.6" ry="1.7" fill="rgba(255,255,255,0.55)" stroke="#fff8e0" stroke-width="0.5" transform="rotate(-28 -3.4 -3.4)"/>
      <ellipse cx="3.4" cy="-3.4" rx="3.6" ry="1.7" fill="rgba(255,255,255,0.55)" stroke="#fff8e0" stroke-width="0.5" transform="rotate(28 3.4 -3.4)"/>
      <ellipse cx="0" cy="0" rx="2.2" ry="3.2" fill="#241e0c" stroke="#8a7a4a" stroke-width="0.5"/>
      <circle cx="0" cy="-3.4" r="1.4" fill="#241e0c"/>
      <g stroke="#241e0c" stroke-width="0.6" stroke-linecap="round">
        <path d="M-1.6,2 L-3.4,5 M0,2.6 L0,5.8 M1.6,2 L3.4,5"/>
      </g>
    </g>
    <path d="M80,28 C74,30 68,28 63,30" stroke="#d8a53a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M80,28 C74,30 68,28 63,30" stroke="#ffe9a8" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(88 20) rotate(-12)">
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#1a1406" opacity="0.6" transform="translate(1.5 1.5)"/>
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#f4e8d4" stroke="#d8a53a" stroke-width="1.1"/>
      <path d="M0,-4.6 L3.2,0 L0,4.6 L-3.2,0 Z" fill="#8a5a1a"/>
      <path d="M-4,7.5 H4" stroke="#a6833a" stroke-width="0.9" opacity="0.6" stroke-linecap="round"/>
    </g>
    <path d="M22,20 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" fill="#c8e08a" opacity="0.7"/>
    <circle cx="22" cy="44" r="1.3" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="94" cy="44" r="1.4" fill="#c8e08a" opacity="0.6"/>
    <circle cx="58" cy="14" r="1.2" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,

  // Whetstone: a cracked grindstone on a bench, a long blade laid across it
  // throwing a fan of sparks, water dripping on the stone and a Strength card.
  whetstone: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="whetstone-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#6a4a1a"/><stop offset="100%" stop-color="#1a1208"/></radialGradient>
      <radialGradient id="whetstone-stone" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#c9c0a8"/><stop offset="58%" stop-color="#8a8270"/><stop offset="100%" stop-color="#4a4638"/></radialGradient>
      <linearGradient id="whetstone-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#whetstone-bg)"/>
    <circle cx="64" cy="30" r="22" fill="rgba(255,200,110,0.16)"/>
    <path d="M24,62 H64 L70,72 H18 Z" fill="#4a3320" stroke="#a6833a" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M28,67 H67" stroke="#6a4a2a" stroke-width="1.4" opacity="0.8"/>
    <ellipse cx="44" cy="65" rx="15" ry="2.6" fill="#5a7a8a" opacity="0.5"/>
    <circle cx="44" cy="46" r="20" fill="url(#whetstone-stone)" stroke="#e8e2d0" stroke-width="1.6"/>
    <g fill="none" stroke-linecap="round">
      <path d="M29,38 A17,17 0 0 1 42,29" stroke="#e8e2d0" stroke-width="1.2" opacity="0.6"/>
      <path d="M50,61 A17,17 0 0 1 36,58" stroke="#3a3428" stroke-width="1.1" opacity="0.5"/>
      <path d="M60,42 A16,16 0 0 1 52,32" stroke="#3a3428" stroke-width="1" opacity="0.5"/>
      <path d="M32,53 A14,14 0 0 0 42,60" stroke="#e8e2d0" stroke-width="1" opacity="0.4"/>
    </g>
    <path d="M38,34 l4,5 -2,4 M50,53 l-3,4 2,3" stroke="#3a3428" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.6"/>
    <circle cx="44" cy="46" r="5" fill="#4a4a54" stroke="#c9d3e6" stroke-width="1.3"/>
    <circle cx="44" cy="46" r="1.8" fill="#22222a"/>
    <g transform="translate(60 32) rotate(57)">
      <polygon points="0,32 3.6,22 3.4,-2 -3.4,-2 -3.6,22" fill="url(#whetstone-blade)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="0,32 3.6,22 3.4,-2 0,-2" fill="#8d9bb4" opacity="0.45"/>
      <path d="M0,26 V-1" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
      <rect x="-11" y="-6.5" width="22" height="5" rx="2.5" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="-3.2" y="-20" width="6.4" height="13.5" rx="1.6" fill="#634522"/>
      <path d="M-2.6,-18 H2.6 M-2.6,-15 H2.6 M-2.6,-12 H2.6" stroke="#a6833a" stroke-width="0.8"/>
      <circle cx="0" cy="-22.5" r="3.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
    </g>
    <g stroke-linecap="round">
      <path d="M58,33 L70,24" stroke="#fff3c4" stroke-width="2.2"/>
      <path d="M60,36 L72,32" stroke="#ffd166" stroke-width="1.9"/>
      <path d="M58,39 L68,43" stroke="#ff8a3d" stroke-width="1.6"/>
      <path d="M56,30 L62,20" stroke="#fff3c4" stroke-width="1.5"/>
      <path d="M53,32 L52,23" stroke="#ffd166" stroke-width="1.2"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="72" cy="22" r="1.7"/>
      <circle cx="76" cy="30" r="1.3" opacity="0.8"/>
      <circle cx="70" cy="45" r="1.2" opacity="0.7"/>
      <circle cx="59" cy="18" r="1.4" opacity="0.8"/>
    </g>
    <path d="M20,26 C21.6,28.8 22.6,30.6 22.6,32 a2.6,2.3 0 1 1 -5.2,0 C17.4,30.6 18.6,28.8 20,26 Z" fill="#8fc6f0" stroke="#e0f2ff" stroke-width="0.7"/>
    <path d="M20,36 V40" stroke="#8fc6f0" stroke-width="1" stroke-dasharray="1.5 2" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(88 56) rotate(-12)">
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#1a1208" opacity="0.6" transform="translate(1.5 1.5)"/>
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#f4e8d4" stroke="#e5bf62" stroke-width="1.1"/>
      <path d="M0,-4.6 L3.2,0 L0,4.6 L-3.2,0 Z" fill="#e5a03a"/>
      <path d="M-4,7.5 H4" stroke="#a6833a" stroke-width="0.9" opacity="0.6" stroke-linecap="round"/>
    </g>
    <path d="M20,50 l2,4.6 4.6,2 -4.6,2 -2,4.6 -2,-4.6 -4.6,-2 4.6,-2 Z" fill="#ffe9a8" opacity="0.85"/>
    <path d="M94,18 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#ffd166" opacity="0.8"/>
  </svg>`,

  // Adrenaline: a pushed syringe of golden stimulant, a bead of blood at the
  // needle and two cards flung out of it over a spike of heartbeat.
  adrenaline: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="adrenaline-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#6a4a10"/><stop offset="100%" stop-color="#1a0e04"/></radialGradient>
      <linearGradient id="adrenaline-fluid" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff8a4a"/><stop offset="55%" stop-color="#ffd166"/><stop offset="100%" stop-color="#fff3c4"/></linearGradient>
      <radialGradient id="adrenaline-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.6"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#adrenaline-bg)"/>
    <circle cx="78" cy="26" r="20" fill="url(#adrenaline-glow)"/>
    <path d="M18,66 H30 L34,58 L40,70 L46,62 L50,66 H66 L70,60 L74,66 H92" stroke="#ff8a70" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.22"/>
    <path d="M18,66 H30 L34,58 L40,70 L46,62 L50,66 H66 L70,60 L74,66 H92" stroke="#ff8a70" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16,28 H30 M12,36 H26" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
    <g transform="translate(52 42) rotate(-28)">
      <rect x="-39" y="-7" width="4" height="14" rx="2" fill="#c9d3e6" stroke="#eef3fc" stroke-width="0.8"/>
      <rect x="-36" y="-2.6" width="18" height="5.2" rx="2.6" fill="#9aa6bd" stroke="#eef3fc" stroke-width="0.8"/>
      <rect x="-21" y="-8" width="36" height="16" rx="4" fill="rgba(220,245,255,0.18)" stroke="#dff4ff" stroke-width="1.5"/>
      <rect x="-10" y="-5.6" width="24" height="11.2" rx="2.6" fill="url(#adrenaline-fluid)"/>
      <path d="M-6,-2 q2.5,1.4 0,3 q2.5,1.4 0,3" stroke="#fff3c4" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.7"/>
      <circle cx="4" cy="-1.5" r="1" fill="#fff8e0" opacity="0.8"/>
      <circle cx="8" cy="2" r="0.8" fill="#fff8e0" opacity="0.7"/>
      <path d="M-6,-8 V-4 M2,-8 V-4 M10,-8 V-4" stroke="#dff4ff" stroke-width="1" opacity="0.8"/>
      <rect x="-23" y="-10" width="3" height="20" rx="1.5" fill="#c9d3e6" stroke="#eef3fc" stroke-width="0.8"/>
      <rect x="15" y="-5" width="5" height="10" rx="1.5" fill="#9aa6bd" stroke="#eef3fc" stroke-width="0.8"/>
      <path d="M20,0 H36" stroke="#eef3fc" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="36" cy="0" r="1.7" fill="#fff3c4"/>
    </g>
    <path d="M84,28 C85,31 85.8,32.6 85.8,34 a2.5,2.2 0 1 1 -5,0 C80.8,32.6 82.4,31 84,28 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8"/>
    <path d="M84,22.5 V25.5" stroke="#ff9aa6" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(76 16) rotate(-16)">
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#1a0e04" opacity="0.6" transform="translate(1.2 1.2)"/>
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#f4e8d4" stroke="#ffd166" stroke-width="1"/>
      <path d="M0,-4 L2.8,0 L0,4 L-2.8,0 Z" fill="#e5482d"/>
    </g>
    <g transform="translate(90 19) rotate(12)">
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#1a0e04" opacity="0.6" transform="translate(1.2 1.2)"/>
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#fff3c4" stroke="#e5bf62" stroke-width="1"/>
      <path d="M0,-4 L2.8,0 L0,4 L-2.8,0 Z" fill="#8a5a1a"/>
    </g>
    <circle cx="30" cy="22" r="1.5" fill="#ffd166" opacity="0.8"/>
    <circle cx="18" cy="48" r="1.2" fill="#ff8a70" opacity="0.6"/>
    <path d="M26,56 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffe9a8" opacity="0.75"/>
  </svg>`,

  // Flash Ward: a four-point flash of white light with a small teal ward caught
  // in its core, speed streaks showing it snapped into being in an instant.
  flashward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="flashward-bg" cx="50%" cy="46%" r="62%"><stop offset="0%" stop-color="#2a7a8a"/><stop offset="100%" stop-color="#0a2026"/></radialGradient>
      <linearGradient id="flashward-flash" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#c8fbff"/><stop offset="100%" stop-color="#5fe0d0"/></linearGradient>
      <radialGradient id="flashward-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#eafffd" stop-opacity="0.9"/><stop offset="100%" stop-color="#8ff0e4" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#flashward-bg)"/>
    <circle cx="56" cy="40" r="26" fill="url(#flashward-core)"/>
    <circle cx="56" cy="40" r="24" fill="none" stroke="#8ff0e4" stroke-width="1.3" stroke-dasharray="2 6" opacity="0.55"/>
    <circle cx="56" cy="40" r="30" fill="none" stroke="#8ff0e4" stroke-width="1" stroke-dasharray="1 8" opacity="0.35"/>
    <path d="M56,6 C59,26 66,34 86,40 C66,46 59,54 56,74 C53,54 46,46 26,40 C46,34 53,26 56,6 Z" fill="url(#flashward-flash)" stroke="#eafffd" stroke-width="1" stroke-linejoin="round"/>
    <path d="M56,20 C57.6,31 61,35 71,40 C61,45 57.6,49 56,60 C54.4,49 51,45 41,40 C51,35 54.4,31 56,20 Z" fill="#eafffd" opacity="0.6"/>
    <path d="M56,27 L68,32 L68,41 C68,49 62,54 56,57 C50,54 44,49 44,41 L44,32 Z" fill="#0e3a46" stroke="#eafffd" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M56,33 L61,40 L56,47 L51,40 Z" fill="#8ff0e4"/>
    <path d="M56,35.5 V44.5" stroke="#0e3a46" stroke-width="1" opacity="0.6"/>
    <g stroke="#b8f7ff" stroke-linecap="round">
      <path d="M14,30 H34" stroke-width="2.6" opacity="0.75"/>
      <path d="M10,40 H30" stroke-width="3.2" opacity="0.9"/>
      <path d="M14,50 H34" stroke-width="2.4" opacity="0.7"/>
    </g>
    <g transform="translate(88 56) rotate(-12)">
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#062026" opacity="0.6" transform="translate(1.5 1.5)"/>
      <rect x="-7.5" y="-10.5" width="15" height="21" rx="2.3" fill="#f4fffd" stroke="#5fe0d0" stroke-width="1.1"/>
      <path d="M0,-4.6 L3.2,0 L0,4.6 L-3.2,0 Z" fill="#1f7a7a"/>
      <path d="M-4,7.5 H4" stroke="#2f8a82" stroke-width="0.9" opacity="0.6" stroke-linecap="round"/>
    </g>
    <path d="M88,22 l1.5,3.6 3.6,1.5 -3.6,1.5 -1.5,3.6 -1.5,-3.6 -3.6,-1.5 3.6,-1.5 Z" fill="#eafffd" opacity="0.9"/>
    <path d="M30,16 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" fill="#8ff0e4" opacity="0.7"/>
    <circle cx="92" cy="38" r="1.4" fill="#8ff0e4" opacity="0.7"/>
    <circle cx="26" cy="62" r="1.3" fill="#eafffd" opacity="0.6"/>
  </svg>`,

  // Taunt: a mocking ivory mask split by a glowing crack, one eye lit, tongue
  // out, a chip knocked loose and its ribbons snapping - the jeer that opens a guard.
  taunt: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="taunt-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#6a1a3a"/><stop offset="100%" stop-color="#1a0610"/></radialGradient>
      <linearGradient id="taunt-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff6e4"/><stop offset="55%" stop-color="#f0dcb8"/><stop offset="100%" stop-color="#c8a878"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#taunt-bg)"/>
    <circle cx="62" cy="42" r="24" fill="rgba(255,120,140,0.12)"/>
    <ellipse cx="56" cy="70" rx="22" ry="3.2" fill="#0e0206" opacity="0.8"/>
    <g transform="translate(56 41) rotate(-10)">
      <path d="M-23,-2 C-31,-7 -33,3 -27,8 L-21,5 Z" fill="#a81f28" stroke="#ffb3a3" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M17,-4 C25,-9 27,1 21,6 L15,3 Z" fill="#8a1420" stroke="#ffb3a3" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M-20,-20 C-12,-28 10,-29 18,-18 C24,-9 23,4 18,14 C13,24 2,29 -6,25 C-15,21 -22,10 -23,-2 C-23.5,-10 -23,-15 -20,-20 Z" fill="url(#taunt-face)" stroke="#fff4e0" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M18,-18 C24,-9 23,4 18,14 C13,24 2,29 -6,25 C2,22 10,14 12,2 C14,-8 12,-16 8,-22 Z" fill="#8a5a6a" opacity="0.22"/>
      <path d="M-19,-19 C-10,-27 8,-27 17,-17" stroke="#e5bf62" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <circle cx="-1" cy="-24.5" r="1.6" fill="#ffe9a8" stroke="#a6833a" stroke-width="0.6"/>
      <path d="M10,-27 L17,-21 L11,-16 Z" fill="#2a0a16" stroke="#8a5a6a" stroke-width="0.6"/>
      <path d="M-15,-8 C-11,-12.5 -4,-12 -1,-8 C-4,-3 -11,-2.5 -15,-6 Z" fill="#2a0a16" stroke="#8a5a6a" stroke-width="0.9"/>
      <ellipse cx="-8" cy="-7" rx="1.8" ry="1.2" fill="#ff8a70"/>
      <path d="M4,-9.5 C8,-14 15,-13.5 18,-9.5 C15,-4.5 8,-4 4,-7 Z" fill="#2a0a16" stroke="#8a5a6a" stroke-width="0.9"/>
      <ellipse cx="11" cy="-8.5" rx="1.8" ry="1.2" fill="#ff8a70"/>
      <path d="M-14,-9 C-10,-14 -4,-14 0,-10" stroke="#8a5a6a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M4,-10.5 C8,-15.5 13,-14.5 16,-10" stroke="#8a5a6a" stroke-width="1.5" fill="none" stroke-linecap="round" transform="rotate(8 10 -12)"/>
      <path d="M-13,5 C-6,10 6,10 13,4 C10,15 -5,18 -13,5 Z" fill="#5a0a1e" stroke="#8a2a3a" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-9,8 H11" stroke="#fff4e0" stroke-width="1.3" opacity="0.9"/>
      <path d="M-5,8 V11 M0,8 V12 M5,8 V11.5" stroke="#fff4e0" stroke-width="0.9" opacity="0.75"/>
      <path d="M2,11.5 C4,15 7,15.5 9,13 C7,17 3,16.5 2,11.5 Z" fill="#ff5c7a" stroke="#ffd0d8" stroke-width="0.7"/>
      <path d="M8,-26 L12,-18 L7,-12 L13,-5 L9,2 L14,9 L10,16 L13,21" stroke="#2a0a16" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8,-26 L12,-18 L7,-12 L13,-5 L9,2 L14,9 L10,16 L13,21" stroke="#ff8a70" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
      <g fill="#f0dcb8" stroke="#fff4e0" stroke-width="0.6">
        <polygon points="16,12 20,15 17,19" opacity="0.9"/>
        <polygon points="13,20 17,23 13,26" opacity="0.8"/>
      </g>
    </g>
    <path d="M22,26 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" fill="#ff8a70" opacity="0.8"/>
    <g stroke="#ff8a70" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7">
      <path d="M92,32 q5,5 3,11"/>
      <path d="M97,26 q7,7 5,16"/>
    </g>
    <circle cx="90" cy="56" r="1.4" fill="#ffd0c8" opacity="0.6"/>
    <circle cx="30" cy="58" r="1.3" fill="#ff8a70" opacity="0.5"/>
  </svg>`,

  // Focus: a bow drawn to full anchor, the arrowhead held dead centre of
  // narrowing focus rings aimed at a glowing rune - one perfect shot.
  focus: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="focus-bg" cx="48%" cy="46%" r="62%"><stop offset="0%" stop-color="#3a2a6a"/><stop offset="100%" stop-color="#0c0818"/></radialGradient>
      <linearGradient id="focus-bow" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c99a5a"/><stop offset="100%" stop-color="#6a4020"/></linearGradient>
      <radialGradient id="focus-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.75"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#focus-bg)"/>
    <circle cx="78" cy="40" r="20" fill="url(#focus-glow)"/>
    <path d="M40,10 C20,22 20,58 40,70" stroke="#2a1a0c" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M40,10 C20,22 20,58 40,70" stroke="url(#focus-bow)" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    <path d="M38,15 C24,25 24,55 38,65" stroke="#f0c890" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.65"/>
    <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7">
      <circle cx="40" cy="10" r="2.2"/>
      <circle cx="40" cy="70" r="2.2"/>
    </g>
    <path d="M40,10 L28,40 L40,70" stroke="#eafffd" stroke-width="3" fill="none" stroke-linejoin="round" opacity="0.25"/>
    <path d="M40,10 L28,40 L40,70" stroke="#eafffd" stroke-width="1.2" fill="none" stroke-linejoin="round"/>
    <path d="M29,40 H76" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/>
    <path d="M29,40 H76" stroke="#d6a86a" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
    <g stroke="#ff8a70" stroke-width="1.8" stroke-linecap="round" fill="none">
      <path d="M28,40 L20,33 M28,40 L20,47 M28,40 L22,36.5 M28,40 L22,43.5"/>
    </g>
    <path d="M80,40 L69,34 L72,40 L69,46 Z" fill="#eef3fc" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="80" cy="40" r="4" fill="#fff3c4" opacity="0.5"/>
    <circle cx="80" cy="40" r="2.6" fill="#fff3c4"/>
    <circle cx="80" cy="40" r="1.3" fill="#ffffff"/>
    <g fill="none" stroke-linecap="round">
      <circle cx="80" cy="40" r="10" stroke="#b8fbff" stroke-width="1.8" stroke-dasharray="3 4" opacity="0.95"/>
      <circle cx="80" cy="40" r="16" stroke="#8ff0e4" stroke-width="1.3" stroke-dasharray="4 6" opacity="0.6"/>
      <circle cx="80" cy="40" r="22" stroke="#b8a0e0" stroke-width="1.1" stroke-dasharray="1 7" opacity="0.4"/>
    </g>
    <g transform="translate(97 40)">
      <circle cx="0" cy="0" r="5" fill="rgba(255,220,140,0.14)" stroke="#ffe9a8" stroke-width="1" stroke-dasharray="2 3"/>
      <circle cx="0" cy="0" r="1.6" fill="#fff3c4"/>
      <path d="M0,-8 V-5.5 M0,5.5 V8 M-8,0 H-5.5 M5.5,0 H8" stroke="#ffe9a8" stroke-width="0.9" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g stroke="#b8f7ff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7">
      <path d="M32,20 l-3,-3 M36,16 l-2,-3"/>
      <path d="M32,60 l-3,3 M36,64 l-2,3"/>
    </g>
    <g transform="translate(88 62) rotate(-10)">
      <rect x="-7" y="-10" width="14" height="20" rx="2.2" fill="#0c0818" opacity="0.6" transform="translate(1.4 1.4)"/>
      <rect x="-7" y="-10" width="14" height="20" rx="2.2" fill="#f4e8d4" stroke="#b8a0e0" stroke-width="1.1"/>
      <path d="M0,-4.4 L3,0 L0,4.4 L-3,0 Z" fill="#6a4aa8"/>
      <path d="M-3.5,7 H3.5" stroke="#a6833a" stroke-width="0.8" opacity="0.6" stroke-linecap="round"/>
    </g>
    <path d="M24,26 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" fill="#d6bcff" opacity="0.8"/>
    <circle cx="18" cy="52" r="1.3" fill="#8ff0e4" opacity="0.6"/>
    <circle cx="100" cy="24" r="1.4" fill="#ffe9a8" opacity="0.7"/>
  </svg>`,
};
