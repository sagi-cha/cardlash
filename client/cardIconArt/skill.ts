import type { CardId } from '../../shared/types';

/** Hand-crafted skill icons. */
export const SKILL_ICON_ART: Partial<Record<CardId, string>> = {
  // Brace: a tower shield wedged upright by wooden braces, with a second ward
  // ghosted behind it (+2 Block when you already have a ward).
  brace: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="brace-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="45%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#56658a"/></linearGradient>
      <linearGradient id="brace-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b07a44"/><stop offset="100%" stop-color="#5c3a1e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,180,255,0.24)"/>
    <ellipse cx="60" cy="69" rx="30" ry="4.5" fill="rgba(16,20,40,0.35)"/>
    <g stroke-linecap="round">
      <path d="M30,67 L54,19" stroke="url(#brace-wood)" stroke-width="6.5"/>
      <path d="M30,67 L54,19" stroke="#d6a86a" stroke-width="1.1" opacity="0.7"/>
      <path d="M90,67 L66,19" stroke="url(#brace-wood)" stroke-width="6.5"/>
      <path d="M90,67 L66,19" stroke="#d6a86a" stroke-width="1.1" opacity="0.7"/>
    </g>
    <path d="M36,20 H55 V35 C55,44 50,49 44,52 C39,49 36,44 36,38 Z" fill="rgba(159,208,255,0.14)" stroke="#9fd0ff" stroke-width="1.3" stroke-dasharray="3 3" opacity="0.7"/>
    <path d="M44,15 H76 V38 C76,53 68,61 60,66 C52,61 44,53 44,38 Z" fill="url(#brace-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M60,15 H76 V38 C76,53 68,61 60,66 Z" fill="#4e5c7c" opacity="0.45"/>
    <path d="M50,23 H70 V37 C70,46 66,52 60,56 C54,52 50,46 50,37 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"/>
    <path d="M45,30 H75" stroke="#7d8ba3" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="52" cy="30" r="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <circle cx="68" cy="30" r="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M60,34 L66,40 L60,47 L54,40 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1" stroke-linejoin="round"/>
    <path d="M60,34 L66,40 L60,40 Z" fill="#fff8e0"/>
    <g stroke="#bfe0ff" stroke-width="1.4" stroke-linecap="round" opacity="0.6">
      <path d="M25,58 L19,60"/><path d="M95,58 L101,60"/>
      <path d="M27,50 L22,48"/><path d="M93,50 L98,48"/>
    </g>
    <g fill="#bfe0ff" opacity="0.55">
      <circle cx="23" cy="65" r="1.8"/><circle cx="97" cy="65" r="1.8"/><circle cx="33" cy="70" r="1.3"/><circle cx="87" cy="70" r="1.3"/>
    </g>
  </svg>`,
  // Ward Toss: the oldest ward cracks apart, its shard hurled forward with the
  // ward's boss still glowing - Block spent as damage.
  wardtoss: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wardtoss-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="50%" stop-color="#9aa8c4"/><stop offset="100%" stop-color="#5a6886"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,110,0.22)"/>
    <path d="M34,56 Q54,64 72,50" stroke="#ffd9c2" stroke-width="1.8" fill="none" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.6"/>
    <path d="M32,46 Q50,50 66,42" stroke="#ffd9c2" stroke-width="1.4" fill="none" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.45"/>
    <path d="M34,12 L20,18 L20,38 C20,52 27,60 34,64 L38,55 L31,49 L37,43 L30,36 L36,29 L30,22 L34,17 Z" fill="#56637f" stroke="#c7d2e8" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M30,18 L25,30 L29,38 L25,50 L30,58" stroke="#8f9cb8" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M34,12 L20,18 L20,38 C20,49 24,57 30,61" fill="none" stroke="#eef3fc" stroke-width="1" opacity="0.45"/>
    <g transform="translate(80 33) rotate(-20)">
      <path d="M-17,-8 L0,-19 L16,-8 L16,4 C16,14 8,20 0,23 C-8,20 -16,14 -16,4 Z" fill="url(#wardtoss-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-17,-8 L0,-19 L16,-8 L16,4 C16,14 8,20 0,23 Z" fill="#4e5c7c" opacity="0.3"/>
      <path d="M-8,-14 L-2,-6 L-9,0 L-1,7 L-6,16" stroke="#2a3244" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="1" cy="-1" r="5.4" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.2"/>
      <circle cx="1" cy="-1" r="2.4" fill="#f0c04a"/>
      <path d="M-13,-10 L-5,-16" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
    </g>
    <g fill="#c7d2e8" stroke="#eef3fc" stroke-width="0.8">
      <polygon points="52,54 58,51 56,58"/>
      <polygon points="60,63 66,60 64,66"/>
    </g>
    <g transform="translate(104 26)" stroke="#ffd166" stroke-width="1.8" stroke-linecap="round">
      <path d="M0,0 L-7,-4"/><path d="M5,1 L12,-2"/>
    </g>
    <polygon points="104,16 106.5,23.5 114,26 106.5,28.5 104,36 101.5,28.5 94,26 101.5,23.5" fill="#ffe9a8"/>
    <g fill="#ffd9c2" opacity="0.6"><circle cx="22" cy="26" r="2"/><circle cx="16" cy="34" r="1.4"/></g>
  </svg>`,
  // Aegis: an ornate owl-emblazoned buckler with two iron spikes on the rim
  // (8 Block ward with Spike 2) and a laurel beneath it.
  aegis: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="aegis-face" cx="42%" cy="34%" r="68%"><stop offset="0%" stop-color="#fff3c4"/><stop offset="55%" stop-color="#e0b45e"/><stop offset="100%" stop-color="#8a5f1c"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,205,110,0.24)"/>
    <g stroke-linejoin="round">
      <path d="M38,26 L12,16 L34,36 Z" fill="#b8c4da" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M38,26 L12,16 L33,30 Z" fill="#7d8ba3"/>
      <path d="M35,30 L14,17" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
      <ellipse cx="36" cy="31" rx="4" ry="2.4" transform="rotate(-32 36 31)" fill="#55627d" stroke="#c7d2e8" stroke-width="0.8"/>
      <path d="M82,26 L108,16 L86,36 Z" fill="#b8c4da" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M82,26 L108,16 L87,30 Z" fill="#7d8ba3"/>
      <path d="M85,30 L106,17" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
      <ellipse cx="84" cy="31" rx="4" ry="2.4" transform="rotate(32 84 31)" fill="#55627d" stroke="#c7d2e8" stroke-width="0.8"/>
    </g>
    <path d="M36,54 C42,63 50,67 60,68 M84,54 C78,63 70,67 60,68" fill="none" stroke="#7fae6a" stroke-width="1.6" stroke-linecap="round"/>
    <g fill="#8fc47a" stroke="#d2ffd9" stroke-width="0.7">
      <ellipse cx="40" cy="58" rx="3.4" ry="1.8" transform="rotate(-38 40 58)"/>
      <ellipse cx="45" cy="63" rx="3.4" ry="1.8" transform="rotate(-18 45 63)"/>
      <ellipse cx="52" cy="66" rx="3.4" ry="1.8" transform="rotate(-6 52 66)"/>
      <ellipse cx="80" cy="58" rx="3.4" ry="1.8" transform="rotate(38 80 58)"/>
      <ellipse cx="75" cy="63" rx="3.4" ry="1.8" transform="rotate(18 75 63)"/>
      <ellipse cx="68" cy="66" rx="3.4" ry="1.8" transform="rotate(6 68 66)"/>
    </g>
    <circle cx="60" cy="38" r="24" fill="url(#aegis-face)" stroke="#fff3cf" stroke-width="2.4"/>
    <circle cx="60" cy="38" r="19" fill="none" stroke="#8a5f1c" stroke-width="1.2" opacity="0.55"/>
    <g fill="#fff3cf" stroke="#8a5f1c" stroke-width="0.6">
      <circle cx="60" cy="15.5" r="1.6"/><circle cx="78" cy="25" r="1.6"/><circle cx="71" cy="55" r="1.6"/><circle cx="49" cy="55" r="1.6"/><circle cx="42" cy="25" r="1.6"/>
    </g>
    <g>
      <path d="M50,28 L52,21 L57,27 M70,28 L68,21 L63,27" fill="none" stroke="#5a3a10" stroke-width="2" stroke-linejoin="round"/>
      <path d="M47,34 C47,27 53,24 60,24 C67,24 73,27 73,34 C73,43 67,50 60,52 C53,50 47,43 47,34 Z" fill="#c99a3a" stroke="#5a3a10" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M49,40 C50,46 55,49 60,49 C65,49 70,46 71,40" fill="none" stroke="#8a5f1c" stroke-width="1.1" opacity="0.7"/>
      <circle cx="54" cy="33" r="4.6" fill="#fff8e0" stroke="#5a3a10" stroke-width="1"/>
      <circle cx="66" cy="33" r="4.6" fill="#fff8e0" stroke="#5a3a10" stroke-width="1"/>
      <circle cx="54.5" cy="33.5" r="2" fill="#2a1a08"/>
      <circle cx="65.5" cy="33.5" r="2" fill="#2a1a08"/>
      <circle cx="55.2" cy="32.8" r="0.7" fill="#ffffff"/>
      <circle cx="66.2" cy="32.8" r="0.7" fill="#ffffff"/>
      <polygon points="60,37 63,41 60,44 57,41" fill="#e8a83a" stroke="#5a3a10" stroke-width="0.9"/>
      <path d="M53,45 l2,3 M60,46 v3 M67,45 l-2,3" stroke="#8a5f1c" stroke-width="1" opacity="0.6"/>
    </g>
    <path d="M30,20 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#fff3c4" opacity="0.9"/>
  </svg>`,
  // Blood Ward: a crimson ward forged from spilled blood - a glossy drop
  // emblazoned on the shield, dripping into a pool (pay 3 HP for 7 Block).
  bloodward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="bloodward-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d63a50"/><stop offset="55%" stop-color="#a01c34"/><stop offset="100%" stop-color="#5a0a18"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(190,40,60,0.3)"/>
    <circle cx="60" cy="38" r="28" fill="none" stroke="#ff8a96" stroke-width="1" stroke-dasharray="2 5" opacity="0.45"/>
    <ellipse cx="60" cy="71" rx="23" ry="4" fill="#7d1424" opacity="0.85"/>
    <ellipse cx="60" cy="70.5" rx="13" ry="2.2" fill="#c9304a" opacity="0.85"/>
    <path d="M60,8 L84,17 L84,37 C84,53 72,62 60,67 C48,62 36,53 36,37 L36,17 Z" fill="url(#bloodward-face)" stroke="#ffd0d8" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M60,8 L84,17 L84,37 C84,53 72,62 60,67 Z" fill="#3a0612" opacity="0.35"/>
    <path d="M60,14 L78,21 L78,37 C78,49 70,56 60,60 C50,56 42,49 42,37 L42,21 Z" fill="none" stroke="rgba(255,200,210,0.4)" stroke-width="1.4"/>
    <path d="M60,19 C66,27 70,34 70,39 a10,9 0 1 1 -20,0 C50,34 54,27 60,19 Z" fill="#ff5c70" stroke="#ffe0e4" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M55,38 a5.5,4.5 0 0 0 4,4.4" fill="none" stroke="#ffe0e4" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
    <path d="M46,54 C46,58 45,61 45,63" stroke="#c9304a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M74,54 C74,58 75,60 75,62" stroke="#c9304a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M60,64 C60,66 60,68 60,70" stroke="#c9304a" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="45" cy="64" r="2.3" fill="#c9304a"/>
    <circle cx="75" cy="63" r="2" fill="#c9304a"/>
    <circle cx="60" cy="71" r="1.8" fill="#c9304a"/>
    <path d="M27,20 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ff8a96" opacity="0.7"/>
    <circle cx="92" cy="50" r="1.6" fill="#ff8a96" opacity="0.6"/>
    <circle cx="30" cy="48" r="1.4" fill="#ff8a96" opacity="0.5"/>
  </svg>`,
  // Perfect Guard: a flawless gilded ward crowned by a halo above an empty
  // open palm - the payoff for having spent your whole hand (+7 Block).
  perfectguard: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="perfectguard-face" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="60%" stop-color="#f0d8a0"/><stop offset="100%" stop-color="#c99a3a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,225,150,0.22)"/>
    <circle cx="60" cy="30" r="25" fill="none" stroke="#ffe9a8" stroke-width="4" opacity="0.18"/>
    <circle cx="60" cy="30" r="25" fill="none" stroke="#ffe9a8" stroke-width="1.4" opacity="0.7"/>
    <g stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round" opacity="0.7">
      <path d="M60,2 V6"/><path d="M82,12 L79,15"/><path d="M38,12 L41,15"/><path d="M88,30 H84"/><path d="M32,30 H36"/>
    </g>
    <path d="M60,8 L78,15 L78,31 C78,43 70,50 60,54 C50,50 42,43 42,31 L42,15 Z" fill="url(#perfectguard-face)" stroke="#fffdf0" stroke-width="2" stroke-linejoin="round"/>
    <path d="M60,8 L78,15 L78,31 C78,43 70,50 60,54 Z" fill="#b8872c" opacity="0.3"/>
    <path d="M60,15 L72,20 L72,31 C72,39 67,44 60,47 C53,44 48,39 48,31 L48,20 Z" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="1.3"/>
    <path d="M60,21 L65,30 L60,39 L55,30 Z" fill="#ffffff" stroke="#ffe9a8" stroke-width="1"/>
    <path d="M60,21 L65,30 L60,30 Z" fill="#fff8e0"/>
    <g transform="translate(60 65)">
      <path d="M-10,4 C-11,-1 -9,-6 -5,-8 L5,-8 C9,-6 11,-1 10,4 C9,9 5,11 0,11 C-5,11 -9,9 -10,4 Z" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1.1"/>
      <rect x="-8.2" y="-14" width="4.2" height="12" rx="2.1" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1"/>
      <rect x="-3.6" y="-16" width="4.2" height="14" rx="2.1" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1"/>
      <rect x="1" y="-15" width="4.2" height="13" rx="2.1" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1"/>
      <rect x="5.4" y="-11" width="4.2" height="9" rx="2.1" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1"/>
      <path d="M-10,2 C-14,0 -15,-4 -13,-6 C-11,-7 -9,-5 -8,-2" fill="#e8b48a" stroke="#ffdcc0" stroke-width="1"/>
      <path d="M-6,-2 C-4,0 -4,4 -5,7 M-1,-2 C1,0 1,4 0,7 M4,-2 C6,0 6,3 5,6" stroke="#c98a6a" stroke-width="0.9" fill="none" opacity="0.7"/>
      <path d="M-8,6 C-4,9 3,9 7,6" stroke="#c98a6a" stroke-width="0.9" fill="none" opacity="0.6"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M44,56 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z"/>
      <path d="M76,56 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z" opacity="0.9"/>
      <circle cx="50" cy="51" r="1.2" opacity="0.85"/>
      <circle cx="70" cy="51" r="1.2" opacity="0.85"/>
      <circle cx="60" cy="49" r="1" opacity="0.7"/>
    </g>
  </svg>`,
  // Rallying Cry: a brass war horn; its blast carries little wards outward,
  // each one raising Strength.
  rallyingcry: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="rallyingcry-brass" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="55%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#fff3bd"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.26)"/>
    <g fill="none" stroke="#ffe9a8" stroke-linecap="round">
      <path d="M84,8 Q106,24 92,46" stroke-width="2.8" opacity="0.9"/>
      <path d="M80,14 Q98,26 88,42" stroke-width="2.2" opacity="0.6"/>
      <path d="M76,20 Q90,28 84,38" stroke-width="1.8" opacity="0.4"/>
    </g>
    <g transform="translate(97 23) scale(0.7)">
      <path d="M0,-11 L9,-8 L9,2 C9,8 4,12 0,14 C-4,12 -9,8 -9,2 L-9,-8 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="1.6"/>
      <path d="M0,-11 L9,-8 L9,2 C9,8 4,12 0,14 Z" fill="#74809a"/>
      <path d="M0,-2 L3,2 L0,7 L-3,2 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(95 39) scale(0.58)">
      <path d="M0,-11 L9,-8 L9,2 C9,8 4,12 0,14 C-4,12 -9,8 -9,2 L-9,-8 Z" fill="#a9b8d4" stroke="#eef3fc" stroke-width="1.6"/>
      <path d="M0,-11 L9,-8 L9,2 C9,8 4,12 0,14 Z" fill="#8393b0"/>
      <path d="M0,-2 L3,2 L0,7 L-3,2 Z" fill="#ffe5a0"/>
    </g>
    <path d="M86,10 L90,5 M90,8 L95,5" stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    <path d="M20,58 C36,64 50,58 58,44 C64,34 68,26 74,22" stroke="#5a3a1e" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M20,58 C36,64 50,58 58,44 C64,34 68,26 74,22" stroke="url(#rallyingcry-brass)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M22,55 C37,60 49,55 56,42 C62,32 66,24 72,20" stroke="#fff3bd" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M66,32 C64,20 72,6 86,4 C90,16 84,28 72,34 Z" fill="url(#rallyingcry-brass)" stroke="#fff3cf" stroke-width="1.8" stroke-linejoin="round"/>
    <ellipse cx="82" cy="15" rx="5.5" ry="10" transform="rotate(38 82 15)" fill="#5a3a1e" stroke="#fff3cf" stroke-width="1.2"/>
    <ellipse cx="82" cy="15" rx="2.8" ry="6" transform="rotate(38 82 15)" fill="#2a1a08"/>
    <path d="M74,28 C70,22 72,14 78,8" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <ellipse cx="20" cy="58" rx="5" ry="6" fill="#e8bd52" stroke="#fff3cf" stroke-width="1.4"/>
    <ellipse cx="20" cy="58" rx="2.2" ry="2.8" fill="#5a3a1e"/>
    <path d="M34,59 L36,65" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M48,55 L52,60" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M18,64 C16,68 12,70 8,70" stroke="#c94044" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M8,70 L4,75 M8,70 L8,76 M8,70 L12,75" stroke="#e25a5e" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="34" cy="26" r="1.6" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="28" cy="36" r="1.2" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Warding Flow: a ward sits in a swirling current; the flow loops around it
  // and carries a fresh card out (draw when you already hold a ward).
  wardingflow: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wardingflow-stream" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bffff4"/><stop offset="100%" stop-color="#2fa8a8"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(100,220,210,0.22)"/>
    <path d="M20,32 C32,16 58,14 74,24 C90,34 92,52 78,60 C66,66 50,64 44,52 C39,43 44,33 54,31 C63,29 71,34 72,42" fill="none" stroke="#1f6f74" stroke-width="6.5" stroke-linecap="round" opacity="0.7"/>
    <path d="M20,32 C32,16 58,14 74,24 C90,34 92,52 78,60 C66,66 50,64 44,52 C39,43 44,33 54,31 C63,29 71,34 72,42" fill="none" stroke="url(#wardingflow-stream)" stroke-width="4" stroke-linecap="round"/>
    <path d="M24,34 C34,20 56,18 70,26" fill="none" stroke="#eafffd" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
    <path d="M76,56 C68,60 58,59 52,54" fill="none" stroke="#eafffd" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
    <g transform="translate(56 42)">
      <path d="M0,-17 L15,-11 L15,2 C15,11 8,16 0,19 C-8,16 -15,11 -15,2 L-15,-11 Z" fill="#7a8aa6" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-17 L15,-11 L15,2 C15,11 8,16 0,19 Z" fill="#4e5c7c" opacity="0.5"/>
      <path d="M0,-9 L5,-1 L0,10 L-5,-1 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="0.8"/>
    </g>
    <g transform="translate(84 17) rotate(-22)">
      <rect x="-8" y="-11" width="16" height="22" rx="2.5" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.4"/>
      <path d="M0,-4 L3.5,1 L0,6 L-3.5,1 Z" fill="#c94050"/>
      <path d="M-4,-8 h8" stroke="#c94050" stroke-width="1" opacity="0.6"/>
      <path d="M-4,8 h8" stroke="#c94050" stroke-width="1" opacity="0.6"/>
    </g>
    <g fill="#8ff0e0">
      <circle cx="32" cy="58" r="2" opacity="0.7"/>
      <circle cx="84" cy="52" r="1.5" opacity="0.6"/>
      <circle cx="96" cy="38" r="1.2" opacity="0.5"/>
      <circle cx="24" cy="44" r="1.3" opacity="0.5"/>
    </g>
    <path d="M40,20 C36,25 36,30 40,34" stroke="#8ff0e0" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  // Mend: needle and thread drawing a seam closed over a torn patch.
  mend: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="mend-needle" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cfd9ea"/><stop offset="100%" stop-color="#7d8ba3"/></linearGradient>
      <radialGradient id="mend-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd0d8" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffd0d8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,170,0.24)"/>
    <ellipse cx="58" cy="48" rx="30" ry="18" fill="url(#mend-glow)"/>
    <path d="M30,50 C40,42 52,46 60,52 C68,58 80,58 90,50" fill="none" stroke="#e8a0a8" stroke-width="11" stroke-linecap="round" opacity="0.35"/>
    <path d="M34,48 C42,44 50,50 58,46 C66,42 74,50 84,44" fill="none" stroke="#b3243a" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 3" opacity="0.85"/>
    <g stroke="#ffe0d8" stroke-width="1.7" stroke-linecap="round">
      <path d="M38,42 L44,52"/><path d="M48,42 L52,52"/><path d="M60,40 L62,50"/><path d="M70,42 L74,50"/><path d="M80,40 L82,48"/>
    </g>
    <g transform="translate(84 44) rotate(26)">
      <path d="M0,-34 C2.8,-26 2.8,-8 0,0 C-2.8,-8 -2.8,-26 0,-34 Z" fill="url(#mend-needle)" stroke="#ffffff" stroke-width="1.1"/>
      <ellipse cx="0" cy="-27" rx="1" ry="4.6" fill="#2a3244"/>
      <path d="M0,-20 V-5" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>
    </g>
    <path d="M96,20 C92,12 82,10 76,16 C70,22 72,32 80,36" stroke="#ffd166" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M80,36 C84,38 86,42 84,46" stroke="#ffd166" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M26,26 l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6 Z" fill="#ffe9a8" opacity="0.8"/>
    <circle cx="96" cy="54" r="1.6" fill="#ffd166" opacity="0.7"/>
    <circle cx="30" cy="62" r="1.3" fill="#ffe0d8" opacity="0.6"/>
  </svg>`,
  // Field Dressing: a bandage roll unwinds into a pad with a blood stain and a
  // knotted end; the pulse line spikes like a wound below half HP.
  fielddressing: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="fielddressing-cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="55%" stop-color="#f0e0c4"/><stop offset="100%" stop-color="#d0b890"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,230,170,0.2)"/>
    <path d="M14,62 H30 L35,52 L41,68 L47,56 H60" stroke="#8ff0b8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
    <path d="M44,28 C56,32 64,42 68,54 C70,61 76,64 82,60 C88,56 90,50 88,44" fill="none" stroke="#c9b48e" stroke-width="15" stroke-linecap="round" opacity="0.55"/>
    <path d="M44,28 C56,32 64,42 68,54 C70,61 76,64 82,60 C88,56 90,50 88,44" fill="none" stroke="url(#fielddressing-cloth)" stroke-width="13" stroke-linecap="round"/>
    <path d="M44,28 C56,32 64,42 68,54 C70,61 76,64 82,60 C88,56 90,50 88,44" fill="none" stroke="#fff8e8" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(66 48) rotate(28)">
      <rect x="-10" y="-7" width="20" height="14" rx="3" fill="#fff8e8" stroke="#e0d0b0" stroke-width="1.2"/>
      <path d="M-6,-4 h12 M-6,0 h12 M-6,4 h12" stroke="#e0d0b0" stroke-width="0.9" opacity="0.8"/>
      <path d="M2,-4 C4,-1 5,1 5,2.4 a3,2.6 0 1 1 -6,0 C-1,1 0,-1 2,-4 Z" fill="#e5384d" opacity="0.85"/>
    </g>
    <g transform="translate(36 25) rotate(-20)">
      <ellipse cx="0" cy="0" rx="13" ry="16" fill="url(#fielddressing-cloth)" stroke="#fff8e8" stroke-width="1.8"/>
      <ellipse cx="0" cy="0" rx="7" ry="9" fill="#c9b48e"/>
      <path d="M-4,-5 C-1,-8 4,-7 5,-3 C6,1 3,5 -1,5 C-5,5 -7,2 -6,-1 C-5,-4 -2,-5 0,-4" stroke="#fff8e8" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M-7,-2 C-6,-8 0,-10 5,-6" stroke="#fff8e8" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M-11,-8 C-13,-2 -13,6 -10,11" stroke="#fff8e8" stroke-width="1.2" fill="none" opacity="0.6"/>
    </g>
    <path d="M86,40 C92,36 98,40 96,46 C94,52 86,50 86,44 C86,38 94,36 98,40" stroke="#f0e0c4" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M100,22 l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6 Z" fill="#bfe0ff" opacity="0.8"/>
    <circle cx="24" cy="32" r="1.5" fill="#bfe0ff" opacity="0.6"/>
  </svg>`,
  // Bloodbath: a claw-foot tub brimming with blood, a tap still dripping in,
  // and one drop rising away (a Bleed removed) while the wound is washed.
  bloodbath: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="bloodbath-liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e5384d"/><stop offset="100%" stop-color="#6a0e1e"/></linearGradient>
      <linearGradient id="bloodbath-porcelain" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8ec"/><stop offset="100%" stop-color="#c9c0ae"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(200,30,60,0.3)"/>
    <path d="M48,24 C44,18 48,12 52,8" stroke="#ff8a96" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M62,20 C58,14 62,8 66,4" stroke="#ff8a96" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.4"/>
    <g>
      <path d="M88,14 C91,19 93,22 93,25 a5,4.5 0 1 1 -10,0 C83,22 85,19 88,14 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1.2"/>
      <path d="M86.5,24 a3,2.6 0 0 0 2,2.4" stroke="#ffe0e4" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M88,32 V38 M85,35 L88,38 L91,35" stroke="#ffd166" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
    </g>
    <circle cx="76" cy="28" r="2" fill="#e5384d" opacity="0.8"/>
    <circle cx="100" cy="32" r="1.4" fill="#ff8a96" opacity="0.7"/>
    <ellipse cx="60" cy="44" rx="30" ry="8" fill="url(#bloodbath-porcelain)" stroke="#fff8ec" stroke-width="1.6"/>
    <path d="M30,44 C30,58 40,66 60,66 C80,66 90,58 90,44" fill="url(#bloodbath-porcelain)" stroke="#fff8ec" stroke-width="1.6"/>
    <ellipse cx="60" cy="44.5" rx="25" ry="5.8" fill="url(#bloodbath-liquid)"/>
    <path d="M38,44.5 Q47,41 56,44.5 T74,44.5 T82,44.5" stroke="#ff8a96" stroke-width="1.5" fill="none" opacity="0.8"/>
    <ellipse cx="52" cy="43.5" rx="7" ry="1.5" fill="#ff6b7a" opacity="0.6"/>
    <path d="M36,42 C42,37 50,36 58,37" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M44,65 C42,69 38,70 36,67 C34,64 37,62 40,62" fill="#e8e0d0" stroke="#fff8ec" stroke-width="1.4"/>
    <path d="M76,65 C78,69 82,70 84,67 C86,64 83,62 80,62" fill="#e8e0d0" stroke="#fff8ec" stroke-width="1.4"/>
    <path d="M32,42 V30 C32,24 40,22 44,28" stroke="#e8d8b0" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M32,26 H40" stroke="#e8d8b0" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="24" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M44,30 C45,33 46,35 46,36.4 a2.6,2.3 0 1 1 -5.2,0 C40.8,35 42,33 44,30 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8"/>
    <path d="M38,52 C36,56 35,58 35,60" stroke="#c9304a" stroke-width="2" stroke-linecap="round"/>
    <circle cx="35" cy="61" r="1.6" fill="#c9304a"/>
  </svg>`,
  // Tactical Read: a folded battle map with a crimson route and two pinned card
  // markers, scanned through a magnifier - reading the field to draw 2.
  tacticalread: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="tacticalread-map" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fdf3d8"/><stop offset="55%" stop-color="#e8d4a4"/><stop offset="100%" stop-color="#c2a266"/></linearGradient>
      <linearGradient id="tacticalread-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.6"/><stop offset="100%" stop-color="#9fd0ff" stop-opacity="0.15"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(90,160,255,0.24)"/>
    <ellipse cx="59" cy="68" rx="30" ry="4" fill="rgba(16,20,40,0.35)"/>
    <g transform="rotate(-4 60 42)">
      <rect x="28" y="22" width="64" height="38" rx="2.5" fill="url(#tacticalread-map)" stroke="#f8e8c0" stroke-width="2"/>
      <rect x="30" y="24" width="60" height="34" rx="1.5" fill="none" stroke="#a8834a" stroke-width="0.9" opacity="0.6"/>
      <path d="M60,22 V60 M28,41 H92" stroke="#b89a62" stroke-width="1" opacity="0.5"/>
      <g stroke="#b89a62" stroke-width="0.7" stroke-dasharray="1 3" opacity="0.7">
        <path d="M44,22 V60"/><path d="M76,22 V60"/><path d="M28,31 H92"/><path d="M28,51 H92"/>
      </g>
      <path d="M36,52 C46,47 46,35 60,36 C72,37 74,45 82,38" fill="none" stroke="#c94044" stroke-width="1.8" stroke-dasharray="3 3" stroke-linecap="round"/>
      <polygon points="82,38 75.5,35 78,41.5" fill="#c94044"/>
      <g stroke="#c94044" stroke-width="1.5" stroke-linecap="round">
        <path d="M80,29 L87,36"/><path d="M87,29 L80,36"/>
      </g>
      <g transform="translate(46 47) rotate(-12)">
        <rect x="-5.5" y="-8" width="11" height="16" rx="1.6" fill="#eef6ff" stroke="#5a8fd6" stroke-width="1.1"/>
        <path d="M0,-3.6 L2.8,0 L0,3.6 L-2.8,0 Z" fill="#3a80c9"/>
        <circle cx="0" cy="-10" r="2" fill="#c94044" stroke="#ffd9d2" stroke-width="0.7"/>
      </g>
      <g transform="translate(69 51) rotate(9)">
        <rect x="-5.5" y="-8" width="11" height="16" rx="1.6" fill="#eef6ff" stroke="#5a8fd6" stroke-width="1.1"/>
        <path d="M0,-3.6 L2.8,0 L0,3.6 L-2.8,0 Z" fill="#3a80c9"/>
        <circle cx="0" cy="-10" r="2" fill="#c94044" stroke="#ffd9d2" stroke-width="0.7"/>
      </g>
    </g>
    <g transform="translate(80 26) rotate(28)">
      <circle cx="0" cy="0" r="12.5" fill="#3a4560" opacity="0.45"/>
      <circle cx="0" cy="0" r="12.5" fill="url(#tacticalread-glass)" stroke="#dfe8f6" stroke-width="2.6"/>
      <circle cx="0" cy="0" r="9" fill="none" stroke="#ffffff" stroke-width="0.8" opacity="0.4"/>
      <path d="M-6.5,-6 A9,9 0 0 1 2,-8.8" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" opacity="0.85"/>
      <path d="M9.5,9.5 L22,22" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/>
      <path d="M12.5,12.5 L17,17" stroke="#e5bf62" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g fill="#bfe0ff" opacity="0.8">
      <path d="M26,14 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z"/>
      <circle cx="100" cy="50" r="1.6"/>
      <circle cx="20" cy="42" r="1.2" opacity="0.6"/>
    </g>
  </svg>`,
  // Quick Study: a small open book with one card already leaping free and a
  // second ghosted behind it while a speed bolt cracks overhead - draw one, and
  // another if you played something else first.
  quickstudy: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="quickstudy-page" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="100%" stop-color="#d8c8a8"/></linearGradient>
      <linearGradient id="quickstudy-bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="100%" stop-color="#e8a83a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,130,255,0.24)"/>
    <ellipse cx="60" cy="69" rx="26" ry="4" fill="rgba(16,20,40,0.35)"/>
    <g stroke="#d6c4ff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65">
      <path d="M18,46 Q24,38 32,36"/>
      <path d="M16,55 Q26,50 34,49"/>
    </g>
    <path d="M30,58 C40,51 52,51 60,55 C68,51 80,51 90,58 L90,66 C80,60 68,60 60,64 C52,60 40,60 30,66 Z" fill="#4a3a6a" stroke="#b8a8e8" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M34,57 C42,51 52,50 59,54 L59,62 C52,58 42,59 34,64 Z" fill="url(#quickstudy-page)" stroke="#fff8e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M86,57 C78,51 68,50 61,54 L61,62 C68,58 78,59 86,64 Z" fill="url(#quickstudy-page)" stroke="#fff8e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M60,55 V63" stroke="#b8a8e8" stroke-width="1.2"/>
    <g stroke="#a8906a" stroke-width="0.9" stroke-linecap="round" opacity="0.7">
      <path d="M39,55.5 C45,52.5 51,52.5 56,54.5"/>
      <path d="M38,59 C44,56 50,56 55,58"/>
      <path d="M81,55.5 C75,52.5 69,52.5 64,54.5"/>
    </g>
    <g transform="translate(60 33) rotate(-14)">
      <rect x="-9" y="-12" width="18" height="24" rx="2.4" fill="#f4e8d4" stroke="#fff8e8" stroke-width="1.4"/>
      <path d="M0,-6 L4.5,0 L0,6 L-4.5,0 Z" fill="#7a3df0"/>
      <path d="M-5,-9 H5" stroke="#7a3df0" stroke-width="1" opacity="0.6"/>
      <path d="M-5,9 H5" stroke="#7a3df0" stroke-width="1" opacity="0.6"/>
    </g>
    <g transform="translate(80 23) rotate(17)" opacity="0.75">
      <rect x="-8" y="-11" width="16" height="22" rx="2.2" fill="rgba(244,232,212,0.6)" stroke="#d6c4ff" stroke-width="1.2" stroke-dasharray="3 2"/>
      <path d="M0,-5 L4,0 L0,5 L-4,0 Z" fill="#b48ef0" opacity="0.8"/>
    </g>
    <path d="M45,7 L37,27 H44 L38,47 L53,25 H45 L51,7 Z" fill="url(#quickstudy-bolt)" stroke="#fff3c4" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="#d6c4ff">
      <path d="M90,42 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.9"/>
      <circle cx="24" cy="26" r="1.6" opacity="0.7"/>
      <circle cx="96" cy="16" r="1.3" opacity="0.6"/>
    </g>
  </svg>`,
  // Overclock: a brass pressure gauge with the needle buried in the red, glass
  // cracked, steam venting and a bolt jumping off the tip - push the engine for
  // Energy and cards, and take 1 Weak for the strain.
  overclock: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="overclock-face" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#fff6dc"/><stop offset="65%" stop-color="#e8cf9a"/><stop offset="100%" stop-color="#b08a4a"/></radialGradient>
      <linearGradient id="overclock-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#d6a848"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,80,0.26)"/>
    <g transform="translate(41 56)" fill="#b08a4a" stroke="#ffe9a8" stroke-width="1">
      <path d="M-9,-3 L-9,3 L-6,4 L-5,7 L-7,9 L-3,13 L0,11 L3,13 L7,9 L5,7 L6,4 L9,3 L9,-3 L6,-4 L5,-7 L7,-9 L3,-13 L0,-11 L-3,-13 L-7,-9 L-5,-7 L-6,-4 Z" transform="scale(0.9)"/>
      <circle r="4" fill="#5a3a1e" stroke="#ffe9a8"/>
    </g>
    <circle cx="60" cy="38" r="22" fill="#3a2a1a" opacity="0.5"/>
    <circle cx="60" cy="37" r="21" fill="url(#overclock-brass)" stroke="#fff3cf" stroke-width="1.6"/>
    <circle cx="60" cy="37" r="17" fill="url(#overclock-face)" stroke="#8a5f1c" stroke-width="1.2"/>
    <path d="M71,24 A17,17 0 0 1 76,31" fill="none" stroke="#e5384d" stroke-width="3.4" stroke-linecap="round"/>
    <g stroke="#8a6a3a" stroke-width="1.2" stroke-linecap="round">
      <path d="M60,22 V25"/><path d="M48,26 L50,28.5"/><path d="M44,38 H47"/><path d="M72,26 L70,28.5"/>
    </g>
    <path d="M60,38 L75,30" stroke="#2a1a08" stroke-width="3" stroke-linecap="round"/>
    <path d="M60,38 L75,30" stroke="#ffe9a8" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="60" cy="38" r="3.2" fill="#8a5f1c" stroke="#fff3cf" stroke-width="1"/>
    <path d="M52,22 L55,31 L50,36 L54,44" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.8" stroke-linejoin="round"/>
    <path d="M49,28 A14,14 0 0 1 58,23" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <g stroke="#ffe3bd" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.75">
      <path d="M80,22 C84,17 82,13 85,9"/>
      <path d="M86,30 C90,26 89,22 92,19"/>
    </g>
    <path d="M88,12 L82,23 H87 L83,32 L93,20 H88 L91,12 Z" fill="#ffe9a8" stroke="#fff6d8" stroke-width="0.9" stroke-linejoin="round"/>
    <g transform="translate(32 30)">
      <path d="M0,-8 V6 M-5,1 L0,7 L5,1" stroke="#c9a8ff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="0" cy="-11" r="1.6" fill="#c9a8ff" opacity="0.8"/>
    </g>
    <circle cx="28" cy="14" r="1.4" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="96" cy="48" r="1.6" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,
  // Disarm: a sword snapped clean through, the two halves knocked apart in a
  // burst of sparks, the blow gone slack - 2 Weak.
  disarm: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="disarm-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#a8b6cc"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(180,130,255,0.22)"/>
    <path d="M22,52 A32,32 0 0 1 30,22" fill="none" stroke="#e0d0ff" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.7"/>
    <g transform="translate(52 48) rotate(45)">
      <polygon points="-4.5,16 -4.5,-2 -2,-5 0,-1 2,-5 4.5,-2 4.5,16" fill="url(#disarm-blade)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="0,16 4.5,16 4.5,-2 2,-5 0,-1" fill="#b8c4da"/>
      <path d="M0,14 V0" stroke="#ffffff" stroke-width="0.9" opacity="0.7"/>
      <rect x="-11" y="16" width="22" height="4.6" rx="2.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="-2.6" y="20.5" width="5.2" height="10" rx="1.6" fill="#5a3a24" stroke="#d6a86a" stroke-width="0.7"/>
      <path d="M-2,23 h4 M-2,25.6 h4 M-2,28 h4" stroke="#d6a86a" stroke-width="0.6" opacity="0.8"/>
      <circle cx="0" cy="32" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <g transform="translate(64 34) rotate(62) scale(1.15)">
      <polygon points="-4,-4 -2,-7 0,-3 2,-7 4,-4 3,-14 0,-26 -3,-14" fill="url(#disarm-blade)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="0,-3 2,-7 4,-4 3,-14 0,-26" fill="#b8c4da"/>
      <path d="M0,-8 V-23" stroke="#ffffff" stroke-width="0.9" opacity="0.7"/>
    </g>
    <g stroke="#e0d0ff" stroke-width="1.6" stroke-linecap="round" opacity="0.6">
      <path d="M92,24 Q98,20 104,22"/>
      <path d="M94,30 Q99,27 104,29"/>
    </g>
    <g transform="translate(58 40)">
      <polygon points="0,-9 2.2,-2.2 9,0 2.2,2.2 0,9 -2.2,2.2 -9,0 -2.2,-2.2" fill="#e0d0ff" opacity="0.9"/>
      <polygon points="0,-5 1.3,-1.3 5,0 1.3,1.3 0,5 -1.3,1.3 -5,0 -1.3,-1.3" fill="#ffffff"/>
    </g>
    <g transform="translate(82 56)">
      <polygon points="0,-7 4.5,-1 0,5 -4.5,-1" fill="#c9a8ff" opacity="0.9"/>
      <polygon points="0,3 4.5,9 0,15 -4.5,9" fill="#c9a8ff" opacity="0.6"/>
    </g>
    <g fill="#c9a8ff">
      <path d="M32,34 l4,4 -4,4 -4,-4 Z" opacity="0.8"/>
      <path d="M90,20 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.8"/>
      <circle cx="24" cy="40" r="1.6" opacity="0.6"/>
    </g>
  </svg>`,
  // Expose: a breastplate split down the middle, the glowing seam ringed by a
  // targeting reticle with two chevrons driving into it - 2 Vulnerable.
  expose: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="expose-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="45%" stop-color="#9aa8c2"/><stop offset="100%" stop-color="#4e5a78"/></linearGradient>
      <linearGradient id="expose-seam" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd9a8"/><stop offset="50%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#e5384d"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,140,90,0.26)"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#ffb08a" stroke-width="1.2" stroke-dasharray="2 5" opacity="0.5"/>
    <circle cx="60" cy="40" r="21" fill="none" stroke="#ffb08a" stroke-width="1.4" opacity="0.35"/>
    <g stroke="#ffb08a" stroke-width="1.6" stroke-linecap="round" opacity="0.75">
      <path d="M60,4 V12"/><path d="M60,68 V76"/>
    </g>
    <path d="M30,30 C33,22 42,19 48,20 L46,28 C40,27 35,30 34,36 Z" fill="url(#expose-steel)" stroke="#eef3fc" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M90,30 C87,22 78,19 72,20 L74,28 C80,27 85,30 86,36 Z" fill="url(#expose-steel)" stroke="#eef3fc" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M30,30 C33,22 42,19 48,20 L46,24 C40,23 34,26 32,32 Z" fill="#ffffff" opacity="0.3"/>
    <path d="M44,22 C48,19 54,18 57,18 C58,22 62,22 63,18 C66,18 72,19 76,22 L82,28 L86,36 L80,39 L79,56 L72,62 C66,65 54,65 48,62 L41,56 L40,39 L34,36 L38,28 Z" fill="url(#expose-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
    <path d="M60,19 L76,22 L82,28 L86,36 L80,39 L79,56 L72,62 C68,63.5 64,64 60,64 Z" fill="#3a4560" opacity="0.35"/>
    <path d="M52,20 C55,24 65,24 68,20" fill="none" stroke="#c7d2e8" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M44,30 C48,34 52,35 56,34 M76,30 C72,34 68,35 64,34" fill="none" stroke="#c7d2e8" stroke-width="1.2" opacity="0.7"/>
    <path d="M44,55 C50,58 70,58 76,55" fill="none" stroke="#c7d2e8" stroke-width="2" opacity="0.7"/>
    <path d="M60,56 L56,61 L60,64 L64,61 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M60,20 L57,27 L62,33 L56,40 L61,47 L55,54 L58,62" fill="none" stroke="#2a1a20" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M60,20 L57,27 L62,33 L56,40 L61,47 L55,54 L58,62" fill="none" stroke="url(#expose-seam)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M60,20 L57,27 L62,33 L56,40 L61,47 L55,54 L58,62" fill="none" stroke="#fff0d0" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>
    <g stroke="#ffb08a" stroke-width="2" stroke-linecap="round">
      <path d="M16,40 H28"/><path d="M104,40 H92"/>
    </g>
    <g fill="#ffb08a" stroke="#ffe3c4" stroke-width="0.8">
      <polygon points="42,40 31,34 31,46"/>
      <polygon points="78,40 89,34 89,46"/>
    </g>
    <g fill="#ffd9a8" opacity="0.9">
      <polygon points="52,28 55,31 51,33"/>
      <polygon points="66,44 69,47 65,49"/>
      <polygon points="50,50 53,53 49,55"/>
    </g>
    <g fill="#ffb08a">
      <circle cx="30" cy="22" r="1.6" opacity="0.7"/>
      <circle cx="94" cy="58" r="1.4" opacity="0.6"/>
      <path d="M88,16 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.85"/>
    </g>
  </svg>`,
  // Purge: a brazier of white cleansing flame burning three status tokens - a
  // Weak arrow, a cracked Vulnerable ring and a Bleed drop - to ash, with green
  // healing light rising.
  purge: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="purge-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#bfffd9"/><stop offset="45%" stop-color="#eafff2"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <radialGradient id="purge-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#bfffd9" stop-opacity="0.55"/><stop offset="100%" stop-color="#bfffd9" stop-opacity="0"/></radialGradient>
      <linearGradient id="purge-bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,255,190,0.22)"/>
    <circle cx="60" cy="42" r="27" fill="url(#purge-glow)"/>
    <path d="M60,4 C66,14 73,22 71,31 C76,29 78,23 76,18 C84,28 85,42 77,50 C70,57 50,57 43,50 C35,42 36,28 44,18 C42,23 44,29 49,31 C47,22 54,13 60,4 Z" fill="url(#purge-flame)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round" opacity="0.95"/>
    <path d="M60,20 C64,27 69,32 67,38 C71,35 71,31 70,28 C74,33 74,41 68,45 C64,48 56,48 52,45 C46,41 47,33 51,28 C50,32 52,35 55,36 C53,31 54,25 60,20 Z" fill="#eafff2" opacity="0.9"/>
    <path d="M60,33 C62,37 64,39 63,42 C65,40.5 65,38.5 64.5,37 C66.5,40 66.5,44 63,46 C61,47.5 57,47.5 55,46 C51.5,44 51.5,40 53.5,37 C53,38.5 53.5,40 55,41 C54,38 55,35 60,33 Z" fill="#ffffff" opacity="0.85"/>
    <g transform="translate(36 34)">
      <circle r="8" fill="rgba(30,10,40,0.55)" stroke="#c9a8ff" stroke-width="1.3" stroke-dasharray="3 2"/>
      <path d="M0,-4 V3 M-3.4,0 L0,4 L3.4,0" stroke="#c9a8ff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-6,6 Q0,10 6,6" stroke="#ffd9a8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g transform="translate(60 20)">
      <circle r="8" fill="rgba(30,10,40,0.55)" stroke="#ffb08a" stroke-width="1.3" stroke-dasharray="3 2"/>
      <path d="M-4,-3.5 L0,-6 L4,-3.5 L4,2 C4,4 2,5.5 0,6.5 C-2,5.5 -4,4 -4,2 Z" fill="none" stroke="#ffb08a" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M1,-5 L-1,0 L2,2 L0,6" fill="none" stroke="#ffe9a8" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-6,6 Q0,10 6,6" stroke="#ffd9a8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g transform="translate(84 34)">
      <circle r="8" fill="rgba(30,10,40,0.55)" stroke="#ff8a96" stroke-width="1.3" stroke-dasharray="3 2"/>
      <path d="M0,-5 C2.5,-1 4,1.5 4,3.5 a4,3.6 0 1 1 -8,0 C-4,1.5 -2.5,-1 0,-5 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9"/>
      <path d="M-2,3.5 a2,1.8 0 0 0 1.6,1.8" stroke="#ffd9d2" stroke-width="0.8" fill="none" stroke-linecap="round"/>
      <path d="M-6,6 Q0,10 6,6" stroke="#ffd9a8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g fill="#8ff0b8">
      <path d="M96,50 V58 M92,54 H100" stroke="#8ff0b8" stroke-width="2" stroke-linecap="round"/>
      <circle cx="94" cy="44" r="1.4"/>
      <circle cx="27" cy="48" r="1.4"/>
      <path d="M24,52 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.85"/>
    </g>
    <path d="M38,55 H82 C80,64 72,69 60,69 C48,69 40,64 38,55 Z" fill="url(#purge-bowl)" stroke="#fff3cf" stroke-width="1.6"/>
    <ellipse cx="60" cy="55" rx="22" ry="4.5" fill="#5a3a1e" stroke="#fff3cf" stroke-width="1.4"/>
    <path d="M54,68 V73 H66 V68" fill="#8a5f1c" stroke="#fff3cf" stroke-width="1.2"/>
    <path d="M48,73 H72" stroke="#ffe9a8" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  // Shield Wall: a rank of locked kite shields with a fan of held cards rising
  // behind them, threads of light feeding every card into the wall - Block that
  // grows with your hand.
  shieldwall: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="shieldwall-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8f0fc"/><stop offset="45%" stop-color="#a2b2cc"/><stop offset="100%" stop-color="#52607e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.26)"/>
    <ellipse cx="60" cy="67" rx="32" ry="4.5" fill="rgba(16,20,40,0.35)"/>
    <g>
      <g transform="translate(60 27) rotate(-32)"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.2"/><path d="M0,-4 L3.2,0 L0,4 L-3.2,0 Z" fill="#c94050"/><path d="M-4,-7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/></g>
      <g transform="translate(60 25) rotate(-16)"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.2"/><path d="M0,-4 L3.2,0 L0,4 L-3.2,0 Z" fill="#c94050"/><path d="M-4,-7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/></g>
      <g transform="translate(60 24)"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="#fff4e4" stroke="#ffffff" stroke-width="1.2"/><path d="M0,-4 L3.2,0 L0,4 L-3.2,0 Z" fill="#c94050"/><path d="M-4,-7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/><path d="M-4,7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/></g>
      <g transform="translate(60 25) rotate(16)"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.2"/><path d="M0,-4 L3.2,0 L0,4 L-3.2,0 Z" fill="#c94050"/><path d="M-4,-7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/></g>
      <g transform="translate(60 27) rotate(32)"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.2"/><path d="M0,-4 L3.2,0 L0,4 L-3.2,0 Z" fill="#c94050"/><path d="M-4,-7 H4" stroke="#c94050" stroke-width="0.9" opacity="0.6"/></g>
    </g>
    <g stroke="#ffe9a8" stroke-width="1.2" opacity="0.7" stroke-dasharray="2 3" fill="none">
      <path d="M54,35 L48,46"/><path d="M66,35 L72,46"/><path d="M60,33 V44"/>
    </g>
    <g transform="translate(46 56) scale(0.85)" opacity="0.75">
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 C-7,16 -13,12 -13,3 L-13,-12 Z" fill="#7a8aa6" stroke="#c7d2e8" stroke-width="2" stroke-linejoin="round"/>
    </g>
    <g transform="translate(74 56) scale(0.85)" opacity="0.75">
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 C-7,16 -13,12 -13,3 L-13,-12 Z" fill="#7a8aa6" stroke="#c7d2e8" stroke-width="2" stroke-linejoin="round"/>
    </g>
    <g transform="translate(39 49)">
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 C-7,16 -13,12 -13,3 L-13,-12 Z" fill="url(#shieldwall-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 Z" fill="#4e5c7c" opacity="0.4"/>
      <path d="M0,-8 L5,-1 L0,8 L-5,-1 Z" fill="#bfe4ff" opacity="0.8"/>
    </g>
    <g transform="translate(81 49)">
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 C-7,16 -13,12 -13,3 L-13,-12 Z" fill="url(#shieldwall-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 Z" fill="#4e5c7c" opacity="0.4"/>
      <path d="M0,-8 L5,-1 L0,8 L-5,-1 Z" fill="#bfe4ff" opacity="0.8"/>
    </g>
    <g transform="translate(60 50) scale(1.12)">
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 C-7,16 -13,12 -13,3 L-13,-12 Z" fill="url(#shieldwall-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-17 L13,-12 L13,3 C13,12 7,16 0,19 Z" fill="#4e5c7c" opacity="0.4"/>
      <path d="M0,-8 L5,-1 L0,8 L-5,-1 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="0.8"/>
      <path d="M-9,-9 L-4,-13" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    </g>
    <path d="M26,66 H94" stroke="#bfe0ff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
    <g fill="#bfe0ff" opacity="0.8">
      <path d="M22,18 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z"/>
      <circle cx="100" cy="32" r="1.5" opacity="0.7"/>
      <circle cx="102" cy="58" r="1.2" opacity="0.5"/>
    </g>
  </svg>`,
  // Shield Line: wards stand on a receding line, the oldest and most battered
  // at the front; golden light pours from the newest into it, plating it over -
  // leave a ward, then reinforce the oldest.
  shieldline: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="shieldline-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="45%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="shieldline-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff3bd"/><stop offset="100%" stop-color="#c99a3a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.26)"/>
    <ellipse cx="56" cy="68" rx="30" ry="4" fill="rgba(16,20,40,0.32)"/>
    <path d="M24,66 L98,50" stroke="#9fb6d8" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
    <path d="M88,26 C78,14 52,12 38,24" fill="none" stroke="#c99a3a" stroke-width="6" stroke-linecap="round" opacity="0.22"/>
    <path d="M88,26 C78,14 52,12 38,24" fill="none" stroke="url(#shieldline-gold)" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/>
    <polygon points="34,27 41,16 28,19" fill="#ffe9a8"/>
    <g transform="translate(86 36) scale(0.62)">
      <path d="M0,-22 L16,-16 L16,2 C16,13 8,19 0,23 C-8,19 -16,13 -16,2 L-16,-16 Z" fill="url(#shieldline-steel)" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M0,-22 L16,-16 L16,2 C16,13 8,19 0,23 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M0,-11 L6,-3 L0,9 L-6,-3 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(64 42) scale(0.8)">
      <path d="M0,-22 L16,-16 L16,2 C16,13 8,19 0,23 C-8,19 -16,13 -16,2 L-16,-16 Z" fill="url(#shieldline-steel)" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M0,-22 L16,-16 L16,2 C16,13 8,19 0,23 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M0,-11 L6,-3 L0,9 L-6,-3 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(36 44)">
      <path d="M0,-24 L18,-17 L18,2 C18,14 9,21 0,25 C-9,21 -18,14 -18,2 L-18,-17 Z" fill="url(#shieldline-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M0,-24 L18,-17 L18,2 C18,14 9,21 0,25 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M0,-12 L7,-3 L0,10 L-7,-3 Z" fill="none" stroke="#bfe4ff" stroke-width="1.2" opacity="0.8"/>
      <path d="M7,-15 L2,-6 L7,1 L1,9 L4,18" fill="none" stroke="#2a3244" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-13,0 H13" stroke="url(#shieldline-gold)" stroke-width="3.2"/>
      <path d="M-12,-9 H12" stroke="url(#shieldline-gold)" stroke-width="1.8" opacity="0.8"/>
      <circle cx="-9" cy="0" r="1.7" fill="#fff3cf"/><circle cx="0" cy="0" r="1.7" fill="#fff3cf"/><circle cx="9" cy="0" r="1.7" fill="#fff3cf"/>
      <path d="M-10,-18 L-5,-13" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M94,18 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
    </g>
  </svg>`,
  // Unyielding: a battered ward bristling with arrows refuses to fall, green
  // life light welling out of its cracks and a heartbeat running across it -
  // heal 2 for every ward standing.
  unyielding: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="unyielding-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dfeaf8"/><stop offset="45%" stop-color="#93a6c0"/><stop offset="100%" stop-color="#4a5a76"/></linearGradient>
      <radialGradient id="unyielding-life" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0b8" stop-opacity="0.6"/><stop offset="100%" stop-color="#8ff0b8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,170,0.22)"/>
    <ellipse cx="58" cy="70" rx="24" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="58" cy="42" r="22" fill="url(#unyielding-life)"/>
    <g transform="rotate(-6 58 42)">
      <path d="M58,8 L84,17 L84,40 C84,55 72,64 58,69 C44,64 32,55 32,40 L32,17 Z" fill="url(#unyielding-steel)" stroke="#eef3fc" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M58,8 L84,17 L84,40 C84,55 72,64 58,69 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M58,14 L78,21 L78,40 C78,51 69,58 58,63 C47,58 38,51 38,40 L38,21 Z" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.3"/>
      <path d="M64,10 L58,24 L64,32 L56,40 L60,50 L54,62" fill="none" stroke="#2a4a3a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M64,10 L58,24 L64,32 L56,40 L60,50 L54,62" fill="none" stroke="#8ff0b8" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round" opacity="0.9"/>
      <path d="M40,28 L50,33 L44,42" fill="none" stroke="#2a4a3a" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M44,44 H50 L53,38 L57,50 L60,44 H72" fill="none" stroke="#8ff0b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M58,34 C56,31 52,31 51,34 C50,37 53,39 58,43 C63,39 66,37 65,34 C64,31 60,31 58,34 Z" fill="#8ff0b8" stroke="#eafff0" stroke-width="0.8"/>
    </g>
    <g stroke-linecap="round">
      <path d="M24,16 L47,37" stroke="#8a5a2a" stroke-width="2.6"/>
      <path d="M24,16 L18,12 M24,16 L20,22" stroke="#ffd9c2" stroke-width="1.8"/>
      <path d="M18,12 L24,10 L26,16 Z" fill="#c94044"/>
      <path d="M20,22 L26,20 L28,26 Z" fill="#c94044"/>
      <path d="M90,20 L72,40" stroke="#8a5a2a" stroke-width="2.4"/>
      <path d="M90,20 L96,17 M90,20 L94,26" stroke="#ffd9c2" stroke-width="1.7"/>
      <path d="M96,17 L90,15 L88,21 Z" fill="#c94044"/>
      <path d="M94,26 L88,24 L86,30 Z" fill="#c94044"/>
    </g>
    <g fill="#8ff0b8">
      <path d="M74,58 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.9"/>
      <circle cx="88" cy="48" r="1.5" opacity="0.7"/>
      <circle cx="30" cy="50" r="1.4" opacity="0.6"/>
      <circle cx="70" cy="16" r="1.4" opacity="0.6"/>
    </g>
    <path d="M78,66 q4,-6 8,0" stroke="#8ff0b8" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  // Death Mark: a brand iron stamps a glowing rune seal onto the ground, three
  // blood drops already welling from the burn - 3 Bleed.
  deathmark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="deathmark-hot" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb08a" stop-opacity="0.75"/><stop offset="100%" stop-color="#e5384d" stop-opacity="0"/></radialGradient>
      <linearGradient id="deathmark-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="50%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#3e4862"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,70,0.3)"/>
    <path d="M34,20 C30,14 36,10 32,4" stroke="#ff9aa6" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M92,24 C96,18 90,14 94,8" stroke="#ff9aa6" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.3"/>
    <path d="M84,10 L68,26" stroke="#5a3a24" stroke-width="5" stroke-linecap="round"/>
    <path d="M84,10 L68,26" stroke="#a8703e" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M78,14 L74,10 M81,17 L77,13" stroke="#d6a86a" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
    <circle cx="87" cy="7" r="3.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <circle cx="56" cy="37" r="19" fill="url(#deathmark-hot)"/>
    <circle cx="56" cy="37" r="15" fill="#2a1620" stroke="url(#deathmark-iron)" stroke-width="3"/>
    <circle cx="56" cy="37" r="11" fill="#4a1020" stroke="#ff6b7a" stroke-width="1"/>
    <g stroke="#ffb08a" stroke-width="1.2" stroke-linecap="round" opacity="0.9">
      <path d="M56,23 V27"/><path d="M70,37 H66"/><path d="M56,51 V47"/><path d="M42,37 H46"/>
    </g>
    <path d="M50,30 H62 L56,44 Z" fill="none" stroke="#ff8a5c" stroke-width="2" stroke-linejoin="round"/>
    <path d="M56,26 V47" stroke="#ffd9a8" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M52,34 L60,34" stroke="#ffd9a8" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="60" cy="60" rx="26" ry="6" fill="rgba(40,6,14,0.6)"/>
    <g fill="#c81e3c" stroke="#ffd9d2" stroke-width="0.9">
      <path d="M43,55 C45.5,58.5 46.5,61 46.5,63 a3.6,3.2 0 1 1 -7.2,0 C39.5,61 40.5,58.5 43,55 Z"/>
      <path d="M57,59 C60,63 61,66 61,68.4 a4,3.6 0 1 1 -8,0 C53,66 54,63 57,59 Z"/>
      <path d="M70,54 C72.4,57.4 73.4,59.8 73.4,61.8 a3.4,3 0 1 1 -6.8,0 C66.6,59.8 67.6,57.4 70,54 Z"/>
    </g>
    <g fill="#e5384d">
      <circle cx="43" cy="66" r="1.7"/>
      <circle cx="57" cy="71.5" r="2"/>
      <circle cx="70" cy="64.5" r="1.5"/>
    </g>
    <g fill="#ff8a96" opacity="0.8">
      <circle cx="30" cy="46" r="1.5"/>
      <circle cx="88" cy="50" r="1.3"/>
      <path d="M22,26 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.85"/>
    </g>
  </svg>`,
  // Lethal Tempo: a war metronome ticking faster and faster, its pendulum a
  // dagger with blood running off the blade; two gold chevrons climb with each
  // beat - 2 Strength, doubled while the enemy bleeds.
  lethaltempo: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="lethaltempo-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b0603a"/><stop offset="55%" stop-color="#6a2c1c"/><stop offset="100%" stop-color="#3a120c"/></linearGradient>
      <linearGradient id="lethaltempo-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#9fb0c8"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(220,60,80,0.28)"/>
    <ellipse cx="58" cy="73" rx="26" ry="3.5" fill="rgba(16,20,40,0.4)"/>
    <g fill="none" stroke="#ffb0a8" stroke-linecap="round" opacity="0.55">
      <path d="M30,26 Q21,42 30,58" stroke-width="2" stroke-dasharray="3 4"/>
      <path d="M88,26 Q97,42 88,58" stroke-width="2" stroke-dasharray="3 4"/>
    </g>
    <path d="M44,70 L55,24 H65 L76,70 Z" fill="url(#lethaltempo-wood)" stroke="#ffd0c8" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M49,68 L58,28 H62 L71,68 Z" fill="#2a0a12" stroke="#e5bf62" stroke-width="1"/>
    <g stroke="#e5bf62" stroke-width="1" stroke-linecap="round" opacity="0.85">
      <path d="M52.5,40 H56"/><path d="M51,48 H55"/><path d="M49.5,56 H54"/><path d="M48,64 H53"/>
      <path d="M67.5,40 H64"/><path d="M69,48 H65"/><path d="M70.5,56 H66"/><path d="M72,64 H67"/>
    </g>
    <path d="M42,68 H78 L80,74 H40 Z" fill="#8a4a2a" stroke="#ffd0c8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M40,74 H80" stroke="#e5bf62" stroke-width="2" stroke-linecap="round"/>
    <path d="M60,66 L72,16" stroke="#c7d2e8" stroke-width="2"/>
    <path d="M72,16 L67,30 L72,27 L77,30 Z" fill="url(#lethaltempo-blade)" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="60" cy="66" r="3.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M69,33 C70.8,36.5 71.6,38.4 71.6,40 a2.9,2.6 0 1 1 -5.8,0 C65.8,38.4 66.6,36.5 69,33 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8"/>
    <circle cx="76" cy="34" r="1.5" fill="#e5384d" opacity="0.85"/>
    <circle cx="64" cy="31" r="1.1" fill="#ff8a96" opacity="0.8"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M90,44 L96,36 L102,44" stroke="#ffcf6a" stroke-width="3"/>
      <path d="M90,32 L96,24 L102,32" stroke="#ffe9a8" stroke-width="3"/>
    </g>
    <g fill="#ffe9a8"><circle cx="26" cy="18" r="1.5" opacity="0.8"/><circle cx="94" cy="55" r="1.3" opacity="0.6"/></g>
  </svg>`,
  // Pain Engine: an iron boiler with a living heart for a furnace, cranked by a
  // cog and piston; its exhaust vents three cards and a spark of energy while
  // blood drips from the base - pay HP, get cards and power.
  painengine: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="painengine-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#98a6c0"/><stop offset="50%" stop-color="#55627e"/><stop offset="100%" stop-color="#2a3244"/></linearGradient>
      <linearGradient id="painengine-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="55%" stop-color="#d6a848"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <radialGradient id="painengine-heart" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#ffb0a8"/><stop offset="45%" stop-color="#e5384d"/><stop offset="100%" stop-color="#7a0a1c"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(230,90,60,0.27)"/>
    <ellipse cx="56" cy="72" rx="30" ry="4" fill="rgba(16,20,40,0.4)"/>
    <g transform="translate(29 54)">
      <g fill="#8a5f1c" stroke="#fff3cf" stroke-width="0.7">
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(45)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(90)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(135)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(180)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(225)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(270)"/>
        <rect x="-2.4" y="-16" width="4.8" height="7" rx="1.4" transform="rotate(315)"/>
      </g>
      <circle r="11" fill="url(#painengine-brass)" stroke="#fff3cf" stroke-width="1.2"/>
      <circle r="6" fill="#3a2a1a"/>
      <circle r="3" fill="#8a5f1c" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <rect x="42" y="32" width="34" height="34" rx="7" fill="url(#painengine-iron)" stroke="#c7d2e8" stroke-width="1.8"/>
    <ellipse cx="59" cy="34" rx="17" ry="5" fill="#6c7994" stroke="#c7d2e8" stroke-width="1.6"/>
    <ellipse cx="59" cy="33" rx="12" ry="3" fill="#3a4560"/>
    <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.5">
      <circle cx="46" cy="38" r="1.3"/><circle cx="72" cy="38" r="1.3"/>
      <circle cx="46" cy="60" r="1.3"/><circle cx="72" cy="60" r="1.3"/>
    </g>
    <circle cx="59" cy="49" r="13" fill="#2a1018" stroke="url(#painengine-brass)" stroke-width="2.4"/>
    <circle cx="59" cy="49" r="10.5" fill="#5a0a18"/>
    <path d="M59,56 C54,52 50,49 50,45 C50,42 53,40 55.5,42 C57,43 58.5,45 59,46.5 C59.5,45 61,43 62.5,42 C65,40 68,42 68,45 C68,49 64,52 59,56 Z" fill="url(#painengine-heart)" stroke="#ffd0c8" stroke-width="0.9"/>
    <path d="M55,47 a4,3.4 0 0 0 3,3.2" fill="none" stroke="#ffe0e4" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <rect x="55" y="16" width="8" height="18" rx="2" fill="#8d9bb4" stroke="#eef3fc" stroke-width="1.2"/>
    <rect x="50" y="11" width="18" height="6" rx="2.4" fill="url(#painengine-brass)" stroke="#fff3cf" stroke-width="1"/>
    <g stroke="#ffd0c8" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.8">
      <path d="M50,9 C47,7 49,5 46,3"/>
      <path d="M58,8 C55,6 57,4 54,2"/>
      <path d="M66,9 C63,7 65,5 62,3"/>
    </g>
    <path d="M76,40 C84,38 88,34 92,30" fill="none" stroke="#8d9bb4" stroke-width="5" stroke-linecap="round"/>
    <path d="M76,40 C84,38 88,34 92,30" fill="none" stroke="#c7d2e8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(94 22) rotate(-24)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.1"/>
      <path d="M0,-4 L3.5,0 L0,4 L-3.5,0 Z" fill="#c94050"/>
    </g>
    <g transform="translate(101 32) rotate(-4)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.1"/>
      <path d="M0,-4 L3.5,0 L0,4 L-3.5,0 Z" fill="#c94050"/>
    </g>
    <g transform="translate(101 45) rotate(16)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.1"/>
      <path d="M0,-4 L3.5,0 L0,4 L-3.5,0 Z" fill="#c94050"/>
    </g>
    <path d="M88,54 L82,64 H88 L83,74 L94,61 H88 L92,54 Z" fill="#ffe9a8" stroke="#fff6d8" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M50,66 C51.8,69 52.6,70.6 52.6,72 a2.8,2.5 0 1 1 -5.6,0 C47,70.6 48.2,69 50,66 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    <ellipse cx="50" cy="75" rx="5" ry="1.6" fill="#8a0e22" opacity="0.8"/>
    <g fill="#ffb0a8">
      <circle cx="30" cy="30" r="1.4" opacity="0.7"/>
      <circle cx="86" cy="14" r="1.2" opacity="0.6"/>
      <path d="M86,62 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Undying: a heart split by a stitched scar refuses to stop - green vines
  // regrow over the wound and a second ghost-heart with a double pulse ring
  // flares behind it (heal 8, 8 more when below half).
  undying: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="undying-heart" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9aa6"/><stop offset="45%" stop-color="#c9304a"/><stop offset="100%" stop-color="#7a0e22"/></linearGradient>
      <radialGradient id="undying-life" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0b8" stop-opacity="0.55"/><stop offset="100%" stop-color="#8ff0b8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(130,255,180,0.2)"/>
    <ellipse cx="60" cy="70" rx="24" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="60" cy="40" r="26" fill="url(#undying-life)"/>
    <circle cx="60" cy="40" r="27" fill="none" stroke="#8ff0b8" stroke-width="1.2" stroke-dasharray="2 5" opacity="0.5"/>
    <circle cx="60" cy="40" r="21" fill="none" stroke="#8ff0b8" stroke-width="1.8" stroke-dasharray="7 5" opacity="0.35"/>
    <path d="M60,68 C46,60 33,50 33,37 C33,27 41,22 49,25 C55,27 59,33 60,37 C61,33 65,27 71,25 C79,22 87,27 87,37 C87,50 74,60 60,68 Z" fill="none" stroke="#8ff0b8" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.3"/>
    <path d="M60,34 C57,26 52,22 46,20 M60,34 C63,26 68,22 74,21" fill="none" stroke="#8a0e22" stroke-width="5" stroke-linecap="round"/>
    <path d="M60,34 C57,26 52,22 46,20 M60,34 C63,26 68,22 74,21" fill="none" stroke="#d94a5e" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M60,64 C48,56 38,48 38,38 C38,30 44,26 50,28 C54,29 58,33 60,37 C62,33 66,29 70,28 C76,26 82,30 82,38 C82,48 72,56 60,64 Z" fill="url(#undying-heart)" stroke="#ffd9d2" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M60,37 C62,33 66,29 70,28 C76,26 82,30 82,38 C82,48 72,56 60,64 Z" fill="#5a0a18" opacity="0.3"/>
    <path d="M52,30 L56,38 L50,44 L55,52 L52,60" fill="none" stroke="#3a0a14" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M52,30 L56,38 L50,44 L55,52 L52,60" fill="none" stroke="#8ff0b8" stroke-width="0.7" stroke-linejoin="round" stroke-linecap="round" opacity="0.8"/>
    <g stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round">
      <path d="M49,37 L58,35"/><path d="M48,44 L57,42"/><path d="M50,51 L58,49"/>
    </g>
    <path d="M34,52 C27,40 33,25 46,21 C51,19 56,21 58,26" fill="none" stroke="#3f8a5a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M86,52 C93,40 87,25 74,21 C69,19 64,21 62,26" fill="none" stroke="#3f8a5a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M34,52 C31,56 30,59 30,62" fill="none" stroke="#3f8a5a" stroke-width="2" stroke-linecap="round"/>
    <g fill="#8ff0b8" stroke="#d2ffd9" stroke-width="0.7">
      <ellipse cx="29" cy="42" rx="3.4" ry="1.8" transform="rotate(-48 29 42)"/>
      <ellipse cx="33" cy="30" rx="3.4" ry="1.8" transform="rotate(-20 33 30)"/>
      <ellipse cx="42" cy="22" rx="3.2" ry="1.7" transform="rotate(18 42 22)"/>
      <ellipse cx="91" cy="42" rx="3.4" ry="1.8" transform="rotate(48 91 42)"/>
      <ellipse cx="87" cy="30" rx="3.4" ry="1.8" transform="rotate(20 87 30)"/>
      <ellipse cx="78" cy="22" rx="3.2" ry="1.7" transform="rotate(-18 78 22)"/>
    </g>
    <path d="M90,48 V56 M86,52 H94" stroke="#8ff0b8" stroke-width="2" stroke-linecap="round"/>
    <g fill="#8ff0b8">
      <circle cx="94" cy="58" r="1.4" opacity="0.8"/>
      <circle cx="26" cy="56" r="1.4" opacity="0.7"/>
      <path d="M70,70 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Runic Barrier: carved standing stones project a dome of rune-light; a
  // golden power sigil glows inside and threads a card out through the barrier
  // - a 3 Block ward, plus a draw while you hold a Power.
  runicbarrier: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="runicbarrier-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9aa8c4"/><stop offset="55%" stop-color="#5a6886"/><stop offset="100%" stop-color="#2e3a52"/></linearGradient>
      <radialGradient id="runicbarrier-glow" cx="50%" cy="60%" r="60%"><stop offset="0%" stop-color="#9fd0ff" stop-opacity="0.45"/><stop offset="100%" stop-color="#9fd0ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(110,150,255,0.26)"/>
    <ellipse cx="60" cy="73" rx="30" ry="3.5" fill="rgba(16,20,40,0.4)"/>
    <g transform="translate(83 50) rotate(12)">
      <rect x="-9" y="-12" width="18" height="24" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.2"/>
      <path d="M0,-5.5 L4.5,0 L0,5.5 L-4.5,0 Z" fill="#5a8fd6"/>
      <path d="M-5.5,-9 H5.5" stroke="#5a8fd6" stroke-width="1" opacity="0.6"/>
      <path d="M-5.5,9 H5.5" stroke="#5a8fd6" stroke-width="1" opacity="0.6"/>
    </g>
    <path d="M62,43 C66,47 74,48 80,47" fill="none" stroke="#ffe9a8" stroke-width="1.4" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.9"/>
    <path d="M30,64 A32,36 0 0 1 90,64 Z" fill="url(#runicbarrier-glow)"/>
    <path d="M30,64 A32,36 0 0 1 90,64 Z" fill="rgba(140,190,255,0.14)" stroke="#bfe4ff" stroke-width="2.6"/>
    <path d="M30,64 A32,36 0 0 1 90,64" fill="none" stroke="#8ff0ff" stroke-width="5" opacity="0.18"/>
    <path d="M37,64 A26,29 0 0 1 83,64" fill="none" stroke="#d8f6ff" stroke-width="1.1" stroke-dasharray="2 4" opacity="0.7"/>
    <ellipse cx="60" cy="64" rx="30" ry="4.5" fill="none" stroke="#bfe4ff" stroke-width="1.8" opacity="0.9"/>
    <path d="M60,34 L63,42 L71,45 L63,48 L60,56 L57,48 L49,45 L57,42 Z" fill="#ffe9a8" stroke="#fff6d8" stroke-width="0.9"/>
    <circle cx="60" cy="45" r="7" fill="#ffcf6a" opacity="0.4"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#8ff0ff" stroke-width="5" opacity="0.3">
        <path d="M41,31 V48 M41,31 L48,39.5 L41,48"/>
        <path d="M60,15 V30 M60,22.5 L54.5,16 M60,22.5 L65.5,16"/>
        <path d="M72,35 H83 M77.5,35 V48 M77.5,41.5 L83,48"/>
      </g>
      <g stroke="#eaffff" stroke-width="2">
        <path d="M41,31 V48 M41,31 L48,39.5 L41,48"/>
        <path d="M60,15 V30 M60,22.5 L54.5,16 M60,22.5 L65.5,16"/>
        <path d="M72,35 H83 M77.5,35 V48 M77.5,41.5 L83,48"/>
      </g>
    </g>
    <path d="M46,66 L52,58 H68 L74,66 L72,73 H48 Z" fill="url(#runicbarrier-stone)" stroke="#c7d2e8" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M52,58 H68 L74,66 H46 Z" fill="#7d8ba3"/>
    <path d="M56,63 L60,59 L64,63 L60,67 Z" fill="#8ff0ff"/>
    <path d="M48,73 H72" stroke="#c7d2e8" stroke-width="2.2" stroke-linecap="round"/>
    <g fill="#bfe4ff">
      <circle cx="26" cy="30" r="1.5" opacity="0.7"/>
      <circle cx="94" cy="34" r="1.3" opacity="0.6"/>
      <path d="M92,58 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Counterspell: an enemy aside card stamped by a cyan negation seal, its
  // corner breaking into motes, while a fresh card slides out beneath - the
  // newest aside is unmade and you draw one.
  counterspell: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="counterspell-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4a2a68"/><stop offset="100%" stop-color="#22102e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,100,255,0.26)"/>
    <ellipse cx="60" cy="72" rx="26" ry="3.5" fill="rgba(16,20,40,0.4)"/>
    <g transform="translate(57 35) rotate(-10)">
      <rect x="-14" y="-19" width="28" height="38" rx="3" fill="url(#counterspell-card)" stroke="#b48ef0" stroke-width="1.6"/>
      <rect x="-11" y="-16" width="22" height="32" rx="2" fill="none" stroke="#7a5aa8" stroke-width="0.8" opacity="0.7"/>
      <path d="M0,-13 C5.5,-10 5.5,-3 0,0 C-5.5,-3 -5.5,-10 0,-13 Z" fill="#b48ef0" opacity="0.9"/>
      <circle cx="0" cy="-7" r="2.2" fill="#22102e"/>
      <path d="M-8,13 H8" stroke="#b48ef0" stroke-width="0.9" opacity="0.6"/>
    </g>
    <path d="M67,22 L73,16 M70,29 L78,28 M64,18 L67,11" stroke="#b48ef0" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
    <g fill="#b48ef0" opacity="0.8">
      <polygon points="76,20 80,17 79,23"/>
      <polygon points="59,13 63,11 62,16"/>
      <circle cx="82" cy="26" r="1.4"/>
    </g>
    <circle cx="59" cy="44" r="16" fill="rgba(143,240,255,0.08)" stroke="#8ff0ff" stroke-width="2.4"/>
    <circle cx="59" cy="44" r="12" fill="none" stroke="#8ff0ff" stroke-width="1" stroke-dasharray="2 3" opacity="0.8"/>
    <path d="M51,36 L67,52 M67,36 L51,52" stroke="#8ff0ff" stroke-width="2.4" stroke-linecap="round"/>
    <g stroke="#8ff0ff" stroke-width="1.4" stroke-linecap="round" opacity="0.9">
      <path d="M59,26 V21"/><path d="M59,62 V67"/><path d="M41,44 H36"/><path d="M77,44 H82"/>
    </g>
    <g transform="translate(37 62) rotate(-18)">
      <rect x="-9" y="-12" width="18" height="24" rx="2.4" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.2"/>
      <path d="M0,-5 L4,0 L0,5 L-4,0 Z" fill="#3a80c9"/>
      <path d="M-5,-9 H5" stroke="#3a80c9" stroke-width="0.9" opacity="0.6"/>
      <path d="M-5,9 H5" stroke="#3a80c9" stroke-width="0.9" opacity="0.6"/>
    </g>
    <path d="M46,54 C42,56 39,58 34,58" stroke="#bfe4ff" stroke-width="1.4" stroke-dasharray="2 3" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g fill="#8ff0ff">
      <circle cx="88" cy="52" r="1.5" opacity="0.7"/>
      <circle cx="30" cy="26" r="1.3" opacity="0.6"/>
      <path d="M84,62 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Omen: a raven perched on a cracked scrying mirror beneath a blood crescent;
  // the fissure nearest a pinned aside card glows red - 2 Vulnerable, 2 more
  // when the enemy already carries an aside.
  omen: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="omen-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6a5588"/><stop offset="100%" stop-color="#241a38"/></linearGradient>
      <radialGradient id="omen-moon" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="#ff8a96"/><stop offset="100%" stop-color="#8a0e22"/></radialGradient>
      <mask id="omen-moonmask">
        <rect width="120" height="80" fill="black"/>
        <circle cx="38" cy="27" r="19" fill="white"/>
        <circle cx="47" cy="23" r="16" fill="black"/>
      </mask>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(170,50,90,0.3)"/>
    <circle cx="38" cy="27" r="19" fill="url(#omen-moon)" mask="url(#omen-moonmask)" opacity="0.85"/>
    <g fill="#ffb0a8" opacity="0.7"><circle cx="24" cy="14" r="1.4"/><circle cx="30" cy="8" r="1"/><circle cx="20" cy="48" r="1.2"/></g>
    <ellipse cx="56" cy="62" rx="24" ry="8" fill="#2a2438" stroke="#c7d2e8" stroke-width="2"/>
    <ellipse cx="56" cy="61" rx="20" ry="5.6" fill="url(#omen-glass)"/>
    <g stroke="#c7d2e8" stroke-width="1.2" fill="none" stroke-linejoin="round" opacity="0.85">
      <path d="M56,61 L50,57 L53,54"/>
      <path d="M56,61 L62,58 L60,56"/>
      <path d="M56,61 L55,66 L60,67"/>
    </g>
    <path d="M62,58 L60,56" stroke="#ff6b7a" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="60" cy="56" r="1.8" fill="#ff6b7a" opacity="0.9"/>
    <g transform="translate(88 57) rotate(14)">
      <rect x="-7.5" y="-10" width="15" height="20" rx="2" fill="#2a1638" stroke="#b48ef0" stroke-width="1.3"/>
      <path d="M0,-5 C4,-2.8 4,2.8 0,5 C-4,2.8 -4,-2.8 0,-5 Z" fill="#b48ef0" opacity="0.9"/>
    </g>
    <path d="M74,58 C70,57 66,57 62,57" stroke="#ff6b7a" stroke-width="1.3" stroke-dasharray="2 2" fill="none" opacity="0.9"/>
    <g>
      <polygon points="50,47 40,54 49,44" fill="#1a1220" stroke="#4a3a58" stroke-width="0.8"/>
      <path d="M52,50 C46,48 44,42 47,37 C50,33 56,32 60,35 C62,30 67,27 71,30 C74,32 74,36 72,38 C75,42 73,48 67,50 C62,52 56,52 52,50 Z" fill="#1a1220" stroke="#4a3a58" stroke-width="1"/>
      <circle cx="70" cy="29" r="5.5" fill="#1a1220" stroke="#4a3a58" stroke-width="1"/>
      <polygon points="74,27 83,29 74,31" fill="#3a3048" stroke="#4a3a58" stroke-width="0.6"/>
      <path d="M53,39 C57,36 63,38 65,42 C61,45 56,44 53,41 Z" fill="#2c2238" stroke="#4a3a58" stroke-width="0.7"/>
      <path d="M50,44 C53,42 57,43 58,46" fill="none" stroke="#3a3048" stroke-width="0.8"/>
      <path d="M47,36 C51,31 57,31 60,34 M66,23.5 C69.5,23.5 72.5,25.5 73.5,28.5" fill="none" stroke="#6a5a80" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
      <circle cx="71" cy="28" r="1.5" fill="#ff5c5c"/>
      <circle cx="71.5" cy="27.5" r="0.5" fill="#ffe0e4"/>
      <path d="M58,51 L56,55 M64,51 L64,55" stroke="#3a3048" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    <g fill="#1a1220" stroke="#4a3a58" stroke-width="0.6">
      <path d="M30,42 C33,40 36,41 37,44 C34,45 31,44 30,42 Z" transform="rotate(-20 33 43)"/>
      <path d="M94,22 C97,20 100,21 101,24 C98,25 95,24 94,22 Z" transform="rotate(30 97 23)"/>
    </g>
    <g fill="#ff8a96">
      <circle cx="28" cy="52" r="1.4" opacity="0.7"/>
      <path d="M20,20 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Quick Wits: a brain crackling with a bolt of inspiration that fans cards
  // out of it, the third card ghosted - draw 2, one more after an Instant.
  quickwits: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="quickwits-brain" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffd0e0"/><stop offset="55%" stop-color="#e87a9a"/><stop offset="100%" stop-color="#a83a5e"/></linearGradient>
      <linearGradient id="quickwits-bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="100%" stop-color="#5ad8ff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,200,255,0.24)"/>
    <ellipse cx="58" cy="66" rx="26" ry="3.5" fill="rgba(16,20,40,0.35)"/>
    <g fill="none" stroke="#bfe4ff" stroke-width="2" stroke-linecap="round" opacity="0.6">
      <path d="M18,28 H30"/>
      <path d="M15,38 H27"/>
      <path d="M19,48 H30"/>
    </g>
    <circle cx="48" cy="38" r="22" fill="rgba(255,160,200,0.18)"/>
    <path d="M34,48 C28,46 25,40 29,35 C26,29 31,23 37,24 C38,18 45,15 50,19 C54,15 61,17 63,22 C69,23 72,29 69,34 C73,39 70,46 64,47 C63,52 57,54 53,50 C49,54 42,53 40,49 C38,52 35,51 34,48 Z" fill="url(#quickwits-brain)" stroke="#ffd9f0" stroke-width="1.6" stroke-linejoin="round"/>
    <g fill="none" stroke="#a83a5e" stroke-width="1.1" stroke-linecap="round" opacity="0.7">
      <path d="M37,29 C41,27 43,31 40,34"/>
      <path d="M45,23 C43,28 47,30 50,27"/>
      <path d="M53,21 C57,23 56,29 52,31"/>
      <path d="M60,26 C64,27 64,33 59,35"/>
      <path d="M41,41 C45,37 49,41 47,45"/>
      <path d="M54,39 C58,37 62,41 58,45"/>
      <path d="M33,37 C35,41 31,45 35,47"/>
      <path d="M64,44 C62,48 57,49 55,46"/>
    </g>
    <path d="M58,40 C56,36 58,32 61,30" stroke="#8ff0ff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M61,34 L72,16 H66 L74,2 L56,22 H63 Z" fill="url(#quickwits-bolt)" stroke="#eaffff" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="translate(84 24) rotate(-22)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.1"/>
      <path d="M0,-4.5 L2.4,-0.5 L0,3.5 L-2.4,-0.5 Z" fill="#3a80c9"/>
    </g>
    <g transform="translate(94 35) rotate(-2)">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.1"/>
      <path d="M0,-4.5 L2.4,-0.5 L0,3.5 L-2.4,-0.5 Z" fill="#3a80c9"/>
    </g>
    <g transform="translate(100 48) rotate(16)" opacity="0.8">
      <rect x="-7" y="-10" width="14" height="20" rx="2" fill="rgba(244,232,212,0.55)" stroke="#bfe4ff" stroke-width="1.1" stroke-dasharray="3 2"/>
      <path d="M0,-4.5 L2.4,-0.5 L0,3.5 L-2.4,-0.5 Z" fill="#8fd0ff"/>
    </g>
    <g fill="none" stroke="#8ff0ff" stroke-width="1.2" stroke-linecap="round" opacity="0.6">
      <path d="M78,56 C84,56 88,52 90,48"/>
      <path d="M78,61 C86,61 92,56 94,50"/>
    </g>
    <g fill="#bfe4ff">
      <circle cx="70" cy="62" r="1.4" opacity="0.7"/>
      <circle cx="30" cy="20" r="1.3" opacity="0.6"/>
      <path d="M24,58 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.75"/>
    </g>
  </svg>`,
  // Counterplay: a round parry ward catches an incoming blade, the impact
  // knocking a card loose, an instant-glyph burning on the ward - 3 Block, and
  // a draw if you played an Instant this turn.
  counterplay: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="counterplay-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(90,170,255,0.26)"/>
    <ellipse cx="58" cy="71" rx="26" ry="3.5" fill="rgba(16,20,40,0.4)"/>
    <g transform="translate(87 20) rotate(135)">
      <polygon points="22,0 10,-3.6 10,3.6" fill="url(#counterplay-steel)" stroke="#ffffff" stroke-width="1" stroke-linejoin="round"/>
      <rect x="-2" y="-3.6" width="12" height="7.2" rx="0.8" fill="#aebcd4" stroke="#ffffff" stroke-width="0.9"/>
      <path d="M-1,0 H15" stroke="#ffffff" stroke-width="0.9" opacity="0.75"/>
      <rect x="-4.6" y="-7.4" width="3" height="14.8" rx="1.3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <rect x="-13" y="-2.4" width="8.4" height="4.8" rx="1.8" fill="#8a1e2e" stroke="#e5384d" stroke-width="0.7"/>
      <circle cx="-14" cy="0" r="2.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <circle cx="56" cy="44" r="18" fill="rgba(140,200,255,0.16)" stroke="#bfe4ff" stroke-width="2.4"/>
    <circle cx="56" cy="44" r="12.5" fill="none" stroke="#bfe4ff" stroke-width="1" stroke-dasharray="2 3" opacity="0.8"/>
    <circle cx="56" cy="44" r="5" fill="rgba(143,240,255,0.18)" stroke="#8ff0ff" stroke-width="1"/>
    <path d="M58,36 L53,45 H58 L54,52" fill="none" stroke="#8ff0ff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="translate(72 36)">
      <polygon points="0,-12 2.6,-2.6 12,0 2.6,2.6 0,12 -2.6,2.6 -12,0 -2.6,-2.6" fill="#fff6d8" opacity="0.95"/>
      <polygon points="0,-5.5 1.2,-1.2 5.5,0 1.2,1.2 0,5.5 -1.2,1.2 -5.5,0 -1.2,-1.2" fill="#ffffff"/>
    </g>
    <g stroke="#ffe9a8" stroke-width="2" stroke-linecap="round">
      <path d="M81,27 L88,22"/><path d="M77,22 L83,17"/><path d="M69,15 L71,8"/>
    </g>
    <path d="M68,40 C60,52 46,56 36,56" fill="none" stroke="#bfe4ff" stroke-width="1.4" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(33 60) rotate(-16)">
      <rect x="-9" y="-12" width="18" height="24" rx="2.4" fill="#f4e8d4" stroke="#ffffff" stroke-width="1.2"/>
      <path d="M0,-5 L4,0 L0,5 L-4,0 Z" fill="#3a80c9"/>
      <path d="M-5,-9 H5" stroke="#3a80c9" stroke-width="0.9" opacity="0.6"/>
      <path d="M-5,9 H5" stroke="#3a80c9" stroke-width="0.9" opacity="0.6"/>
    </g>
    <g fill="#8ff0ff">
      <circle cx="30" cy="26" r="1.4" opacity="0.7"/>
      <circle cx="92" cy="52" r="1.3" opacity="0.6"/>
      <path d="M24,44 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.7"/>
    </g>
  </svg>`,
  // Sacrificial Shield: the oldest ward gives itself up - its upper half
  // crumbling along a jagged seam, the matter streaming up into golden energy
  // gems above a ritual ring (shatter a ward, gain 2 Energy).
  sacrificialshield: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="sacrificialshield-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="50%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="sacrificialshield-energy" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbe8"/><stop offset="45%" stop-color="#ffcf6a"/><stop offset="100%" stop-color="#e8952a"/></linearGradient>
      <clipPath id="sacrificialshield-clip">
        <polygon points="-20,2 -12,-2 -6,4 0,0 6,5 12,-1 20,3 20,30 -20,30"/>
      </clipPath>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,205,110,0.24)"/>
    <ellipse cx="60" cy="70" rx="26" ry="4" fill="rgba(16,20,40,0.35)"/>
    <ellipse cx="60" cy="67" rx="26" ry="5" fill="none" stroke="#c9a8ff" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.6"/>
    <g transform="translate(56 50) scale(0.95)">
      <path d="M0,-22 L17,-16 L17,2 C17,13 9,20 0,24 C-9,20 -17,13 -17,2 L-17,-16 Z" fill="rgba(154,172,204,0.3)" stroke="#c7d2e8" stroke-width="1.2" stroke-dasharray="3 3"/>
      <g clip-path="url(#sacrificialshield-clip)">
        <path d="M0,-22 L17,-16 L17,2 C17,13 9,20 0,24 C-9,20 -17,13 -17,2 L-17,-16 Z" fill="url(#sacrificialshield-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
        <path d="M0,-22 L17,-16 L17,2 C17,13 9,20 0,24 Z" fill="#4e5c7c" opacity="0.4"/>
        <path d="M0,-11 L6,-3 L0,9 L-6,-3 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="0.8"/>
        <path d="M-12,-9 L-4,-13" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
      </g>
      <path d="M-17,2 C-17,13 -9,20 0,24 C9,20 17,13 17,2" fill="none" stroke="#eef3fc" stroke-width="1.2" opacity="0.6"/>
    </g>
    <g fill="#9fb6d8" stroke="#eef3fc" stroke-width="0.6">
      <polygon points="42,30 47,27 45,34"/>
      <polygon points="58,26 63,28 59,33"/>
      <polygon points="52,37 56,35 54,40"/>
    </g>
    <g fill="#b8c8e4" opacity="0.85">
      <rect x="64" y="34" width="4" height="4" transform="rotate(18 66 36)"/>
      <rect x="49" y="23" width="3.4" height="3.4" transform="rotate(-14 51 25)"/>
      <circle cx="69" cy="28" r="1.6"/>
    </g>
    <path d="M50,46 C46,36 52,28 62,24" stroke="#ffe9a8" stroke-width="1.4" stroke-dasharray="2 4" fill="none" opacity="0.8"/>
    <path d="M62,50 C66,40 66,32 74,26" stroke="#ffe9a8" stroke-width="1.2" stroke-dasharray="2 4" fill="none" opacity="0.6"/>
    <g transform="translate(82 19)">
      <circle r="14" fill="none" stroke="#ffe9a8" stroke-width="1" stroke-dasharray="2 3" opacity="0.6"/>
      <polygon points="0,-11 8,0 0,11 -8,0" fill="url(#sacrificialshield-energy)" stroke="#fff6d8" stroke-width="1.2" stroke-linejoin="round"/>
      <polygon points="0,-11 8,0 0,0" fill="#fffbe8" opacity="0.8"/>
      <circle r="2.4" fill="#fffbe8"/>
    </g>
    <g transform="translate(93 38) scale(0.62)">
      <polygon points="0,-11 8,0 0,11 -8,0" fill="url(#sacrificialshield-energy)" stroke="#fff6d8" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="0,-11 8,0 0,0" fill="#fffbe8" opacity="0.8"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="72" cy="30" r="1.4" opacity="0.8"/>
      <circle cx="85" cy="48" r="1.2" opacity="0.6"/>
      <path d="M38,16 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.8"/>
    </g>
  </svg>`,
};
