import type { CardId } from '../../shared/types';

/** Hand-crafted aside icons for the classic set. */
export const CLASSIC_ASIDE_ART: Partial<Record<CardId, string>> = {
  // Venom: a nightshade bloom on a poison-green vine, its berries dripping.
  venom: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="venom-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#2f5a2a"/><stop offset="100%" stop-color="#0a1a0c"/></radialGradient>
      <linearGradient id="venom-petal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b48ef0"/><stop offset="100%" stop-color="#5a2a8a"/></linearGradient>
      <linearGradient id="venom-berry" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b6f79d"/><stop offset="100%" stop-color="#3a6b2a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#venom-bg)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#8fe36a" stroke-width="1" stroke-dasharray="2 5" opacity="0.4"/>
    <path d="M30,70 C34,58 44,54 48,44 C51,37 50,32 56,27" fill="none" stroke="#3f6b34" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M30,70 C34,58 44,54 48,44 C51,37 50,32 56,27" fill="none" stroke="#a8d88a" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
    <path d="M30,70 C24,72 21,66 25,62 C28,59 32,62 30,65" fill="none" stroke="#5a8a4a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M45,53 C37,52 32,46 32,38 C39,41 44,46 45,53 Z" fill="#4a7a3a" stroke="#b6f79d" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M50,42 C57,38 64,39 69,33 C70,41 64,47 50,42 Z" fill="#3a6b2a" stroke="#b6f79d" stroke-width="0.9" stroke-linejoin="round"/>
    <g transform="translate(62 26)">
      <g fill="url(#venom-petal)" stroke="#e0d0ff" stroke-width="0.9">
        <ellipse cx="0" cy="-9.5" rx="5.4" ry="9.5"/>
        <ellipse cx="0" cy="-9.5" rx="5.4" ry="9.5" transform="rotate(72)"/>
        <ellipse cx="0" cy="-9.5" rx="5.4" ry="9.5" transform="rotate(144)"/>
        <ellipse cx="0" cy="-9.5" rx="5.4" ry="9.5" transform="rotate(216)"/>
        <ellipse cx="0" cy="-9.5" rx="5.4" ry="9.5" transform="rotate(288)"/>
      </g>
      <circle r="5" fill="#1c0c2a" stroke="#b6f79d" stroke-width="1"/>
      <circle cx="-1.6" cy="-1.2" r="1" fill="#d9ffb0"/>
      <circle cx="1.6" cy="-1.2" r="1" fill="#d9ffb0"/>
      <circle cx="0" cy="1.8" r="0.9" fill="#8fe36a"/>
    </g>
    <g stroke="#6aa84f" stroke-width="1.2" fill="none">
      <path d="M56,37 C54,41 55,44 57,46"/>
      <path d="M68,35 C70,39 69,42 66,44"/>
    </g>
    <g fill="url(#venom-berry)" stroke="#d9ffb0" stroke-width="1.1">
      <circle cx="53" cy="46" r="4"/>
      <circle cx="67" cy="44" r="3.6"/>
    </g>
    <circle cx="51.4" cy="44.6" r="1.2" fill="#eaffd9" opacity="0.9"/>
    <circle cx="65.8" cy="42.8" r="1" fill="#eaffd9" opacity="0.8"/>
    <circle cx="67" cy="50" r="6" fill="#8fe36a" opacity="0.18"/>
    <path d="M67,47 C69,50 70,52 70,53.4 a3,2.7 0 1 1 -6,0 C64,52 65,50 67,47 Z" fill="#8fe36a" stroke="#d9ffb0" stroke-width="0.8"/>
    <path d="M50,48.5 C51.4,51 52,52.6 52,53.8 a2.3,2.1 0 1 1 -4.6,0 C47.4,52.6 48.6,51 50,48.5 Z" fill="#6aa84f" opacity="0.9"/>
    <g fill="#b6f79d">
      <circle cx="34" cy="30" r="1.6" opacity="0.8"/>
      <circle cx="88" cy="34" r="1.4" opacity="0.7"/>
      <circle cx="46" cy="16" r="1.1" opacity="0.5"/>
      <circle cx="78" cy="14" r="1" opacity="0.5"/>
    </g>
    <path d="M80,22 q5,-5 2,-10 M28,20 q-4,-5 -1,-9" stroke="#b48ef0" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.45"/>
  </svg>`,
  // Regrowth: an old stump putting up a bright shoot, ringed by healing light.
  regrowth: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="regrowth-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#2a5a3a"/><stop offset="100%" stop-color="#08180e"/></radialGradient>
      <linearGradient id="regrowth-bark" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a6a42"/><stop offset="100%" stop-color="#4a3018"/></linearGradient>
      <linearGradient id="regrowth-leaf" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#3f8f5a"/><stop offset="100%" stop-color="#b6ffc6"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#regrowth-bg)"/>
    <circle cx="60" cy="38" r="21" fill="none" stroke="#8fe3a0" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.55"/>
    <ellipse cx="60" cy="68" rx="28" ry="4.5" fill="#04100a" opacity="0.6"/>
    <path d="M38,50 C36,60 42,70 60,70 C78,70 84,60 82,50 L74,46 H46 Z" fill="url(#regrowth-bark)" stroke="#c9a06a" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M38,50 C36,60 40,68 46,70 M82,50 C84,60 80,68 74,70" fill="none" stroke="#c9a06a" stroke-width="1.1" opacity="0.5"/>
    <path d="M44,52 C43,58 44,64 47,68 M52,50 C51,57 52,63 54,68 M68,50 C69,57 68,63 66,68 M76,52 C77,58 76,64 73,68" stroke="#4a2c12" stroke-width="0.9" fill="none" opacity="0.6"/>
    <ellipse cx="60" cy="48" rx="22" ry="7" fill="#b08a58" stroke="#e8c89a" stroke-width="1.5"/>
    <ellipse cx="60" cy="48" rx="15" ry="4.6" fill="none" stroke="#7a5a32" stroke-width="1" opacity="0.8"/>
    <ellipse cx="60" cy="48" rx="8" ry="2.4" fill="none" stroke="#7a5a32" stroke-width="1" opacity="0.8"/>
    <path d="M58,48 C56,44 55,38 58,32" fill="none" stroke="#5fbf7a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M58,40 C50,38 45,31 45,24 C53,26 58,32 58,40 Z" fill="url(#regrowth-leaf)" stroke="#d2ffd9" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M58,34 C65,32 70,26 71,19 C63,21 58,27 58,34 Z" fill="url(#regrowth-leaf)" stroke="#d2ffd9" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M58,32 C55,27 55,23 58,18 C61,23 61,27 58,32 Z" fill="#c9ffd2" stroke="#eafff0" stroke-width="0.9"/>
    <path d="M46,45 C42,47 40,51 41,55" fill="none" stroke="#7fe0a0" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    <path d="M70,46 C74,48 76,51 75,55" fill="none" stroke="#7fe0a0" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    <g fill="#b6ffc6">
      <path d="M60,17 l1.5,3.8 3.8,1.5 -3.8,1.5 -1.5,3.8 -1.5,-3.8 -3.8,-1.5 3.8,-1.5 Z" opacity="0.9"/>
      <path d="M78,22 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.75"/>
      <circle cx="36" cy="26" r="1.5" opacity="0.7"/>
      <circle cx="88" cy="44" r="1.3" opacity="0.6"/>
      <circle cx="30" cy="44" r="1.1" opacity="0.5"/>
    </g>
    <g fill="#8fe3a0" opacity="0.85">
      <path d="M36,38 C33,36 32,33 33,30 C36,32 37,35 36,38 Z"/>
      <path d="M84,34 C87,32 88,29 87,26 C84,28 83,31 84,34 Z"/>
    </g>
  </svg>`,
  // Ember Curse: a black candle burning down, its wax rune feeding a gold spark
  // while red embers fall - power bought with your own health.
  embercurse: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="embercurse-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#3a1424"/><stop offset="100%" stop-color="#100408"/></radialGradient>
      <linearGradient id="embercurse-wax" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4a3040"/><stop offset="60%" stop-color="#2a1824"/><stop offset="100%" stop-color="#180c14"/></linearGradient>
      <linearGradient id="embercurse-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#c81e3c"/><stop offset="55%" stop-color="#ff7a2a"/><stop offset="100%" stop-color="#ffd166"/></linearGradient>
      <radialGradient id="embercurse-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb066" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
      <linearGradient id="embercurse-spark" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#e8a83a"/><stop offset="100%" stop-color="#fff3c4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#embercurse-bg)"/>
    <circle cx="60" cy="30" r="24" fill="url(#embercurse-glow)"/>
    <circle cx="60" cy="40" r="25" fill="none" stroke="#b48ef0" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.5"/>
    <g stroke="#b48ef0" stroke-width="1.4" stroke-linecap="round" opacity="0.6">
      <path d="M60,10 V14"/><path d="M35,40 H39"/><path d="M81,40 H85"/><path d="M42,22 L45,25"/><path d="M78,22 L75,25"/>
    </g>
    <ellipse cx="60" cy="68" rx="20" ry="4" fill="#2a0a14" stroke="#7a3a4a" stroke-width="1" opacity="0.9"/>
    <path d="M50,32 V63 C50,66 54,68 60,68 C66,68 70,66 70,63 V32 Z" fill="url(#embercurse-wax)" stroke="#8a6a7a" stroke-width="1.4"/>
    <ellipse cx="60" cy="32" rx="10" ry="3" fill="#5a3a4a" stroke="#a88a9a" stroke-width="1"/>
    <path d="M53,36 C53,41 51.5,43 52,46.5 C52.5,50 57,50 57,46.5 C57,43 55,41 55,36 Z" fill="#4a2a3a" stroke="#8a6a7a" stroke-width="0.8"/>
    <path d="M66,40 C66,45 67.5,47 67,50.5 C66.5,54 62,54 62,50.5 C62,47 64,45 64,40 Z" fill="#4a2a3a" stroke="#8a6a7a" stroke-width="0.8"/>
    <path d="M58,50 C58,53 57,54.5 57.5,57 C58,59.5 61,59.5 61,57 C61,54.5 60,53 60,50 Z" fill="#3a2232" stroke="#7a5a6a" stroke-width="0.7"/>
    <path d="M60,32 V26" stroke="#2a1820" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M60,10 C66,17 69,22 67,27 C65.5,31 54.5,31 53,27 C51,22 54,17 60,10 Z" fill="url(#embercurse-flame)" stroke="#ffe3bd" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M60,18 C63,22 64,24 63,26.5 C62,28.5 58,28.5 57,26.5 C56,24 57,22 60,18 Z" fill="#ffe9a8" opacity="0.9"/>
    <path d="M60,40 L66,47 L60,54 L54,47 Z" fill="rgba(180,140,255,0.15)" stroke="#d6bcff" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,43 L63,47 L60,51 L57,47 Z" fill="#d6bcff" opacity="0.85"/>
    <g transform="translate(80 26)">
      <circle r="10" fill="none" stroke="#ffd166" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.5"/>
      <polygon points="0,-7 6,0 0,7 -6,0" fill="url(#embercurse-spark)" stroke="#fff3c4" stroke-width="1" stroke-linejoin="round"/>
      <path d="M0.5,-3.5 L-2,0.5 H0 L-0.5,3.5 L2,-0.5 H0 Z" fill="#7a4a10"/>
    </g>
    <path d="M74,32 C76,34 76,38 74,40" stroke="#ffd166" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M46,22 C47.4,24.2 48,25.5 48,26.5 a2,1.8 0 1 1 -4,0 C44,25.5 44.6,24.2 46,22 Z" opacity="0.9"/>
      <path d="M70,16 C71.2,17.8 71.7,18.8 71.7,19.6 a1.7,1.5 0 1 1 -3.4,0 C68.3,18.8 68.8,17.8 70,16 Z" opacity="0.8"/>
      <circle cx="42" cy="30" r="1.3" opacity="0.7"/>
    </g>
    <g fill="#ffd166">
      <circle cx="36" cy="50" r="1.4" opacity="0.7"/>
      <circle cx="84" cy="52" r="1.4" opacity="0.7"/>
      <circle cx="32" cy="34" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  // Thornbond: a briar lashed around a ward, one barb bloodied, its sting looping back.
  thornbond: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="thornbond-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#2a3a24"/><stop offset="100%" stop-color="#0a1208"/></radialGradient>
      <linearGradient id="thornbond-vine" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#1e4a24"/><stop offset="100%" stop-color="#5a9a4a"/></linearGradient>
      <linearGradient id="thornbond-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eafff0"/><stop offset="100%" stop-color="#3f9e63"/></linearGradient>
      <linearGradient id="thornbond-thorn" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#eafff0"/><stop offset="100%" stop-color="#8fe3a0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#thornbond-bg)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#8fe3a0" stroke-width="1" stroke-dasharray="3 5" opacity="0.3"/>
    <path d="M60,20 L78,30 V50 L60,60 L42,50 V30 Z" fill="rgba(120,255,170,0.1)" stroke="#8fe3a0" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,27 L71,33 V47 L60,53 L49,47 V33 Z" fill="url(#thornbond-ward)" opacity="0.35" stroke="#d2ffd9" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M60,33 L64,40 L60,47 L56,40 Z" fill="#d2ffd9" opacity="0.95"/>
    <g fill="none" stroke-linecap="round">
      <path d="M24,66 C36,62 36,50 44,44 C52,38 48,28 56,22 C64,16 74,18 80,24 C86,30 88,38 84,46 C80,54 70,58 62,56" stroke="#12280f" stroke-width="7.4"/>
      <path d="M24,66 C36,62 36,50 44,44 C52,38 48,28 56,22 C64,16 74,18 80,24 C86,30 88,38 84,46 C80,54 70,58 62,56" stroke="url(#thornbond-vine)" stroke-width="5"/>
      <path d="M24,66 C36,62 36,50 44,44 C52,38 48,28 56,22 C64,16 74,18 80,24 C86,30 88,38 84,46 C80,54 70,58 62,56" stroke="#b6ffc6" stroke-width="1.3" opacity="0.55"/>
    </g>
    <g fill="url(#thornbond-thorn)" stroke="#1e4a24" stroke-width="0.9" stroke-linejoin="round">
      <path d="M31,63 L22,60 L31,70 Z"/>
      <path d="M43,45 L38,34 L49,41 Z"/>
      <path d="M55,23 L50,11 L62,18 Z"/>
      <path d="M79,23 L91,15 L85,29 Z"/>
      <path d="M86,40 L98,40 L88,49 Z"/>
      <path d="M69,57 L73,69 L60,61 Z"/>
    </g>
    <path d="M85,29 L88,22" stroke="#d2ffd9" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M88,22 C90,25 89.5,28 88,30 C86.5,28 86.5,25 88,22 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    <path d="M90,32 C99,38 99,50 90,56" fill="none" stroke="#ffd9d2" stroke-width="1.4" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.85"/>
    <path d="M87,53 L90,56.5 L86,59" fill="none" stroke="#ffd9d2" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    <g fill="#8fe3a0">
      <path d="M36,50 C32,48 30,44 31,40 C35,42 37,46 36,50 Z" opacity="0.9"/>
      <path d="M72,52 C76,50 78,46 77,42 C73,44 71,48 72,52 Z" opacity="0.8"/>
    </g>
    <g fill="#d2ffd9">
      <circle cx="32" cy="30" r="1.5" opacity="0.8"/>
      <circle cx="94" cy="24" r="1.3" opacity="0.7"/>
      <circle cx="88" cy="66" r="1.1" opacity="0.5"/>
    </g>
    <path d="M46,16 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#d2ffd9" opacity="0.7"/>
  </svg>`,
  // War Banner: a tattered crimson standard on a war spear, strength chevrons rising.
  warbanner: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="warbanner-bg" cx="48%" cy="44%" r="62%"><stop offset="0%" stop-color="#5a3a12"/><stop offset="100%" stop-color="#1a0e04"/></radialGradient>
      <linearGradient id="warbanner-cloth" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a1626"/><stop offset="45%" stop-color="#d23a4a"/><stop offset="100%" stop-color="#7a1220"/></linearGradient>
      <linearGradient id="warbanner-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#77839e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#warbanner-bg)"/>
    <circle cx="60" cy="40" r="27" fill="none" stroke="#ffd166" stroke-width="1" stroke-dasharray="4 6" opacity="0.35"/>
    <g stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.85">
      <path d="M22,44 L30,36 L38,44"/>
      <path d="M18,55 L29,44 L40,55"/>
    </g>
    <path d="M28,72 L78,26" stroke="#5a3a1e" stroke-width="4" stroke-linecap="round"/>
    <path d="M28,72 L78,26" stroke="#c9a06a" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(78 26) rotate(-43)">
      <path d="M0,-4.5 L13,0 L0,4.5 L-3.5,0 Z" fill="url(#warbanner-steel)" stroke="#eef3fc" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M-1,-1.6 L9,0" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>
      <path d="M-3.5,-2 L-6,0 L-3.5,2" fill="none" stroke="#c9a06a" stroke-width="1.4"/>
    </g>
    <path d="M76,28 C68,26 60,30 52,26 C54,34 52,38 58,42 C50,44 44,42 38,46 C44,50 42,56 50,56 C58,56 64,50 70,48 C76,46 78,38 76,28 Z" fill="url(#warbanner-cloth)" stroke="#ffd9d2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M76,28 C68,26 60,30 52,26 C54,34 52,38 58,42" fill="none" stroke="#ff8a96" stroke-width="1.2" opacity="0.6"/>
    <path d="M50,42 L56,36 L62,42" fill="none" stroke="#ffe9a8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="56" cy="46" r="2.2" fill="#ffe9a8" opacity="0.9"/>
    <path d="M40,64 C38,68 40,72 44,72" stroke="#ffd166" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.6"/>
    <path d="M70,30 q4,-4 2,-9" stroke="#ffd166" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <g fill="#ffd166">
      <path d="M92,34 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.9"/>
      <circle cx="34" cy="30" r="1.4" opacity="0.7"/>
      <circle cx="94" cy="56" r="1.2" opacity="0.6"/>
      <circle cx="26" cy="38" r="1" opacity="0.5"/>
    </g>
  </svg>`,
  // Echo: a struck bell with a ghost of itself and rings still travelling outward.
  echo: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="echo-bg" cx="46%" cy="44%" r="62%"><stop offset="0%" stop-color="#2a2350"/><stop offset="100%" stop-color="#0a0820"/></radialGradient>
      <linearGradient id="echo-bell" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8a5a18"/><stop offset="45%" stop-color="#f0cd78"/><stop offset="100%" stop-color="#9a6a20"/></linearGradient>
      <radialGradient id="echo-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d6bcff" stop-opacity="0.45"/><stop offset="100%" stop-color="#d6bcff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#echo-bg)"/>
    <circle cx="52" cy="42" r="25" fill="url(#echo-glow)"/>
    <g opacity="0.3" transform="translate(-12 3) scale(0.92)" fill="none" stroke="#d6bcff" stroke-width="1.6">
      <path d="M64,22 C58,22 54,27 53,34 L50,48 C49,52 52,54 56,54 H72 C76,54 79,52 78,48 L75,34 C74,27 70,22 64,22 Z"/>
      <path d="M60,16 H68 M64,16 V22"/>
      <ellipse cx="64" cy="54" rx="14" ry="3"/>
    </g>
    <path d="M60,18 H68 M64,18 V23" stroke="#b8872e" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M64,23 C58,23 54,28 53,35 L50,48 C49,52 52,55 56,55 H72 C76,55 79,52 78,48 L75,35 C74,28 70,23 64,23 Z" fill="url(#echo-bell)" stroke="#fff3cf" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M64,23 C70,23 74,28 75,35 L78,48 C79,52 76,55 72,55 H64 Z" fill="#8a5a18" opacity="0.35"/>
    <ellipse cx="64" cy="55" rx="14" ry="3.2" fill="#5a3a10" stroke="#ffe9a8" stroke-width="1.2"/>
    <circle cx="64" cy="57" r="2.6" fill="#8a5a18" stroke="#ffe9a8" stroke-width="0.8"/>
    <path d="M60,33 C62,36 63,38 63,40 a4,3.6 0 1 1 -8,0 C55,38 56,36 58,33 Z" fill="#5a3a10" opacity="0.7"/>
    <path d="M56,42 H70 M58,46 H69" stroke="#5a3a10" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
    <path d="M56,28 C53,31 52,34 52,37" stroke="#fff3cf" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.7"/>
    <g fill="none" stroke="#d6bcff" stroke-linecap="round">
      <path d="M82,32 A13,13 0 0 1 82,50" stroke-width="2.2" opacity="0.85"/>
      <path d="M87,25 A22,22 0 0 1 87,57" stroke-width="1.6" opacity="0.55"/>
      <path d="M92,18 A31,31 0 0 1 92,64" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.3"/>
    </g>
    <g fill="#d6bcff">
      <circle cx="84" cy="28" r="1.4" opacity="0.8"/>
      <circle cx="30" cy="24" r="1.4" opacity="0.7"/>
      <circle cx="36" cy="60" r="1.2" opacity="0.55"/>
      <path d="M32,40 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Wellspring: a stone well whose rope draws up a glowing mote of energy.
  wellspring: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="wellspring-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#1e4a4a"/><stop offset="100%" stop-color="#06161a"/></radialGradient>
      <linearGradient id="wellspring-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a9a8a"/><stop offset="100%" stop-color="#3a4a42"/></linearGradient>
      <linearGradient id="wellspring-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8703e"/><stop offset="100%" stop-color="#5a3418"/></linearGradient>
      <radialGradient id="wellspring-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0e4" stop-opacity="0.7"/><stop offset="100%" stop-color="#8ff0e4" stop-opacity="0"/></radialGradient>
      <linearGradient id="wellspring-energy" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#2fa8a8"/><stop offset="100%" stop-color="#eafffd"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#wellspring-bg)"/>
    <ellipse cx="60" cy="66" rx="28" ry="6" fill="#04100e" opacity="0.6"/>
    <path d="M36,48 L84,48 L79,66 C68,70 52,70 41,66 Z" fill="url(#wellspring-stone)" stroke="#b8d8c8" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="#2a3a32" stroke-width="0.9" opacity="0.6" fill="none">
      <path d="M39,54 H81"/><path d="M41,60 H79"/><path d="M43,65 H77"/>
      <path d="M48,48 V53 M62,48 V53 M74,48 V53 M54,54 V59 M68,54 V59 M58,60 V64 M70,60 V64"/>
    </g>
    <ellipse cx="60" cy="48" rx="26" ry="7" fill="#2a3a32" stroke="#c8e8d8" stroke-width="1.4"/>
    <ellipse cx="60" cy="48" rx="19" ry="4.6" fill="#0c2a2a" stroke="#4a8a80" stroke-width="1"/>
    <ellipse cx="60" cy="48" rx="13" ry="2.8" fill="#2fa8a8" opacity="0.75"/>
    <ellipse cx="60" cy="48" rx="7" ry="1.4" fill="#8ff0e4" opacity="0.8"/>
    <path d="M42,22 V46 M78,22 V46" stroke="url(#wellspring-wood)" stroke-width="4" stroke-linecap="round"/>
    <path d="M42,22 V46 M78,22 V46" stroke="#e8c48a" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
    <path d="M40,20 H80" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>
    <path d="M40,20 H80" stroke="#c98a4e" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    <circle cx="80" cy="20" r="4" fill="none" stroke="#c98a4e" stroke-width="1.6"/>
    <path d="M78,18 L84,24" stroke="#e8c48a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M60,20 V30" stroke="#d8c8a0" stroke-width="1.4"/>
    <path d="M53,30 C54,25 66,25 67,30" fill="none" stroke="#c8b890" stroke-width="1.2"/>
    <path d="M53,30 H67 L65,41 H55 Z" fill="#7a4a24" stroke="#e8c48a" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="60" cy="30" rx="7" ry="2" fill="#3a2410" stroke="#e8c48a" stroke-width="1"/>
    <path d="M54.2,34 H65.8 M55,38 H65" stroke="#c98a4e" stroke-width="1" opacity="0.7"/>
    <circle cx="60" cy="32" r="15" fill="url(#wellspring-glow)"/>
    <ellipse cx="60" cy="30" rx="5.4" ry="1.5" fill="#8ff0e4" opacity="0.9"/>
    <path d="M60,30 L64.6,25 L61.8,24.6 L63.4,20 L57.6,25 L60.4,25.6 Z" fill="url(#wellspring-energy)" stroke="#eafffd" stroke-width="0.7" stroke-linejoin="round"/>
    <path d="M60,50 C58,46 58,43 60,40" stroke="#8ff0e4" stroke-width="1.2" fill="none" stroke-dasharray="1.5 2.5" stroke-linecap="round" opacity="0.8"/>
    <g fill="#8ff0e4">
      <circle cx="40" cy="34" r="1.5" opacity="0.8"/>
      <circle cx="84" cy="40" r="1.3" opacity="0.7"/>
      <circle cx="34" cy="26" r="1.1" opacity="0.5"/>
      <path d="M84,26 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.8"/>
    </g>
    <g fill="#4a8a5a" stroke="#8fe3a0" stroke-width="0.6">
      <path d="M38,64 C34,60 34,55 37,52 C39,56 40,60 38,64 Z" opacity="0.8"/>
      <path d="M82,64 C86,60 86,55 83,52 C81,56 80,60 82,64 Z" opacity="0.8"/>
    </g>
    <path d="M46,68 q4,3 9,2 M74,68 q-4,3 -9,2" stroke="#4a8a80" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.6"/>
  </svg>`,
  // Lingering Fog: a snapped arrow sagging in frost-mist, three wisps still curling.
  lingeringfog: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="lingeringfog-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#30305a"/><stop offset="100%" stop-color="#0a0a18"/></radialGradient>
      <linearGradient id="lingeringfog-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#a87e4e"/><stop offset="100%" stop-color="#4a3018"/></linearGradient>
      <linearGradient id="lingeringfog-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#77839e"/><stop offset="55%" stop-color="#c9d3e6"/><stop offset="100%" stop-color="#eef3fc"/></linearGradient>
      <radialGradient id="lingeringfog-mist" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d6d0f0" stop-opacity="0.45"/><stop offset="100%" stop-color="#d6d0f0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#lingeringfog-bg)"/>
    <circle cx="60" cy="44" r="28" fill="url(#lingeringfog-mist)"/>
    <g fill="rgba(200,195,230,0.18)" stroke="#c8c0e8" stroke-width="1" stroke-linejoin="round">
      <path d="M18,54 C30,46 42,56 54,50 C66,44 80,54 102,46 L102,58 C80,66 66,56 54,62 C42,68 30,58 18,66 Z" opacity="0.8"/>
      <path d="M26,44 C36,38 46,46 58,41 C70,36 82,44 98,39 L98,47 C82,53 70,45 58,50 C46,55 36,47 26,53 Z" opacity="0.5"/>
    </g>
    <path d="M24,68 L56,46" stroke="#2a1c0c" stroke-width="7" stroke-linecap="round"/>
    <path d="M24,68 L56,46" stroke="url(#lingeringfog-shaft)" stroke-width="5" stroke-linecap="round"/>
    <path d="M25,66 L53,47" stroke="#e8c48a" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
    <path d="M24,68 C14,66 10,58 12,50 C20,55 25,61 27,66 Z" fill="#d8c8e8" stroke="#f0e8ff" stroke-width="1" stroke-linejoin="round"/>
    <path d="M24,68 C17,71 10,69 5,64 C12,61 19,61 26,63 Z" fill="#b8a8d8" stroke="#e8e0ff" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M21,64 L13,58 M21,61 L16,56" stroke="#f0e8ff" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    <path d="M56,46 L52,42 L58,44 L56,40 L61,44 Z" fill="#8a6a42" stroke="#c9a06a" stroke-width="0.7" stroke-linejoin="round"/>
    <g transform="translate(3 3) rotate(24 62 40)">
      <path d="M62,44 L84,32" stroke="#2a1c0c" stroke-width="6.6" stroke-linecap="round"/>
      <path d="M62,44 L84,32" stroke="url(#lingeringfog-shaft)" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M63,43 L82,33" stroke="#e8c48a" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/>
      <path d="M62,44 L58,42 L60,46 L56,47 L61,48 Z" fill="#8a6a42" stroke="#c9a06a" stroke-width="0.7" stroke-linejoin="round"/>
      <path d="M84,32 L94,28 L88,36 L82,36 Z" fill="url(#lingeringfog-steel)" stroke="#eef3fc" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M89,31 L93,29" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>
      <path d="M86,33 L88,35" stroke="#77839e" stroke-width="0.8" stroke-linecap="round"/>
    </g>
    <g fill="rgba(210,205,240,0.22)" stroke="#d8d0f0" stroke-width="1" stroke-linejoin="round">
      <path d="M30,66 C42,60 50,68 62,62 C74,56 86,64 96,60 L96,68 C86,72 74,64 62,70 C50,76 42,68 30,74 Z" opacity="0.7"/>
    </g>
    <g fill="#8a6a42" stroke="#c9a06a" stroke-width="0.5">
      <path d="M57,44 L55,41 L59,43 Z"/>
      <path d="M60,48 L61,51 L63,48 Z"/>
    </g>
    <path d="M52,48 C46,50 42,54 40,58 C46,56 50,54 54,52 Z" fill="rgba(216,208,240,0.35)" stroke="#e4dcf6" stroke-width="0.7"/>
    <g fill="none" stroke="#cbc4ea" stroke-linecap="round">
      <path d="M38,36 C34,32 36,26 42,26 C44,21 52,21 54,26" stroke-width="1.6" opacity="0.65"/>
      <path d="M72,22 C78,20 82,24 80,28 C84,30 82,36 76,35" stroke-width="1.3" opacity="0.5"/>
      <path d="M86,44 C88,46 88,50 86,52" stroke-width="1.2" opacity="0.4"/>
    </g>
    <g stroke="#bfe4ff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.85">
      <path d="M92,16 V24 M88,18 L96,22 M96,18 L88,22"/>
      <path d="M28,34 V40 M25,35.5 L31,38.5 M31,35.5 L25,38.5" opacity="0.7"/>
      <path d="M66,62 V66 M64,63 L68,65 M68,63 L64,65" opacity="0.6"/>
    </g>
    <g fill="#e4dcf6">
      <circle cx="34" cy="30" r="1.4" opacity="0.7"/>
      <circle cx="26" cy="44" r="1.1" opacity="0.5"/>
      <circle cx="70" cy="70" r="1.2" opacity="0.5"/>
    </g>
  </svg>`,
  // Hunter's Mark: a pair of antlers bound with cord, a burning prey-rune hanging between them.
  huntersmark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="huntersmark-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#4a2614"/><stop offset="100%" stop-color="#160a04"/></radialGradient>
      <linearGradient id="huntersmark-antler" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#7a6440"/><stop offset="55%" stop-color="#d8c8a0"/><stop offset="100%" stop-color="#f0e2c4"/></linearGradient>
      <radialGradient id="huntersmark-rune" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4"/><stop offset="50%" stop-color="#ffb040"/><stop offset="100%" stop-color="#e5384d"/></radialGradient>
      <radialGradient id="huntersmark-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff9a4a" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#huntersmark-bg)"/>
    <circle cx="60" cy="30" r="22" fill="url(#huntersmark-glow)"/>
    <g fill="none" stroke-linecap="round">
      <g stroke="#4a3a20" stroke-width="6">
        <path d="M53,60 C47,52 42,44 36,32"/>
        <path d="M46,49 C40,46 34,44 27,44"/>
        <path d="M41,41 C36,35 34,29 35,22"/>
        <path d="M67,60 C73,52 78,44 84,32"/>
        <path d="M74,49 C80,46 86,44 93,44"/>
        <path d="M79,41 C84,35 86,29 85,22"/>
      </g>
      <g stroke="url(#huntersmark-antler)" stroke-width="3.4">
        <path d="M53,60 C47,52 42,44 36,32"/>
        <path d="M46,49 C40,46 34,44 27,44"/>
        <path d="M41,41 C36,35 34,29 35,22"/>
        <path d="M67,60 C73,52 78,44 84,32"/>
        <path d="M74,49 C80,46 86,44 93,44"/>
        <path d="M79,41 C84,35 86,29 85,22"/>
      </g>
      <g stroke="#fff8e0" stroke-width="1" opacity="0.6">
        <path d="M52,57 C47,50 43,43 38,33"/>
        <path d="M68,57 C73,50 77,43 82,33"/>
      </g>
    </g>
    <g fill="#f0e2c4" stroke="#5a4a2a" stroke-width="0.7">
      <path d="M36,32 L32,29 L38,28 Z"/>
      <path d="M27,44 L23,42 L28,41 Z"/>
      <path d="M35,22 L33,18 L38,20 Z"/>
      <path d="M84,32 L88,29 L82,28 Z"/>
      <path d="M93,44 L97,42 L92,41 Z"/>
      <path d="M85,22 L87,18 L82,20 Z"/>
    </g>
    <g>
      <rect x="54" y="57" width="12" height="6" rx="2.5" fill="#5a3a1e" stroke="#c99a6a" stroke-width="0.9"/>
      <path d="M56,58 L64,62 M64,58 L56,62" stroke="#e8c89a" stroke-width="1" opacity="0.8"/>
      <path d="M58,63 C57,66 54,68 50,68" fill="none" stroke="#c99a6a" stroke-width="1.1"/>
      <path d="M58,63 C59,66 62,68 66,68" fill="none" stroke="#c99a6a" stroke-width="1.1"/>
      <g transform="translate(50 69) rotate(-12)">
        <rect x="-4" y="-5" width="8" height="10" rx="1.5" fill="#e8d8b8" stroke="#8a6a42" stroke-width="0.7"/>
        <circle cx="0" cy="0" r="1.8" fill="#c94044"/>
      </g>
      <g transform="translate(66 69) rotate(12)">
        <rect x="-4" y="-5" width="8" height="10" rx="1.5" fill="#e8d8b8" stroke="#8a6a42" stroke-width="0.7"/>
        <path d="M0,-2 L1.5,0.5 L0,3 L-1.5,0.5 Z" fill="#c94044"/>
      </g>
    </g>
    <circle cx="60" cy="30" r="12.5" fill="none" stroke="#ffb040" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"/>
    <circle cx="60" cy="30" r="9" fill="rgba(255,150,60,0.12)" stroke="#ffd166" stroke-width="0.8"/>
    <path d="M55,25 H65 L60,36 Z" fill="url(#huntersmark-rune)" stroke="#fff3c4" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M60,25 L58.5,30 L60.5,31.5 L59,36" fill="none" stroke="#7a1a24" stroke-width="1" stroke-linejoin="round"/>
    <g fill="#ffb040">
      <circle cx="60" cy="14" r="1.4" opacity="0.9"/>
      <circle cx="60" cy="46" r="1.2" opacity="0.7"/>
      <circle cx="30" cy="24" r="1.2" opacity="0.6"/>
      <circle cx="90" cy="52" r="1.1" opacity="0.5"/>
    </g>
  </svg>`,
  // Rampart Rite: a crenellated rampart raised out of a rune circle under a ward dome.
  rampartrite: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="rampartrite-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#1e4a3a"/><stop offset="100%" stop-color="#06140c"/></radialGradient>
      <linearGradient id="rampartrite-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8b8a0"/><stop offset="100%" stop-color="#4a5a48"/></linearGradient>
      <linearGradient id="rampartrite-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eafff0" stop-opacity="0.5"/><stop offset="100%" stop-color="#8fe3a0" stop-opacity="0.08"/></linearGradient>
      <radialGradient id="rampartrite-glow" cx="50%" cy="60%" r="55%"><stop offset="0%" stop-color="#8fe3a0" stop-opacity="0.5"/><stop offset="100%" stop-color="#8fe3a0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#rampartrite-bg)"/>
    <circle cx="60" cy="46" r="26" fill="url(#rampartrite-glow)"/>
    <ellipse cx="60" cy="60" rx="30" ry="8" fill="#16281e" stroke="#5a8a6a" stroke-width="1.2"/>
    <ellipse cx="60" cy="60" rx="23" ry="5.6" fill="none" stroke="#8fe3a0" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.8"/>
    <ellipse cx="60" cy="60" rx="15" ry="3.4" fill="none" stroke="#d2ffd9" stroke-width="0.9" opacity="0.5"/>
    <path d="M42,58 V32 H48 V40 H57 V32 H63 V40 H72 V32 H78 V58 Z" fill="url(#rampartrite-stone)" stroke="#d8e8cc" stroke-width="1.3" stroke-linejoin="round"/>
    <g stroke="#2a3a2e" stroke-width="0.8" opacity="0.6" fill="none">
      <path d="M44,48 H76 M44,53 H76"/>
      <path d="M54,32 V39 M66,32 V39 M48,40 V47 M72,40 V47 M52,48 V52 M68,48 V52"/>
    </g>
    <path d="M56,58 V50 A4,4 0 0 1 64,50 V58 Z" fill="#0c1a12" stroke="#8fe3a0" stroke-width="1"/>
    <path d="M60,50 V55 M58,52 H62" stroke="#8fe3a0" stroke-width="1" opacity="0.8"/>
    <path d="M34,54 A26,24 0 0 1 86,54" fill="url(#rampartrite-ward)" stroke="#b6ffd0" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.85"/>
    <path d="M40,50 A20,19 0 0 1 80,50" fill="none" stroke="#eafff0" stroke-width="0.8" opacity="0.4"/>
    <g>
      <circle cx="30" cy="44" r="5" fill="rgba(140,255,180,0.16)" stroke="#8fe3a0" stroke-width="1"/>
      <path d="M30,41 L32.5,44 L30,47 L27.5,44 Z" fill="#d2ffd9"/>
      <circle cx="90" cy="44" r="5" fill="rgba(140,255,180,0.16)" stroke="#8fe3a0" stroke-width="1"/>
      <path d="M90,41 L92.5,44 L90,47 L87.5,44 Z" fill="#d2ffd9"/>
    </g>
    <g fill="#b6ffd0">
      <circle cx="38" cy="30" r="1.4" opacity="0.8"/>
      <circle cx="82" cy="28" r="1.2" opacity="0.7"/>
      <circle cx="60" cy="18" r="1.1" opacity="0.5"/>
      <path d="M70,20 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.8"/>
    </g>
    <path d="M22,64 q6,-3 10,1 M88,64 q-6,-3 -10,1" stroke="#4a8a5a" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.6"/>
  </svg>`,
  // Shared Pyre: one pyre flame splitting in two - a gold tongue lunging outward
  // while a crimson tongue curls back around a small burning heart - the burn it
  // shares with its owner, three embers falling for its three ticks.
  sharedpyre: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="sharedpyre-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#4a1a14"/><stop offset="100%" stop-color="#140604"/></radialGradient>
      <radialGradient id="sharedpyre-glow" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#ffb066" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
      <linearGradient id="sharedpyre-gold" x1="0" y1="1" x2="0.6" y2="0"><stop offset="0%" stop-color="#d92a3e"/><stop offset="45%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ffe9a8"/></linearGradient>
      <linearGradient id="sharedpyre-blood" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#6a0a1a"/><stop offset="55%" stop-color="#c81e3c"/><stop offset="100%" stop-color="#ff9aa6"/></linearGradient>
      <linearGradient id="sharedpyre-log" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6a4028"/><stop offset="100%" stop-color="#2a140c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#sharedpyre-bg)"/>
    <circle cx="60" cy="48" r="27" fill="url(#sharedpyre-glow)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#ffb066" stroke-width="1" stroke-dasharray="2 6" opacity="0.35"/>
    <path d="M60,56 C47,53 42,44 45,36 C47,31 45,27 42,21 C48,25 51,26 53,29 C54,23 57,19 61,13 C61,21 66,25 69,31 C73,39 71,50 60,56 Z" fill="#5a0c1a"/>
    <path d="M60,54 C50,51 46,44 48,37 C50,33 49,29 47,24 C52,27 54,28 55,31 C56,26 58,23 61,18 C61,24 65,28 67,33 C70,40 68,48 60,54 Z" fill="#a3142a"/>
    <path d="M60,52 C53,49 50,44 52,38 C53,35 52,31 51,27 C55,30 56,30 57,33 C58,29 60,26 62,22 C62,27 65,30 66,34 C68,40 67,47 60,52 Z" fill="#ff8a3d"/>
    <path d="M60,50 C55,47 54,43 55,39 C56,36 55,34 55,31 C58,33 59,34 59,36 C60,33 61,31 62,28 C62,32 64,34 65,37 C66,42 65,47 60,50 Z" fill="#ffe9a8"/>
    <path d="M60,48 C58,46 57,43 57,40 C58,38 58,37 58,35 C59,37 60,38 60,39 C61,38 61,36 61,34 C62,36 63,38 63,40 C63,43 62,45 60,48 Z" fill="#fff7dc"/>
    <path d="M47,34 C46,30 44,27 43,23 C46,26 48,27 49,30 Z" fill="#d92a3e"/>
    <path d="M47,31 C46.5,28 45.5,26 45,24 C46.5,26 47.5,27 48,29 Z" fill="#ff8a3d"/>
    <path d="M52,56 C50,52 51,49 54,47 C53,50 54,53 56,55 Z" fill="#c81e3c" opacity="0.9"/>
    <path d="M68,56 C70,52 69,49 66,47 C67,50 66,53 64,55 Z" fill="#ffb066" opacity="0.9"/>
    <g transform="translate(60 51.5)">
      <circle r="8" fill="#24060c" opacity="0.65"/>
      <path d="M0,6 C-5,2.6 -7.5,0.2 -7.5,-2.4 C-7.5,-4.6 -5.9,-6 -4,-6 C-2.4,-6 -1,-5.1 0,-3.8 C1,-5.1 2.4,-6 4,-6 C5.9,-6 7.5,-4.6 7.5,-2.4 C7.5,0.2 5,2.6 0,6 Z" fill="#ff5a6a" stroke="#ffe3e6" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M-3.6,-3.2 C-4.8,-2.2 -4.8,-0.8 -4,0.2" stroke="#ffd0d6" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M0,-3.8 L-0.8,-0.6 L1,0.4 L-0.6,3.4" fill="none" stroke="#8a1024" stroke-width="0.9" stroke-linejoin="round" opacity="0.8"/>
    </g>
    <g stroke-linecap="round">
      <path d="M40,67 L82,61" stroke="#2a140c" stroke-width="8"/>
      <path d="M40,67 L82,61" stroke="url(#sharedpyre-log)" stroke-width="6.4"/>
      <path d="M44,61 L86,67" stroke="#2a140c" stroke-width="7"/>
      <path d="M44,61 L86,67" stroke="url(#sharedpyre-log)" stroke-width="5.4"/>
      <path d="M38,64 H84" stroke="#1c0c06" stroke-width="6"/>
      <path d="M38,64 H84" stroke="#4a2a18" stroke-width="4.6"/>
    </g>
    <g stroke="#ff8a3d" stroke-width="1" stroke-linecap="round" opacity="0.8">
      <path d="M52,65 L56,63 M68,65 L72,63 M78,62 L81,61"/>
    </g>
    <g fill="#ffd166" stroke="#ffe9a8" stroke-width="0.4">
      <path d="M88,35 C88.8,36.6 89.2,37.4 89.2,38.2 a1.4,1.2 0 1 1 -2.8,0 C86.8,37.4 87.2,36.6 88,35 Z"/>
      <path d="M92,27 C92.8,28.6 93.2,29.4 93.2,30.2 a1.4,1.2 0 1 1 -2.8,0 C90.8,29.4 91.2,28.6 92,27 Z" opacity="0.85"/>
      <path d="M86,19 C86.7,20.4 87,21.1 87,21.8 a1.2,1 0 1 1 -2.4,0 C84.8,21.1 85.1,20.4 86,19 Z" opacity="0.7"/>
    </g>
    <path d="M44,17 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffd166" opacity="0.8"/>
    <circle cx="30" cy="18" r="1.1" fill="#e5384d" opacity="0.6"/>
    <circle cx="24" cy="56" r="1.2" fill="#ffd166" opacity="0.5"/>
  </svg>`,
  // Time Bomb: an iron bomb whose face is a brass clock dial with three lit pips
  // for its three-round countdown, a burning fuse, and hot cracks already
  // splitting the casing from the pressure of the coming blast.
  timebomb: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="timebomb-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#242a4a"/><stop offset="100%" stop-color="#080a16"/></radialGradient>
      <radialGradient id="timebomb-glow" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#ff8a3d" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
      <radialGradient id="timebomb-iron" cx="38%" cy="32%" r="75%"><stop offset="0%" stop-color="#55627d"/><stop offset="55%" stop-color="#2a3244"/><stop offset="100%" stop-color="#10141f"/></radialGradient>
      <linearGradient id="timebomb-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f0d088"/><stop offset="55%" stop-color="#c9973a"/><stop offset="100%" stop-color="#7a5420"/></linearGradient>
      <linearGradient id="timebomb-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#d92a3e"/><stop offset="55%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ffe9a8"/></linearGradient>
      <linearGradient id="timebomb-fuse" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#4a3018"/><stop offset="100%" stop-color="#a87e4e"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#timebomb-bg)"/>
    <circle cx="60" cy="44" r="28" fill="url(#timebomb-glow)"/>
    <circle cx="60" cy="44" r="30" fill="none" stroke="#ffb066" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.4"/>
    <ellipse cx="57" cy="69" rx="22" ry="4" fill="#04060c" opacity="0.75"/>
    <circle cx="57" cy="48" r="22" fill="url(#timebomb-iron)" stroke="#8d9bb4" stroke-width="1.5"/>
    <path d="M40,38 A22,22 0 0 1 67,27" fill="none" stroke="#c9d3e6" stroke-width="1.3" opacity="0.5"/>
    <path d="M70,65 A22,22 0 0 0 77,56" fill="none" stroke="#04060c" stroke-width="1.6" opacity="0.6"/>
    <g fill="#8d9bb4">
      <circle cx="43" cy="38" r="1.2" opacity="0.85"/>
      <circle cx="71" cy="41" r="1.2" opacity="0.85"/>
      <circle cx="69" cy="60" r="1.2" opacity="0.75"/>
      <circle cx="45" cy="60" r="1.2" opacity="0.75"/>
      <circle cx="57" cy="69" r="1" opacity="0.6"/>
    </g>
    <path d="M48,28 H66 L63,21 H51 Z" fill="url(#timebomb-brass)" stroke="#ffe9a8" stroke-width="1" stroke-linejoin="round"/>
    <path d="M51,21 H63 L62,17.5 H52 Z" fill="#8a6438" stroke="#e8c48a" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M57,17.5 C57,11.5 62,12 65,8.5 C67,6.2 71,5.4 75,7" stroke="#2a1c0c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M57,17.5 C57,11.5 62,12 65,8.5 C67,6.2 71,5.4 75,7" stroke="url(#timebomb-fuse)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M58,16 C58.6,11.8 62.6,11.6 65.6,8.6" stroke="#e8c48a" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(77 6)">
      <circle r="8" fill="#ffb066" opacity="0.16"/>
      <path d="M0,6 C-4,2.6 -3.4,-1.4 0,-6 C1,-2.6 3.4,-1 2.4,1.6 C4.6,0.4 4.6,-1.6 3.4,-2.8 C6.6,0 5.6,4.4 0,6 Z" fill="url(#timebomb-flame)" stroke="#ffe9a8" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M0,3.6 C-1.8,1.6 -1.4,-0.4 0,-2.6 C0.6,-0.4 1.8,0.4 1.2,2 C2.2,1.2 2.2,0 1.6,-0.6 C3.2,0.8 2.6,2.8 0,3.6 Z" fill="#fff3c4" opacity="0.9"/>
    </g>
    <circle cx="57" cy="51" r="9.8" fill="url(#timebomb-brass)" stroke="#ffe9a8" stroke-width="0.8"/>
    <circle cx="57" cy="51" r="7.8" fill="#e8d8b4" stroke="#7a5420" stroke-width="0.7"/>
    <circle cx="57" cy="51" r="6.4" fill="none" stroke="#c9b48a" stroke-width="0.5"/>
    <g stroke="#8a6438" stroke-width="0.8" stroke-linecap="round">
      <path d="M57,43.6 V44.8"/><path d="M64,51 H62.8"/><path d="M57,58.4 V57.2"/><path d="M50,51 H51.2"/>
    </g>
    <path d="M57,51 V45.6" stroke="#2a2018" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M57,51 L61.6,51" stroke="#2a2018" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M57,51 L54,54.2" stroke="#c81e3c" stroke-width="0.8" stroke-linecap="round"/>
    <circle cx="57" cy="51" r="1.3" fill="#c9973a" stroke="#7a5420" stroke-width="0.5"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M48,59 L44,56 L45,51 L41,48" stroke="#1a0c08" stroke-width="3"/>
      <path d="M44,56 L40,57" stroke="#1a0c08" stroke-width="2.2"/>
      <path d="M45,51 L41,50" stroke="#1a0c08" stroke-width="2"/>
      <path d="M66,58 L70,61 L69,66" stroke="#1a0c08" stroke-width="2.8"/>
      <path d="M70,61 L75,60" stroke="#1a0c08" stroke-width="2.2"/>
      <path d="M66,58 L63,62" stroke="#1a0c08" stroke-width="2"/>
      <path d="M48,59 L44,56 L45,51 L41,48" stroke="#ff6a2a" stroke-width="1.8"/>
      <path d="M44,56 L40,57" stroke="#ff6a2a" stroke-width="1.3"/>
      <path d="M45,51 L41,50" stroke="#ff6a2a" stroke-width="1.1"/>
      <path d="M66,58 L70,61 L69,66" stroke="#ff6a2a" stroke-width="1.7"/>
      <path d="M70,61 L75,60" stroke="#ff6a2a" stroke-width="1.3"/>
      <path d="M66,58 L63,62" stroke="#ff6a2a" stroke-width="1.1"/>
      <path d="M48,59 L44,56 L45,51 L41,48" stroke="#ffe9a8" stroke-width="0.6"/>
      <path d="M66,58 L70,61 L69,66" stroke="#ffe9a8" stroke-width="0.55"/>
    </g>
    <g fill="#ffb066" stroke="#ffe9a8" stroke-width="0.5" stroke-linejoin="round">
      <path d="M34,58 L37,56.4 L38.4,59 L35.6,60.8 Z" opacity="0.9"/>
      <path d="M82,58 L84.6,56.4 L85.6,58.8 L83.2,60.4 Z" opacity="0.8"/>
      <path d="M69,42 L71,41 L71.6,42.8 L69.8,43.6 Z" opacity="0.7"/>
    </g>
    <g fill="#ffd166">
      <circle cx="33" cy="20" r="1.4" opacity="0.8"/>
      <circle cx="88" cy="18" r="1.2" opacity="0.65"/>
      <circle cx="90" cy="62" r="1.1" opacity="0.5"/>
      <path d="M30,34 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.65"/>
    </g>
    <path d="M86,30 q4,-3 3,-8" stroke="#ffb066" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
};
