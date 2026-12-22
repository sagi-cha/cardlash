import type { CardId } from '../../shared/types';

/** Hand-crafted attack icons for the classic set. */
export const CLASSIC_ATTACK_ART: Partial<Record<CardId, string>> = {
  // Strike: a knotted war club mid-swing, studs and grip wraps catching the
  // light, a burst of impact and flying wood chips where it lands.
  strike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="strike-wood" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#3a2414"/><stop offset="55%" stop-color="#8a5a30"/><stop offset="100%" stop-color="#c08c4e"/></linearGradient>
      <radialGradient id="strike-hit" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.95"/><stop offset="100%" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,80,0.26)"/>
    <circle cx="78" cy="25" r="20" fill="url(#strike-hit)"/>
    <path d="M20,64 Q36,58 46,46" stroke="#ffe3c4" stroke-width="2" fill="none" stroke-dasharray="3 5" stroke-linecap="round" opacity="0.6"/>
    <path d="M14,56 Q28,50 36,38" stroke="#ffe3c4" stroke-width="1.4" fill="none" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.4"/>
    <g transform="translate(60 42) rotate(38)">
      <rect x="-4" y="-6" width="8" height="34" rx="3.5" fill="url(#strike-wood)" stroke="#d6a86a" stroke-width="1"/>
      <path d="M-11,-6 C-16,-12 -16,-25 -8,-31 C-2,-36 8,-35 13,-28 C18,-22 17,-10 10,-6 Z" fill="url(#strike-wood)" stroke="#e0b078" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-11,-6 C-16,-12 -16,-25 -8,-31 C-4,-34 1,-35 5,-33 C0,-30 -4,-26 -5,-20 C-6,-14 -5,-9 -3,-6 Z" fill="#3a2414" opacity="0.35"/>
      <path d="M-8,-12 C-11,-18 -9,-25 -3,-29" stroke="#f0c890" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>
      <ellipse cx="1" cy="-22" rx="7.5" ry="2.2" transform="rotate(-28 1 -22)" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7"/>
      <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6">
        <circle cx="-5" cy="-17" r="1.6"/><circle cx="4" cy="-26" r="1.5"/><circle cx="8" cy="-14" r="1.4"/><circle cx="4" cy="-8" r="1.3"/>
      </g>
      <path d="M-12,-20 l-3,-2 M13,-20 l3,-2 M-10,-27 l-2,-3" stroke="#e0b078" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
      <g stroke="#3a2414" stroke-width="1.2" opacity="0.8">
        <path d="M-3.6,0 H3.6"/><path d="M-3.6,5 H3.6"/><path d="M-3.6,10 H3.6"/>
      </g>
      <circle cx="0" cy="29" r="2.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
    </g>
    <polygon points="79,17 82,23 88,24 83,28 84,34 79,30 74,34 75,28 70,24 76,23" fill="#fff3c4" stroke="#ffd166" stroke-width="0.8"/>
    <g transform="translate(79 24)" stroke="#ffe9a8" stroke-linecap="round" fill="none">
      <g stroke-width="2.2" opacity="0.95"><path d="M0,-11 L0,-17"/><path d="M9,-6 L14,-11"/><path d="M11,3 L17,4"/><path d="M-3,-13 L-5,-18"/></g>
      <g stroke-width="1.4" opacity="0.55"><path d="M5,10 L8,14"/><path d="M-10,5 L-15,8"/><path d="M-9,-7 L-14,-10"/></g>
    </g>
    <g fill="#c08c4e" stroke="#e0b078" stroke-width="0.5">
      <polygon points="88,38 92,35 91,40"/>
      <polygon points="92,22 97,20 95,25"/>
      <polygon points="70,12 74,9 75,14"/>
    </g>
    <circle cx="34" cy="26" r="1.8" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="26" cy="38" r="1.3" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Sunder: a great helm split open by the blow, its visor glowing red-hot
  // along the jagged seam, a rivet and a shard knocked loose.
  sunder: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="sunder-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef3fc"/><stop offset="45%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#4a5570"/></linearGradient>
      <linearGradient id="sunder-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#55627d"/><stop offset="100%" stop-color="#2e3850"/></linearGradient>
      <radialGradient id="sunder-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.95"/><stop offset="50%" stop-color="#ff8a3d" stop-opacity="0.55"/><stop offset="100%" stop-color="#ff3d3d" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.28)"/>
    <path d="M38,46 C36,26 46,13 58,13 C72,13 82,26 80,46 L78,58 C74,66 44,66 40,58 Z" fill="url(#sunder-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
    <path d="M58,13 C72,13 82,26 80,46 L78,58 C74,66 58,68 58,68 Z" fill="url(#sunder-dark)" opacity="0.55"/>
    <path d="M40,34 H78" stroke="#2e3850" stroke-width="2.4" opacity="0.8"/>
    <path d="M42,41 H76" stroke="#1e2638" stroke-width="5"/>
    <path d="M44,41 H72" stroke="#ff8a3d" stroke-width="1.6" opacity="0.9"/>
    <g fill="#1e2638" opacity="0.75"><circle cx="66" cy="51" r="1.5"/><circle cx="70" cy="55" r="1.5"/><circle cx="65" cy="58" r="1.5"/></g>
    <path d="M42,21 C48,16 53,14 57,14" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>
    <g fill="#c7d2e8" stroke="#2e3850" stroke-width="0.6"><circle cx="43" cy="31" r="1.3"/><circle cx="75" cy="31" r="1.3"/><circle cx="44" cy="56" r="1.3"/><circle cx="74" cy="56" r="1.3"/></g>
    <circle cx="54" cy="40" r="14" fill="url(#sunder-glow)" opacity="0.7"/>
    <path d="M57,12 L50,24 L57,31 L49,39 L56,47 L50,57 L54,67" fill="none" stroke="#1a1420" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M57,12 L50,24 L57,31 L49,39 L56,47 L50,57 L54,67" fill="none" stroke="#ffb347" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>
    <g transform="translate(88 60) rotate(24)">
      <path d="M-8,-3 C-2,-7 5,-6 8,-1 L5,6 C0,8 -5,7 -7,3 Z" fill="url(#sunder-steel)" stroke="#eef3fc" stroke-width="1"/>
      <path d="M-8,-3 C-2,-7 5,-6 8,-1" fill="none" stroke="#ff8a3d" stroke-width="1" opacity="0.8"/>
      <circle cx="0" cy="2" r="1.2" fill="#2e3850"/>
    </g>
    <g transform="translate(57 10)" stroke="#ffe9a8" stroke-linecap="round" fill="none">
      <g stroke-width="1.8" opacity="0.9"><path d="M0,0 L-3,-7"/><path d="M0,0 L6,-5"/><path d="M0,0 L-9,2"/></g>
    </g>
    <circle cx="34" cy="22" r="1.6" fill="#ffd166" opacity="0.7"/>
    <circle cx="90" cy="30" r="1.2" fill="#ffd166" opacity="0.5"/>
  </svg>`,
  // Cleave: a saber sweeping clean through a rune ward, the upper half of the
  // pane sliding away along the cut with shards and a trail of light.
  cleave: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="cleave-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="50%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="cleave-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="50%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#c99a3a"/></linearGradient>
      <linearGradient id="cleave-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(190,240,255,0.5)"/><stop offset="100%" stop-color="rgba(90,160,230,0.2)"/></linearGradient>
      <clipPath id="cleave-top"><polygon points="0,0 120,0 120,1.2 0,82.3"/></clipPath>
      <clipPath id="cleave-bottom"><polygon points="0,82.3 120,1.2 120,80 0,80"/></clipPath>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,90,0.24)"/>
    <g clip-path="url(#cleave-bottom)">
      <polygon points="68,17 84,27 84,45 68,55 52,45 52,27" fill="url(#cleave-ward)" stroke="#bfe4ff" stroke-width="1.8"/>
      <polygon points="68,23 78,29 78,43 68,49 58,43 58,29" fill="none" stroke="#9fe8ff" stroke-width="1" opacity="0.6"/>
      <g stroke="#bfe4ff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
        <path d="M65,31 L71,35 L65,41 M71,31 L65,35"/>
      </g>
    </g>
    <g clip-path="url(#cleave-top)">
      <g transform="translate(-10 -14) rotate(-12 68 36)">
        <polygon points="68,17 84,27 84,45 68,55 52,45 52,27" fill="url(#cleave-ward)" stroke="#bfe4ff" stroke-width="1.8"/>
        <polygon points="68,23 78,29 78,43 68,49 58,43 58,29" fill="none" stroke="#9fe8ff" stroke-width="1" opacity="0.6"/>
        <g stroke="#bfe4ff" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
          <path d="M65,31 L71,35 L65,41 M71,31 L65,35"/>
        </g>
      </g>
    </g>
    <path d="M100,16 C76,26 50,42 28,58 L32,66 C56,50 82,34 100,16 Z" fill="url(#cleave-steel)" stroke="#fff6e8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M32,64 C58,48 82,32 98,17" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
    <path d="M96,20 C74,30 52,44 30,60" fill="none" stroke="#8d9bb4" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
    <ellipse cx="27" cy="63" rx="9" ry="3.4" transform="rotate(-42 27 63)" fill="url(#cleave-gold)" stroke="#fff3cf" stroke-width="0.9"/>
    <g transform="rotate(-42 18 70)">
      <rect x="10" y="67" width="15" height="6" rx="2.6" fill="#3a2414" stroke="#8a5a30" stroke-width="0.8"/>
      <path d="M13,68.5 H22 M13,70.5 H22 M13,72 H22" stroke="#8a5a30" stroke-width="1" opacity="0.8"/>
    </g>
    <circle cx="9" cy="76" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M6,78 C2,74 0,72 -2,72" stroke="#c94050" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.9"/>
    <g fill="#bfe4ff" stroke="#eaffff" stroke-width="0.4">
      <polygon points="58,44 63,42 61,48"/>
      <polygon points="70,28 75,25 74,31"/>
      <polygon points="48,36 51,32 53,37"/>
      <polygon points="80,40 86,38 83,44"/>
      <polygon points="64,52 68,50 67,55"/>
    </g>
    <path d="M40,60 C60,46 80,32 94,22" stroke="#ffffff" stroke-width="1" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.55"/>
    <circle cx="88" cy="58" r="1.8" fill="#bfe4ff" opacity="0.7"/>
    <circle cx="30" cy="26" r="1.4" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="98" cy="40" r="1.2" fill="#bfe4ff" opacity="0.5"/>
  </svg>`,
  // Executioner: the weighted blade of a guillotine caught mid-fall between
  // its posts, its edge bright over a notched block already glowing red.
  executioner: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="executioner-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#6b1a24"/><stop offset="100%" stop-color="#1c080e"/></radialGradient>
      <linearGradient id="executioner-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a30"/><stop offset="50%" stop-color="#5a3a24"/><stop offset="100%" stop-color="#3a2214"/></linearGradient>
      <linearGradient id="executioner-blade" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="45%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#4a5570"/></linearGradient>
      <linearGradient id="executioner-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#9fe8ff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#executioner-bg)"/>
    <g fill="url(#executioner-wood)" stroke="#a86a3a" stroke-width="1.2">
      <rect x="30" y="12" width="7" height="56" rx="2"/>
      <rect x="86" y="12" width="7" height="56" rx="2"/>
      <rect x="26" y="8" width="71" height="7" rx="2.5"/>
      <path d="M33,19 L26,15 L33,15 Z"/>
      <path d="M90,19 L97,15 L90,15 Z"/>
    </g>
    <g fill="#3a2214" opacity="0.8">
      <rect x="30" y="30" width="7" height="2.2"/><rect x="30" y="46" width="7" height="2.2"/>
      <rect x="86" y="26" width="7" height="2.2"/><rect x="86" y="52" width="7" height="2.2"/>
    </g>
    <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.5">
      <circle cx="33.5" cy="10.5" r="1.4"/><circle cx="89.5" cy="10.5" r="1.4"/>
    </g>
    <path d="M61,15 V20" stroke="#d6a86a" stroke-width="1.6"/>
    <circle cx="61" cy="15" r="2" fill="none" stroke="#e5bf62" stroke-width="1.3"/>
    <g transform="rotate(-7 60 40)">
      <path d="M44,21 H76 V37 L52,52 H44 Z" fill="url(#executioner-blade)" stroke="#eef3fc" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M44,21 H76 V26 H44 Z" fill="#55627d" opacity="0.7"/>
      <rect x="44" y="21" width="32" height="4" fill="#3a445c" stroke="#8fa0c0" stroke-width="0.6"/>
      <g fill="#c7d2e8" stroke="#2e3850" stroke-width="0.4"><circle cx="49" cy="23" r="1"/><circle cx="56" cy="23" r="1"/><circle cx="63" cy="23" r="1"/><circle cx="70" cy="23" r="1"/></g>
      <path d="M76,37 L52,52 L50,48 L74,32 Z" fill="url(#executioner-edge)" opacity="0.95"/>
      <path d="M52,51 L76,37" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
      <path d="M48,32 L72,32" stroke="#ffffff" stroke-width="1.2" opacity="0.4"/>
      <path d="M49,30 L54,30" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
    </g>
    <path d="M50,14 L46,20 M70,14 L74,20" stroke="#ffb199" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
    <g>
      <rect x="38" y="64" width="46" height="7" rx="2" fill="url(#executioner-wood)" stroke="#a86a3a" stroke-width="1.2"/>
      <ellipse cx="61" cy="67.5" rx="8" ry="2.6" fill="#1a0a10"/>
      <ellipse cx="61" cy="67.5" rx="5.5" ry="1.8" fill="#ff3d3d" opacity="0.35"/>
      <path d="M46,66 H54 M68,66 H76" stroke="#3a2214" stroke-width="1.2" opacity="0.6"/>
    </g>
    <ellipse cx="61" cy="61" rx="18" ry="4" fill="#ff3d3d" opacity="0.16"/>
    <path d="M54,60 H68" stroke="#ff6b6b" stroke-width="1.4" opacity="0.75" stroke-linecap="round"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M72,60 C74,63 75,65 75,66.5 a3,2.6 0 1 1 -6,0 C69,65 70,63 72,60 Z"/>
      <circle cx="46" cy="60" r="1.4"/>
    </g>
    <g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round" opacity="0.7">
      <path d="M92,30 L98,26"/><path d="M94,42 L100,42"/><path d="M90,54 L96,58"/>
    </g>
    <circle cx="30" cy="36" r="1.5" fill="#ff9aa6" opacity="0.6"/>
    <circle cx="100" cy="18" r="1.2" fill="#ff9aa6" opacity="0.5"/>
  </svg>`,
  // Flurry: two throwing stars crossing the frame, each with its own trail and
  // a spark of impact - one card, two quick hits.
  flurry: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="flurry-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#5a6a84"/></linearGradient>
      <linearGradient id="flurry-trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffe3c4" stop-opacity="0"/><stop offset="100%" stop-color="#ffe3c4" stop-opacity="0.7"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,90,0.26)"/>
    <path d="M14,62 Q28,62 40,50" fill="none" stroke="url(#flurry-trail)" stroke-width="3" stroke-linecap="round"/>
    <path d="M40,72 Q54,68 64,58" fill="none" stroke="url(#flurry-trail)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M18,52 Q30,46 40,34" fill="none" stroke="#ffe9a8" stroke-width="1.2" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.45"/>
    <g transform="translate(48 30) rotate(22) scale(1.35)">
      <path d="M0,-16 C1.5,-6 5,-2 16,0 C5,2 1.5,6 0,16 C-1.5,6 -5,2 -16,0 C-5,-2 -1.5,-6 0,-16 Z" fill="url(#flurry-steel)" stroke="#f4f8ff" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="4.2" fill="#241a12" stroke="#e5bf62" stroke-width="1"/>
      <path d="M0,-13 C1,-5 3,-3 8,-1" stroke="#ffffff" stroke-width="0.9" fill="none" opacity="0.85"/>
      <path d="M-4,-5 L-1,-1" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g transform="translate(82 54) rotate(-16) scale(0.95)">
      <path d="M0,-16 C1.5,-6 5,-2 16,0 C5,2 1.5,6 0,16 C-1.5,6 -5,2 -16,0 C-5,-2 -1.5,-6 0,-16 Z" fill="url(#flurry-steel)" stroke="#f4f8ff" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="4.2" fill="#241a12" stroke="#e5bf62" stroke-width="1"/>
      <path d="M0,-13 C1,-5 3,-3 8,-1" stroke="#ffffff" stroke-width="0.9" fill="none" opacity="0.85"/>
    </g>
    <g transform="translate(72 12)" stroke="#fff3c4" stroke-width="1.6" stroke-linecap="round">
      <path d="M0,0 L-5,-3"/><path d="M0,0 L0,-6"/><path d="M0,0 L5,2"/>
    </g>
    <polygon points="72,7 74,12 79,13 75,16 76,21 72,18 68,21 69,16 65,13 70,12" fill="#fff3c4" opacity="0.95"/>
    <g transform="translate(100 36)" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round">
      <path d="M0,0 L-4,-3"/><path d="M0,0 L0,-5"/><path d="M0,0 L4,2"/>
    </g>
    <circle cx="100" cy="36" r="2.2" fill="#fff3c4"/>
    <path d="M30,20 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="24" cy="40" r="1.2" fill="#ffe9a8" opacity="0.5"/>
    <polygon points="90,66 94,63 93,68" fill="#c7d2e8" opacity="0.8"/>
    <polygon points="34,16 37,13 38,17" fill="#c7d2e8" opacity="0.7"/>
  </svg>`,
  // Lunge: a long spear driven forward at full stretch while the wielder's own
  // buckler breaks apart behind it - all-in damage, and the guard left open.
  lunge: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="lunge-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#5a3a24"/><stop offset="55%" stop-color="#a86a3a"/><stop offset="100%" stop-color="#d6a86a"/></linearGradient>
      <linearGradient id="lunge-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <radialGradient id="lunge-danger" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff6b6b" stop-opacity="0.8"/><stop offset="100%" stop-color="#ff3d3d" stop-opacity="0"/></radialGradient>
      <linearGradient id="lunge-ward" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,160,90,0.3)"/>
    <g stroke="#ffe3c4" stroke-linecap="round" fill="none">
      <g stroke-width="2.2" opacity="0.6"><path d="M10,58 H34"/><path d="M14,66 H38"/><path d="M8,50 H28"/></g>
      <g stroke-width="1.2" opacity="0.35"><path d="M22,62 H44"/><path d="M16,42 H30"/></g>
    </g>
    <path d="M16,66 L92,30" stroke="url(#lunge-shaft)" stroke-width="4" stroke-linecap="round"/>
    <path d="M20,64.5 L90,31.5" stroke="#f0c890" stroke-width="1" opacity="0.5"/>
    <rect x="42" y="44" width="14" height="6" rx="3" transform="rotate(-24 49 47)" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M24,62 L44,53 M50,50 L70,41" stroke="#3a2414" stroke-width="1.4" opacity="0.5"/>
    <polygon points="92,26 112,24 96,34" fill="url(#lunge-steel)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
    <polygon points="92,26 112,24 100,30" fill="#8d9bb4" opacity="0.6"/>
    <path d="M94,29 L106,26" stroke="#ffffff" stroke-width="1" opacity="0.8"/>
    <rect x="88" y="27" width="6" height="8" rx="2" transform="rotate(-24 91 31)" fill="#c99a3a"/>
    <circle cx="36" cy="34" r="16" fill="url(#lunge-danger)" opacity="0.8"/>
    <g transform="translate(34 34) rotate(-14)">
      <circle cx="0" cy="0" r="12" fill="url(#lunge-ward)" stroke="#eef3fc" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="7.6" fill="none" stroke="#2e3850" stroke-width="1.2" opacity="0.7"/>
      <circle cx="0" cy="0" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <path d="M-9,-6 L-3,0 L-7,5 L1,3 L6,8" fill="none" stroke="#1e2638" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-9,-6 L-3,0 L-7,5 L1,3 L6,8" fill="none" stroke="#ff8a3d" stroke-width="0.8" stroke-linejoin="round" opacity="0.9"/>
      <polygon points="8,-12 13,-15 12,-9" fill="url(#lunge-ward)" stroke="#eef3fc" stroke-width="0.7"/>
    </g>
    <path d="M22,46 l-4,4 M50,24 l-4,4 M26,22 l-2,-5" stroke="#ff8a3d" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
    <circle cx="92" cy="60" r="1.6" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="82" cy="16" r="1.2" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Venomstrike: a scorpion arches its segmented tail over a fat bead of venom
  // falling from the barb, its body and feelers braced at the bottom.
  venomstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="venomstrike-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#2f5a2a"/><stop offset="100%" stop-color="#0c1c10"/></radialGradient>
      <linearGradient id="venomstrike-venom" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaffd9"/><stop offset="45%" stop-color="#a8ef5a"/><stop offset="100%" stop-color="#3f8f2a"/></linearGradient>
      <linearGradient id="venomstrike-chitin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6a7b46"/><stop offset="55%" stop-color="#3a4a26"/><stop offset="100%" stop-color="#1e2a16"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#venomstrike-bg)"/>
    <path d="M84,52 C88,34 76,16 56,17 C46,18 39,25 36,32" fill="none" stroke="#16200f" stroke-width="13" stroke-linecap="round"/>
    <path d="M84,52 C88,34 76,16 56,17 C46,18 39,25 36,32" fill="none" stroke="url(#venomstrike-chitin)" stroke-width="10" stroke-linecap="round" stroke-dasharray="8 2.5"/>
    <path d="M84,52 C88,34 76,16 56,17 C46,18 39,25 36,32" fill="none" stroke="#16200f" stroke-width="9.5" stroke-dasharray="1.4 9" opacity="0.55"/>
    <path d="M84,52 C88,34 76,16 56,17 C46,18 39,25 36,32" fill="none" stroke="#a8ef5a" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
    <g fill="#8fd15a" opacity="0.7">
      <circle cx="82" cy="44" r="1.3"/><circle cx="78" cy="31" r="1.2"/><circle cx="68" cy="21" r="1.2"/><circle cx="55" cy="18" r="1.1"/><circle cx="44" cy="22" r="1"/>
    </g>
    <g transform="translate(35 33) rotate(-28)">
      <ellipse cx="0" cy="0" rx="10" ry="7.2" fill="url(#venomstrike-chitin)" stroke="#a8ef5a" stroke-width="1.2"/>
      <path d="M-4,-4 C-1,-6 3,-6 6,-4" stroke="#c9ff9a" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.7"/>
    </g>
    <path d="M31,37 C25,42 21,47 18,53 C24,46 30,42 38,39 Z" fill="#2e3a22" stroke="#c9ff9a" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M31,38 C26,43 23,47 21,50" stroke="#eaffd9" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(80 54)">
      <ellipse cx="0" cy="0" rx="12" ry="8" fill="url(#venomstrike-chitin)" stroke="#a8ef5a" stroke-width="1.1"/>
      <ellipse cx="-9" cy="1" rx="5.5" ry="4.5" fill="#2e3a22" stroke="#8fd15a" stroke-width="0.9"/>
      <circle cx="-12" cy="-1" r="1.4" fill="#c9ff9a"/>
      <circle cx="-9" cy="-3" r="0.9" fill="#c9ff9a" opacity="0.8"/>
      <path d="M-2,8 L-4,14 M4,8 L5,14 M9,6 L12,12" stroke="#3a4a26" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M-11,4 C-17,6 -21,10 -23,13" stroke="#8fd15a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M-23,13 C-27,11 -29,13 -27,16 C-25,18 -22,16 -23,13 Z" fill="#3a4a26" stroke="#8fd15a" stroke-width="0.8"/>
      <path d="M-26,15 L-22,14" stroke="#1e2a16" stroke-width="0.8"/>
      <path d="M-10,-5 C-16,-7 -20,-11 -22,-15" stroke="#8fd15a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M-22,-15 C-27,-15 -28,-12 -25,-10 C-23,-8 -20,-11 -22,-15 Z" fill="#3a4a26" stroke="#8fd15a" stroke-width="0.8"/>
      <path d="M-25,-13 L-21,-12" stroke="#1e2a16" stroke-width="0.8"/>
    </g>
    <g>
      <path d="M17,54 C21,60 23,63 23,66 a6,5.4 0 1 1 -12,0 C11,63 13,60 17,54 Z" fill="url(#venomstrike-venom)" stroke="#eaffd9" stroke-width="1.2"/>
      <path d="M14,62 C14,65 15,67 17,68" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7"/>
    </g>
    <ellipse cx="24" cy="72" rx="16" ry="4" fill="#7ed957" opacity="0.28"/>
    <ellipse cx="24" cy="72" rx="8" ry="2.2" fill="#a8ef5a" opacity="0.35"/>
    <g fill="#a8ef5a">
      <circle cx="20" cy="70" r="1.2" opacity="0.7"/><circle cx="35" cy="71" r="1" opacity="0.6"/><circle cx="30" cy="69" r="0.9" opacity="0.5"/>
    </g>
    <path d="M16,16 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#8fd15a" opacity="0.7"/>
    <circle cx="70" cy="62" r="1.4" fill="#a8ef5a" opacity="0.6"/>
    <circle cx="52" cy="66" r="1" fill="#a8ef5a" opacity="0.45"/>
  </svg>`,
  // Doomstrike: a crescent scythe blade trailing violet curse-smoke that curls
  // into a rune - the wound lingers and ticks at the enemy's turn.
  doomstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="doomstrike-bg" cx="48%" cy="40%" r="62%"><stop offset="0%" stop-color="#4a2a7a"/><stop offset="100%" stop-color="#140a24"/></radialGradient>
      <linearGradient id="doomstrike-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e8ff"/><stop offset="45%" stop-color="#a9b8d4"/><stop offset="100%" stop-color="#4a5570"/></linearGradient>
      <linearGradient id="doomstrike-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2a1e3a"/><stop offset="50%" stop-color="#5a3a6a"/><stop offset="100%" stop-color="#2a1e3a"/></linearGradient>
      <linearGradient id="doomstrike-wisp" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#c86bff" stop-opacity="0"/><stop offset="60%" stop-color="#c86bff"/><stop offset="100%" stop-color="#9fe8ff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#doomstrike-bg)"/>
    <circle cx="58" cy="38" r="24" fill="none" stroke="#b48ef0" stroke-width="1" stroke-dasharray="2 5" opacity="0.35"/>
    <path d="M27,72 C39,58 52,44 74,24" stroke="url(#doomstrike-wood)" stroke-width="5" stroke-linecap="round"/>
    <path d="M30,70 C41,57 53,43 72,26" stroke="#d6bcff" stroke-width="1" opacity="0.4"/>
    <g stroke="#3a2a5a" stroke-width="1.4" opacity="0.8">
      <path d="M38,62 l5,3"/><path d="M46,54 l5,3"/><path d="M54,46 l5,3"/><path d="M62,38 l5,3"/>
    </g>
    <path d="M73,25 C79,20 84,17 88,15 C86,21 82,27 75,32 C78,26 81,21 82,18 C78,20 75,23 73,25 Z" fill="#2a1e3a" stroke="#b48ef0" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M80,18 C64,10 42,16 22,36 C42,24 62,22 74,30 C70,24 74,19 80,18 Z" fill="url(#doomstrike-blade)" stroke="#e8dcff" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M80,18 C64,10 42,16 22,36 C38,28 56,26 70,32" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
    <path d="M74,22 C60,18 44,22 30,33" fill="none" stroke="#6a5a8a" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>
    <path d="M34,36 C24,30 22,20 32,14 C42,8 52,16 48,26 C46,32 38,34 34,28 C31,23 36,18 40,20" fill="none" stroke="url(#doomstrike-wisp)" stroke-width="2.4" stroke-linecap="round"/>
    <g fill="#c86bff">
      <circle cx="52" cy="12" r="1.6" opacity="0.8"/><circle cx="28" cy="44" r="1.3" opacity="0.6"/><circle cx="44" cy="8" r="1" opacity="0.5"/>
    </g>
    <g transform="translate(92 50)">
      <polygon points="0,-8 7,0 0,8 -7,0" fill="none" stroke="#c86bff" stroke-width="1.4"/>
      <circle cx="0" cy="0" r="2.2" fill="#c86bff"/>
    </g>
    <path d="M86,66 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#b48ef0" opacity="0.7"/>
  </svg>`,
  // Sabotage: the enemy bow's string snapped clean through, the loose arrow
  // tumbling away while a limb cracks and spits sparks - Weak and Vulnerable.
  sabotage: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="sabotage-bow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d6a86a"/><stop offset="45%" stop-color="#8a5a30"/><stop offset="100%" stop-color="#3a2214"/></linearGradient>
      <linearGradient id="sabotage-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,220,255,0.22)"/>
    <path d="M72,8 C46,22 46,58 72,72" fill="none" stroke="#2a1a10" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
    <path d="M72,8 C46,22 46,58 72,72" fill="none" stroke="url(#sabotage-bow)" stroke-width="6" stroke-linecap="round"/>
    <path d="M72,8 C47,22 47,58 72,72" fill="none" stroke="#f0c890" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(47 40)">
      <rect x="-5" y="-9" width="10" height="18" rx="3" fill="#5a3a24" stroke="#d6a86a" stroke-width="0.8"/>
      <path d="M-5,-4 H5 M-5,0 H5 M-5,4 H5" stroke="#d6a86a" stroke-width="1"/>
    </g>
    <path d="M72,10 V32" stroke="#e8eef8" stroke-width="2" stroke-linecap="round"/>
    <path d="M72,48 V70" stroke="#e8eef8" stroke-width="2" stroke-linecap="round"/>
    <path d="M72,32 C76,34 78,32 78,29" fill="none" stroke="#e8eef8" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M72,48 C68,46 66,48 66,51" fill="none" stroke="#e8eef8" stroke-width="1.6" stroke-linecap="round"/>
    <g transform="translate(72 40)" stroke="#b8f7ff" stroke-width="1.6" stroke-linecap="round">
      <path d="M0,0 L-5,-4"/><path d="M0,0 L3,-6"/><path d="M0,0 L5,4"/><path d="M0,0 L-3,6"/>
    </g>
    <polygon points="72,40 78,36 74,44" fill="#b8f7ff" opacity="0.8"/>
    <g transform="translate(30 56) rotate(104) scale(1.15)">
      <rect x="-14" y="-1.2" width="28" height="2.4" rx="1.2" fill="#8a5a30"/>
      <polygon points="14,-3 22,0 14,3" fill="url(#sabotage-steel)" stroke="#ffffff" stroke-width="0.6"/>
      <polygon points="-14,-3 -8,0 -14,3 -18,0" fill="#c94050" stroke="#ffd9d2" stroke-width="0.6"/>
    </g>
    <circle cx="56" cy="20" r="8" fill="#ff6b6b" opacity="0.12"/>
    <g transform="translate(56 20) rotate(-18)">
      <path d="M-6,0 L-2,-4 L0,0 L4,-3 L6,1" fill="none" stroke="#ff6b6b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-6,0 L-2,-4 L0,0 L4,-3 L6,1" fill="none" stroke="#ffd9d2" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <path d="M86,26 l-3,5 M88,42 l-5,2 M84,58 l-4,-4" stroke="#b8f7ff" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
    <circle cx="34" cy="26" r="1.5" fill="#b8f7ff" opacity="0.6"/>
    <circle cx="30" cy="56" r="1.2" fill="#b8f7ff" opacity="0.45"/>
  </svg>`,
  // Ruin: a blast at one end of a ward line, the shockwave passing through
  // three panes - the first gone, the second splitting, the last about to.
  ruin: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="ruin-blast" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.9"/><stop offset="45%" stop-color="#ffb347" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff5a3d" stop-opacity="0"/></radialGradient>
      <linearGradient id="ruin-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(190,240,255,0.5)"/><stop offset="100%" stop-color="rgba(80,150,220,0.18)"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,100,80,0.3)"/>
    <circle cx="26" cy="40" r="26" fill="url(#ruin-blast)"/>
    <g fill="none" stroke="#ffd166" stroke-linecap="round">
      <path d="M30,22 A20,20 0 0 1 30,58" stroke-width="2" opacity="0.8"/>
      <path d="M36,14 A30,30 0 0 1 36,66" stroke-width="1.6" stroke-dasharray="4 5" opacity="0.55"/>
      <path d="M42,8 A38,38 0 0 1 42,72" stroke-width="1.2" stroke-dasharray="2 6" opacity="0.35"/>
    </g>
    <polygon points="26,34 29,39 35,40 30,44 31,50 26,46 21,50 22,44 17,40 23,39" fill="#fff3c4" stroke="#ffd166" stroke-width="0.8"/>
    <g stroke="#ffe9a8" stroke-width="1.8" stroke-linecap="round" opacity="0.9">
      <path d="M26,30 L20,25"/><path d="M26,50 L20,55"/><path d="M32,40 H38"/>
    </g>
    <path d="M44,44 L42,32 L52,26 L60,30" fill="none" stroke="#bfe4ff" stroke-width="2" stroke-linejoin="round" opacity="0.85"/>
    <path d="M52,26 L58,30" stroke="#9fe8ff" stroke-width="1" opacity="0.5"/>
    <g>
      <polygon points="72,27 83,33 83,47 72,53 61,47 61,33" fill="url(#ruin-ward)" stroke="#bfe4ff" stroke-width="1.6"/>
      <path d="M64,34 L70,40 L66,46 L73,49" fill="none" stroke="#9fe8ff" stroke-width="1.2" opacity="0.8"/>
      <path d="M72,27 L70,40 L73,49" fill="none" stroke="#eaffff" stroke-width="1.6"/>
      <polygon points="72,27 83,33 79,38 70,34" fill="url(#ruin-ward)" stroke="#bfe4ff" stroke-width="1" transform="translate(4 -5) rotate(8 72 30)" opacity="0.85"/>
    </g>
    <g transform="rotate(12 94 34)">
      <polygon points="94,22 104,28 104,40 94,46 84,40 84,28" fill="url(#ruin-ward)" stroke="#bfe4ff" stroke-width="1.6"/>
      <polygon points="94,26 100,30 100,38 94,42 88,38 88,30" fill="none" stroke="#9fe8ff" stroke-width="0.9" opacity="0.6"/>
      <path d="M90,28 L94,34 L90,38" stroke="#bfe4ff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M98,30 L96,35 L99,39" stroke="#bfe4ff" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g fill="rgba(160,220,255,0.5)" stroke="#bfe4ff" stroke-width="0.8">
      <polygon points="58,18 63,15 62,21"/>
      <polygon points="66,48 71,52 65,54"/>
      <polygon points="80,20 85,18 84,24"/>
      <polygon points="88,54 93,56 88,59"/>
      <polygon points="44,52 48,56 42,57"/>
    </g>
    <g fill="#ffd9c2" opacity="0.35">
      <circle cx="50" cy="62" r="3"/><circle cx="58" cy="66" r="2"/><circle cx="70" cy="62" r="2.4"/><circle cx="84" cy="64" r="2"/>
    </g>
  </svg>`,
  // Ricochet: a sling stone caught at its last bounce off a rune ward, the looping
  // trail behind it showing two earlier impacts, each one leaving a brighter mote
  // of energy - the more wards behind the shot, the harder it comes back.
  ricochet: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="ricochet-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.95"/><stop offset="100%" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
      <linearGradient id="ricochet-ward" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="rgba(210,245,255,0.4)"/><stop offset="100%" stop-color="rgba(90,160,230,0.14)"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.24)"/>
    <circle cx="70" cy="30" r="18" fill="url(#ricochet-glow)"/>
    <g transform="rotate(-8 88 40)">
      <polygon points="88,16 108,28 108,52 88,64 68,52 68,28" fill="url(#ricochet-ward)" stroke="#bfe4ff" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="88,23 101,31 101,49 88,57 75,49 75,31" fill="none" stroke="#9fe8ff" stroke-width="1" opacity="0.65"/>
      <path d="M84,33 L92,40 L84,47 M92,33 L84,40 L92,47" stroke="#9fe8ff" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
      <g fill="#c7d2e8" opacity="0.85">
        <circle cx="88" cy="19" r="1"/><circle cx="104" cy="30" r="1"/><circle cx="104" cy="50" r="1"/><circle cx="88" cy="61" r="1"/><circle cx="72" cy="50" r="1"/><circle cx="72" cy="30" r="1"/>
      </g>
    </g>
    <path d="M12,64 C28,68 42,60 40,48 C38,36 48,26 62,32" stroke="#ffe3c4" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.22"/>
    <path d="M12,64 C28,68 42,60 40,48 C38,36 48,26 62,32" stroke="#fff3c4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M16,58 C30,62 38,56 36,46 C34,36 46,28 56,31" stroke="#ffd9c2" stroke-width="1" fill="none" stroke-dasharray="2 5" stroke-linecap="round" opacity="0.55"/>
    <circle cx="40" cy="48" r="7" fill="none" stroke="#ffe9a8" stroke-width="1.4" opacity="0.7"/>
    <circle cx="40" cy="48" r="2.4" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="23" cy="62" r="5" fill="none" stroke="#ffe9a8" stroke-width="1.2" opacity="0.5"/>
    <g stroke="#fff3c4" stroke-width="1.1" stroke-linecap="round" opacity="0.7">
      <path d="M36,44 L32,41"/><path d="M44,52 L48,55"/><path d="M19,59 L15,56"/>
    </g>
    <g fill="#ffd166" stroke="#fff3c4" stroke-width="0.5">
      <polygon points="24,57 25.4,60.6 29,62 25.4,63.4 24,67 22.6,63.4 19,62 22.6,60.6"/>
      <polygon points="40,44 41.6,47.9 45.5,49.5 41.6,51.1 40,55 38.4,51.1 34.5,49.5 38.4,47.9"/>
    </g>
    <g transform="translate(62 32)">
      <circle cx="0" cy="0" r="11" fill="rgba(255,200,90,0.28)"/>
      <circle cx="0" cy="0" r="5.2" fill="#c7d2e8" stroke="#f4f8ff" stroke-width="1"/>
      <path d="M-3.4,-2.2 C-1.2,-3.8 1.6,-3.4 3.2,-1.6" stroke="#ffffff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.9"/>
      <path d="M-2,1.8 L0,4 L2.6,2.2" stroke="#55627d" stroke-width="0.8" fill="none"/>
      <path d="M-6,1 L-9,3" stroke="#ffe9a8" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    </g>
    <polygon points="69,26 71,30 75.5,31.5 71,33 70,37.5 68,33 63.5,31.5 68,30" fill="#fff3c4" stroke="#ffd166" stroke-width="0.6"/>
    <g stroke="#ffe9a8" stroke-linecap="round">
      <g stroke-width="2"><path d="M73,24 L77,18"/><path d="M79,31 L86,29"/><path d="M70,38 L72,44"/></g>
      <g stroke-width="1.2" opacity="0.6"><path d="M81,23 L87,19"/><path d="M85,35 L91,37"/><path d="M65,24 L63,18"/></g>
    </g>
    <circle cx="34" cy="24" r="1.6" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="94" cy="66" r="1.2" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Hamstring: an armored leg buckles with the tendon behind the knee cut clean
  // through, its frayed ends recoiling, the little blade still red, a violet
  // Weak wind already curling out of the wound.
  hamstring: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="hamstring-plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#55627d"/><stop offset="100%" stop-color="#2e3850"/></linearGradient>
      <linearGradient id="hamstring-tendon" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff0e0"/><stop offset="100%" stop-color="#d8a890"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(170,130,255,0.18)"/>
    <circle cx="60" cy="40" r="23" fill="none" stroke="#b48ef0" stroke-width="1" stroke-dasharray="2 5" opacity="0.3"/>
    <ellipse cx="46" cy="71" rx="30" ry="4" fill="rgba(20,10,30,0.35)"/>
    <path d="M18,8 L50,30" stroke="#1e2638" stroke-width="16" stroke-linecap="round"/>
    <path d="M18,8 L50,30" stroke="url(#hamstring-plate)" stroke-width="13" stroke-linecap="round"/>
    <path d="M20,5 L48,25" stroke="#c7d2e8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <path d="M29,14 L35,21 M37,18 L43,25" stroke="#1e2638" stroke-width="1.1" opacity="0.7"/>
    <path d="M54,37 C50,45 47,51 43,57" stroke="#1e2638" stroke-width="14" stroke-linecap="round"/>
    <path d="M54,37 C50,45 47,51 43,57" stroke="url(#hamstring-plate)" stroke-width="11" stroke-linecap="round"/>
    <path d="M52,39 C49,45 46,50 43,54" stroke="#c7d2e8" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>
    <path d="M50,44 L54,46 M47,49 L51,51" stroke="#1e2638" stroke-width="1" opacity="0.7"/>
    <g transform="translate(43 57)">
      <path d="M-2,-5 C-8,-3 -16,0 -21,5 L-23,9 C-15,13 3,13 9,7 L9,1 C6,-2 2,-4 0,-5 Z" fill="#4a2f1c" stroke="#c08c4e" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-22,9 C-14,13 3,13 9,8" stroke="#2a1a10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M5,9 L9,16 L1,16 L-1,12 Z" fill="#2a1a10" stroke="#c08c4e" stroke-width="0.8"/>
      <path d="M-12,2 C-16,4 -18,6 -19,8" stroke="#8a5a30" stroke-width="1" fill="none"/>
      <circle cx="-4" cy="1" r="1.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.5"/>
    </g>
    <g>
      <path d="M45,22 C51,17 60,20 63,27 C64,33 60,38 54,39 C48,39 44,34 45,27 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M47,23 C51,20 57,21 60,25" stroke="#eef3fc" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M46,31 C50,34 55,34 59,31" stroke="#2e3850" stroke-width="1.2" fill="none"/>
      <circle cx="53" cy="28" r="2.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <ellipse cx="35" cy="36" rx="8" ry="11" fill="#120a18" opacity="0.45"/>
    <path d="M38,19 C34,23 33,27 35,31" stroke="url(#hamstring-tendon)" stroke-width="4.8" fill="none" stroke-linecap="round"/>
    <path d="M35,31 C31,30 30,27 31,24" stroke="#f0c8b0" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M37,42 C33,45 32,48 34,51" stroke="url(#hamstring-tendon)" stroke-width="4.8" fill="none" stroke-linecap="round"/>
    <path d="M37,42 C39,45 40,48 38,51" stroke="#f0c8b0" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="34.6" cy="31" rx="2.5" ry="1.5" transform="rotate(-64 34.6 31)" fill="#e5384d" stroke="#ffb0b8" stroke-width="0.5"/>
    <ellipse cx="37" cy="42" rx="2.5" ry="1.5" transform="rotate(-64 37 42)" fill="#e5384d" stroke="#ffb0b8" stroke-width="0.5"/>
    <path d="M36,32 C33,35 33,38 35,40 C38,38 39,35 36,32 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    <path d="M35,40 C34,44 35,47 33,50" stroke="#e5384d" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.85"/>
    <g fill="#e5384d"><circle cx="31" cy="44" r="1.6"/><circle cx="38" cy="47" r="1.3"/><circle cx="29" cy="51" r="1.1"/></g>
    <g stroke="#ff6b6b" stroke-width="0.9" stroke-linecap="round" opacity="0.9">
      <path d="M30,30 L26,28"/><path d="M40,44 L44,45"/>
    </g>
    <path d="M21,27 C29,33 35,38 44,47" stroke="#ff6b6b" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M21,27 C29,33 35,38 44,47" stroke="#ffd9d2" stroke-width="0.8" fill="none" stroke-linecap="round"/>
    <g transform="translate(19 22) rotate(-40)">
      <polygon points="0,0 4.4,9 2.2,24 -2.2,24 -4.4,9" fill="#e8eef8" stroke="#ffffff" stroke-width="0.9"/>
      <polygon points="0,0 4.4,9 2.2,24 0,24" fill="#8d9bb4"/>
      <path d="M-5.6,24 H5.6 V27.4 H-5.6 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
      <rect x="-1.8" y="27.4" width="3.6" height="7" rx="1.1" fill="#4a2f1c"/>
      <circle cx="0" cy="36" r="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
      <path d="M-2.7,3 L2.7,11" stroke="#e5384d" stroke-width="1.1" opacity="0.85"/>
    </g>
    <g stroke="#ffe3c4" stroke-width="1.2" stroke-linecap="round" opacity="0.5">
      <path d="M7,36 L15,36"/><path d="M5,43 L13,42"/><path d="M9,50 L16,48"/>
    </g>
    <g transform="translate(74 48) scale(0.7)" fill="none" stroke="#c9a8ff" stroke-width="3" stroke-linecap="round" opacity="0.9">
      <path d="M22,34h34c6,0 6,-10 0,-10c-3,0 -5,2 -5,4"/>
      <path d="M22,46h48c6,0 6,10 0,10c-3,0 -5,-2 -5,-4"/>
      <path d="M30,40h20"/>
    </g>
    <circle cx="88" cy="26" r="1.5" fill="#c9a8ff" opacity="0.6"/>
    <circle cx="26" cy="62" r="1.2" fill="#c9a8ff" opacity="0.5"/>
  </svg>`,
  // Opportunist: a viper pours through the crack in a failing targe, fangs
  // bared at the violet weak light inside - the opening is all it needs.
  opportunist: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="opportunist-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#3a2a5a"/><stop offset="100%" stop-color="#120a1e"/></radialGradient>
      <linearGradient id="opportunist-shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#3e4862"/></linearGradient>
      <linearGradient id="opportunist-snake" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e4a1e"/><stop offset="60%" stop-color="#4a6a30"/><stop offset="100%" stop-color="#7aa04a"/></linearGradient>
      <radialGradient id="opportunist-seam" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e8d0ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#a05aff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#opportunist-bg)"/>
    <g transform="rotate(12 86 40)">
      <circle cx="86" cy="40" r="20" fill="url(#opportunist-shield)" stroke="#c7d2e8" stroke-width="2.2"/>
      <circle cx="86" cy="40" r="14.5" fill="none" stroke="#2e3850" stroke-width="1.2" opacity="0.8"/>
      <circle cx="86" cy="40" r="5.5" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <g fill="#c7d2e8" stroke="#2e3850" stroke-width="0.4">
        <circle cx="86" cy="25" r="1.3"/><circle cx="97" cy="31" r="1.3"/><circle cx="97" cy="49" r="1.3"/><circle cx="86" cy="55" r="1.3"/><circle cx="75" cy="49" r="1.3"/><circle cx="75" cy="31" r="1.3"/>
      </g>
      <circle cx="78" cy="33" r="14" fill="url(#opportunist-seam)"/>
      <path d="M68,24 L78,33 L72,39 L82,46 L75,55" fill="none" stroke="#241a2e" stroke-width="3" stroke-linejoin="round"/>
      <path d="M68,24 L78,33 L72,39 L82,46 L75,55" fill="none" stroke="#c86bff" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M74,36 L71,30 M80,42 L86,40 M79,49 L73,51" stroke="#c86bff" stroke-width="1.1" stroke-linecap="round" opacity="0.85"/>
      <g transform="translate(82 33) scale(0.3)" fill="none" stroke="#e8d0ff" stroke-width="4" stroke-linecap="round">
        <path d="M22,34h34c6,0 6,-10 0,-10c-3,0 -5,2 -5,4"/>
        <path d="M22,46h48c6,0 6,10 0,10c-3,0 -5,-2 -5,-4"/>
      </g>
    </g>
    <path d="M10,66 C26,70 34,62 32,52 C30,42 38,34 48,36" stroke="#0e160a" stroke-width="11.5" fill="none" stroke-linecap="round"/>
    <path d="M10,66 C26,70 34,62 32,52 C30,42 38,34 48,36" stroke="url(#opportunist-snake)" stroke-width="8.5" fill="none" stroke-linecap="round"/>
    <path d="M10,66 C26,70 34,62 32,52" stroke="#a8d15a" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.5"/>
    <g fill="#d6b25a" opacity="0.85">
      <polygon points="14,63 17,65 14,67 11,65"/>
      <polygon points="22,62 25,64 22,66 19,64"/>
      <polygon points="28,57 31,59 28,61 25,59"/>
      <polygon points="30,50 33,52 30,54 27,52"/>
      <polygon points="31,43 34,45 31,47 28,45"/>
      <polygon points="37,37 40,39 37,41 34,39"/>
      <polygon points="43,36 45,38 43,40 41,38"/>
    </g>
    <g transform="translate(50 36) rotate(-16)">
      <path d="M-4,-2 L2,-7 L10,-5 L14,0 L8,7 L0,6 L-4,2 Z" fill="#4a6a30" stroke="#a8d15a" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M2,-6 L4,-2 L0,1" fill="#3a5226" opacity="0.8"/>
      <ellipse cx="7" cy="-2.4" rx="2.2" ry="1.4" fill="#ffe9a8" stroke="#3a2414" stroke-width="0.5"/>
      <path d="M7,-3.6 V-1.2" stroke="#3a2414" stroke-width="0.7"/>
      <path d="M10,3 C12,7 11,11 8,13 C5,11 3,7 4,3 Z" fill="#2e4a1e" stroke="#a8d15a" stroke-width="1"/>
      <path d="M11,1 L13,5 M7,1 L9,5" stroke="#fff8e8" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M12,6 C12.8,8.6 12.8,10 12.8,11 a3,2.6 0 1 1 -6,0 C6.8,10 7,8.6 8,6 Z" fill="#a8ef5a" stroke="#eaffd9" stroke-width="0.8"/>
      <path d="M-1,4 C-4,5 -6,6 -7,8" stroke="#c94044" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g transform="translate(65 38)">
      <path d="M0,0 L-6,3 M0,0 L3,4 M0,0 L0,7" stroke="#e8d0ff" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="0,-5 2.2,-0.5 6.5,0.5 2.2,1.8 0,6.5 -2.2,1.8 -6.5,0.5 -2.2,-0.5" fill="#e8d0ff" opacity="0.9"/>
    </g>
    <g transform="translate(96 62) scale(0.42)" fill="none" stroke="#c9a8ff" stroke-width="3.4" stroke-linecap="round" opacity="0.8">
      <path d="M22,34h34c6,0 6,-10 0,-10c-3,0 -5,2 -5,4"/>
      <path d="M22,46h48c6,0 6,10 0,10c-3,0 -5,-2 -5,-4"/>
    </g>
    <circle cx="30" cy="24" r="1.5" fill="#c9a8ff" opacity="0.6"/>
    <circle cx="100" cy="22" r="1.2" fill="#a8d15a" opacity="0.5"/>
  </svg>`,
  // Finisher: a life-gem all but spent - only one facet still burning inside a
  // gauge ring down to its last sliver - run through by a slim blade, the rest
  // of the crystal already burst into shards.
  finisher: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="finisher-bg" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="#5a1220"/><stop offset="100%" stop-color="#16060c"/></radialGradient>
      <linearGradient id="finisher-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff8a9a"/><stop offset="45%" stop-color="#c9203a"/><stop offset="100%" stop-color="#4a0a16"/></linearGradient>
      <linearGradient id="finisher-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <radialGradient id="finisher-hit" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.9"/><stop offset="100%" stop-color="#ff3d3d" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#finisher-bg)"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#2a1018" stroke-width="4.5"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#4a1c2a" stroke-width="1" stroke-dasharray="1 6.6" opacity="0.9"/>
    <path d="M64.9,12.4 A28,28 0 0 1 84.2,26" fill="none" stroke="#ff5a70" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="84.2" cy="26" r="3.2" fill="#ff8a9a" opacity="0.6"/>
    <circle cx="84.2" cy="26" r="1.5" fill="#ffe0e4"/>
    <g transform="rotate(-38 60 40)">
      <polygon points="26,40 70,36.6 104,38 104,42 70,43.4 26,40" fill="url(#finisher-blade)" stroke="#ffffff" stroke-width="0.8" stroke-linejoin="round"/>
      <path d="M30,40 L100,39" stroke="#ffffff" stroke-width="1" opacity="0.7"/>
      <path d="M34,40.2 L98,40.8" stroke="#8d9bb4" stroke-width="0.8" opacity="0.6"/>
      <path d="M104,32 H108 V48 H104 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <rect x="108" y="37" width="9" height="6" rx="2" fill="#4a2f1c" stroke="#c99a3a" stroke-width="0.8"/>
      <circle cx="119" cy="40" r="2.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
    </g>
    <circle cx="60" cy="40" r="20" fill="url(#finisher-hit)" opacity="0.7"/>
    <g>
      <path d="M60,22 L75,31 L72,49 L54,56 L44,45 L47,29 Z" fill="url(#finisher-gem)" stroke="#ffd0d8" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M60,22 L75,31 L64,40 Z" fill="#ff9aa6" opacity="0.55"/>
      <path d="M75,31 L72,49 L64,40 Z" fill="#8a0e22" opacity="0.6"/>
      <path d="M72,49 L54,56 L64,40 Z" fill="#5a0a16" opacity="0.7"/>
      <path d="M54,56 L44,45 L56,38 Z" fill="#a01428" opacity="0.7"/>
      <path d="M44,45 L47,29 L60,22 L56,38 Z" fill="#ffb8c0" opacity="0.35"/>
      <path d="M56,38 L64,40 L60,48 L50,44 Z" fill="#fff0f4" opacity="0.85"/>
      <path d="M64,40 L70,34 M64,40 L68,47 M56,38 L50,32 M56,38 L51,48 M60,22 L57,32" stroke="#2a0812" stroke-width="1.1" fill="none" stroke-linejoin="round" opacity="0.85"/>
      <path d="M56,38 L64,40 L60,48 L50,44 Z" fill="none" stroke="#ffe0e4" stroke-width="0.7"/>
    </g>
    <g stroke="#2a0812" stroke-width="1" fill="none" opacity="0.8">
      <path d="M66,44 L76,52 L72,58"/>
      <path d="M52,30 L42,24 L40,16"/>
    </g>
    <g>
      <polygon points="34,22 41,25 38,32 31,29" fill="#c9203a" stroke="#ffd0d8" stroke-width="0.8"/>
      <polygon points="82,52 89,55 84,61 78,57" fill="#a01428" stroke="#ffd0d8" stroke-width="0.8"/>
      <polygon points="76,16 81,20 77,25 72,21" fill="#e5384d" stroke="#ffd0d8" stroke-width="0.7"/>
      <polygon points="38,56 43,54 44,60 39,62" fill="#8a0e22" stroke="#ffd0d8" stroke-width="0.7"/>
      <polygon points="88,36 92,40 88,44 84,40" fill="#e5384d" stroke="#ffe0e4" stroke-width="0.7"/>
    </g>
    <g stroke="#ffe9a8" stroke-linecap="round">
      <g stroke-width="1.8"><path d="M64,20 L68,14"/><path d="M78,32 L85,30"/><path d="M60,58 L62,64"/></g>
      <g stroke-width="1.1" opacity="0.6"><path d="M46,26 L42,20"/><path d="M70,52 L76,55"/></g>
    </g>
    <circle cx="30" cy="46" r="1.5" fill="#ff8a9a" opacity="0.6"/>
    <circle cx="94" cy="54" r="1.2" fill="#ff8a9a" opacity="0.5"/>
    <circle cx="96" cy="20" r="1" fill="#ffe0e4" opacity="0.5"/>
  </svg>`,
  // Shield Bash: a kite ward rammed home by a gauntleted fist, its boss and runes
  // flaring as the Block is spent into the blow - the ward itself stays whole.
  shieldbash: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="shieldbash-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eef3fc"/><stop offset="45%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#4a5570"/></linearGradient>
      <linearGradient id="shieldbash-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(210,245,255,0.75)"/><stop offset="100%" stop-color="rgba(90,160,230,0.35)"/></linearGradient>
      <linearGradient id="shieldbash-arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e3850"/><stop offset="100%" stop-color="#7d8ba3"/></linearGradient>
      <radialGradient id="shieldbash-hit" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#eaffff" stop-opacity="0.95"/><stop offset="100%" stop-color="#6fb8ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.28)"/>
    <circle cx="82" cy="40" r="24" fill="url(#shieldbash-hit)" opacity="0.8"/>
    <g stroke="#dfe7f2" stroke-linecap="round" fill="none" opacity="0.5">
      <path d="M6,28 H26" stroke-width="1.4"/><path d="M2,36 H22" stroke-width="2"/><path d="M6,44 H26" stroke-width="1.4"/>
    </g>
    <path d="M-4,32 C10,33 20,34 32,36" stroke="#1e2638" stroke-width="15" stroke-linecap="round"/>
    <path d="M-4,32 C10,33 20,34 32,36" stroke="url(#shieldbash-arm)" stroke-width="12" stroke-linecap="round"/>
    <path d="M0,28 C12,29.5 20,30.5 30,32.5" stroke="#c7d2e8" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g fill="#3a2414" opacity="0.85">
      <rect x="2" y="27" width="5" height="11" rx="1.4" transform="rotate(6 4 32)"/>
      <rect x="12" y="28.5" width="5" height="11" rx="1.4" transform="rotate(6 14 34)"/>
    </g>
    <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.5">
      <circle cx="5" cy="32.5" r="1.2"/><circle cx="15" cy="34" r="1.2"/>
    </g>
    <g transform="translate(48 40) rotate(-10)">
      <path d="M-8,-30 L14,-24 L22,-8 L20,14 L8,30 L-8,24 L-16,4 Z" fill="url(#shieldbash-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-8,-30 L14,-24 L22,-8 L20,14 L8,30 L2,0 Z" fill="#5a6a84" opacity="0.55"/>
      <path d="M-8,-30 L-16,4 L-8,24 L-2,0 Z" fill="#ffffff" opacity="0.22"/>
      <path d="M-10,-22 L10,-17 L16,-6 L14,10 L4,22" fill="none" stroke="#c7d2e8" stroke-width="1.2" opacity="0.6"/>
      <path d="M-8,-30 L14,-24 L22,-8" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
      <g fill="#7fb8e8" opacity="0.9">
        <path d="M2,-12 L8,-4 L2,6 L-4,-4 Z"/>
      </g>
      <g fill="#9fe8ff" opacity="0.7">
        <path d="M2,-12 L8,-4 L2,0 Z"/>
      </g>
      <g stroke="#bfe4ff" stroke-width="1" fill="none" opacity="0.5">
        <path d="M-12,10 L12,16"/><path d="M-13,16 L9,21"/>
      </g>
      <g fill="#c7d2e8" stroke="#2e3850" stroke-width="0.4">
        <circle cx="-4" cy="-22" r="1.1"/><circle cx="10" cy="-18" r="1.1"/><circle cx="-9" cy="17" r="1.1"/><circle cx="6" cy="22" r="1.1"/>
      </g>
      <circle cx="6" cy="2" r="9" fill="rgba(160,230,255,0.35)"/>
      <circle cx="6" cy="2" r="5.5" fill="#bfe4ff" stroke="#eaffff" stroke-width="1.2"/>
      <circle cx="4.6" cy="0.6" r="1.8" fill="#ffffff" opacity="0.9"/>
    </g>
    <g transform="translate(33 37)">
      <path d="M-7,-7 C1,-10 8,-5 8,2 C8,8 2,12 -4,10 C-10,8 -13,0 -7,-7 Z" fill="#8d9bb4" stroke="#eef3fc" stroke-width="1.4"/>
      <path d="M-5,-5 C0,-7 5,-3 5,1" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <g fill="#c7d2e8" stroke="#2e3850" stroke-width="0.7">
        <rect x="2" y="-5.5" width="6" height="4.4" rx="2"/>
        <rect x="3.4" y="-1" width="6" height="4.4" rx="2"/>
        <rect x="3.4" y="3.4" width="6" height="4.4" rx="2"/>
        <rect x="2" y="7.4" width="5.4" height="4" rx="2"/>
      </g>
      <path d="M0,0 C3,0 6,1 8,2" stroke="#9fe8ff" stroke-width="1" fill="none" opacity="0.9"/>
      <rect x="-4" y="9" width="7" height="6" rx="1.6" fill="#dfe7f2" stroke="#8d9bb4" stroke-width="0.8"/>
    </g>
    <g transform="translate(84 40)">
      <path d="M0,0 L-7,-5 M0,0 L-4,-9 M0,0 L2,-11 M0,0 L6,-8 M0,0 L8,-3 M0,0 L8,4 M0,0 L5,9 M0,0 L-2,10 M0,0 L-7,6" stroke="#eaffff" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="0,-7 2,-2 7,-1 3,2 4,7 0,4 -4,7 -3,2 -7,-1 -2,-2" fill="#ffffff" opacity="0.95"/>
    </g>
    <g fill="none" stroke="#9fe8ff" stroke-linecap="round">
      <path d="M86,24 A18,18 0 0 1 86,56" stroke-width="2" opacity="0.8"/>
      <path d="M92,16 A28,28 0 0 1 92,64" stroke-width="1.4" stroke-dasharray="4 5" opacity="0.55"/>
    </g>
    <g transform="translate(96 18) rotate(32)">
      <polygon points="0,0 3,8 1.6,18 -1.6,18 -3,8" fill="#dfe7f2" stroke="#ffffff" stroke-width="0.8"/>
      <polygon points="0,0 3,8 1.6,18 0,18" fill="#8d9bb4"/>
      <path d="M-4,18 H4 V20 H-4 Z" fill="#e5bf62"/>
    </g>
    <g fill="#8d9bb4" stroke="#c7d2e8" stroke-width="0.6" opacity="0.85">
      <polygon points="88,62 93,58 95,64 90,67"/>
      <polygon points="80,14 85,11 86,16 81,18"/>
    </g>
    <g transform="translate(78 62) scale(0.4)" fill="#9fe8ff" opacity="0.35">
      <circle cx="0" cy="0" r="8"/><circle cx="14" cy="4" r="5"/><circle cx="-12" cy="4" r="4"/>
    </g>
    <circle cx="30" cy="64" r="1.5" fill="#bfe4ff" opacity="0.6"/>
    <circle cx="100" cy="50" r="1.2" fill="#bfe4ff" opacity="0.5"/>
  </svg>`,
  // Barrage: a straw pell taking a knife just buried, a second still half in and
  // a third on its way - three impacts, one after another, marked as tally cuts.
  barrage: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="barrage-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a30"/><stop offset="50%" stop-color="#5a3a24"/><stop offset="100%" stop-color="#3a2214"/></linearGradient>
      <linearGradient id="barrage-straw" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0d9a0"/><stop offset="55%" stop-color="#c9a860"/><stop offset="100%" stop-color="#8a6a30"/></linearGradient>
      <linearGradient id="barrage-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="50%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,185,90,0.26)"/>
    <ellipse cx="60" cy="72" rx="24" ry="4" fill="rgba(20,10,10,0.35)"/>
    <rect x="54" y="10" width="9" height="62" rx="3" fill="url(#barrage-wood)" stroke="#c08c4e" stroke-width="1.2"/>
    <g stroke="#2a1a10" stroke-width="1" opacity="0.6">
      <path d="M56,16 V68"/><path d="M60,14 V66"/><path d="M62.5,18 V64"/>
    </g>
    <g stroke="#e5bf62" stroke-width="1.6" opacity="0.85">
      <path d="M50,63 H67"/><path d="M50,66 H67"/>
    </g>
    <g>
      <path d="M38,28 C40,18 50,13 60,14 C71,15 80,21 81,32 C82,43 76,52 66,55 C53,59 40,52 38,40 Z" fill="url(#barrage-straw)" stroke="#f0d9a0" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M42,24 C48,18 58,16 66,19 M76,24 C80,29 81,37 78,44" fill="none" stroke="#8a6a30" stroke-width="1" opacity="0.7"/>
      <g stroke="#8a6a30" stroke-width="1" opacity="0.6">
        <path d="M46,32 L52,30 M44,38 L50,37 M46,45 L53,44 M72,28 L78,30 M74,35 L80,36 M71,43 L77,45"/>
      </g>
      <path d="M39,33 C46,35 53,35 61,34 C70,33 77,34 81,36" fill="none" stroke="#6b4a24" stroke-width="3" opacity="0.85"/>
      <path d="M39,33 C46,35 53,35 61,34" fill="none" stroke="#c08c4e" stroke-width="1" opacity="0.8"/>
      <path d="M40,47 C48,50 58,50 67,49 C73,48 78,47 82,45" fill="none" stroke="#6b4a24" stroke-width="2.6" opacity="0.85"/>
      <g fill="#f0d9a0" opacity="0.9">
        <path d="M39,20 L32,16 L36,24 Z"/><path d="M84,26 L90,22 L87,30 Z"/><path d="M40,50 L32,54 L38,55 Z"/><path d="M83,46 L91,50 L85,52 Z"/>
      </g>
    </g>
    <g transform="translate(44 26) rotate(24)">
      <polygon points="-8,0 -2,-3 10,-2 10,2 -2,3" fill="url(#barrage-blade)" stroke="#ffffff" stroke-width="0.7"/>
      <rect x="-10" y="-4.5" width="3.5" height="9" rx="1.2" fill="#e5bf62"/>
      <rect x="-16" y="-2.6" width="6.5" height="5.2" rx="1.6" fill="#4a2f1c"/>
      <circle cx="-18" cy="0" r="1.8" fill="#e5bf62"/>
    </g>
    <g transform="translate(64 46) rotate(-16)">
      <polygon points="-16,0 -8,-2.6 8,-2 8,2 -8,2.6" fill="url(#barrage-blade)" stroke="#ffffff" stroke-width="0.7"/>
      <rect x="-19" y="-4" width="3.5" height="8" rx="1.2" fill="#e5bf62"/>
      <rect x="-25" y="-2.4" width="6.5" height="4.8" rx="1.6" fill="#4a2f1c"/>
      <circle cx="-27" cy="0" r="1.7" fill="#e5bf62"/>
    </g>
    <g transform="translate(94 58) rotate(-32)">
      <polygon points="-22,0 -10,-2.8 8,-2.2 8,2.2 -10,2.8" fill="url(#barrage-blade)" stroke="#ffffff" stroke-width="0.8"/>
      <rect x="-26" y="-4.4" width="4" height="8.8" rx="1.4" fill="#e5bf62"/>
      <rect x="-33" y="-2.6" width="7" height="5.2" rx="1.7" fill="#4a2f1c"/>
      <circle cx="-35" cy="0" r="1.8" fill="#e5bf62"/>
    </g>
    <g stroke="#ffe3c4" stroke-linecap="round" fill="none" opacity="0.6">
      <path d="M100,48 C106,52 110,56 112,60" stroke-width="1.6" stroke-dasharray="2 4"/>
      <path d="M104,52 C108,55 111,58 113,62" stroke-width="1" stroke-dasharray="1 4"/>
    </g>
    <g stroke="#fff3c4" stroke-width="1.6" stroke-linecap="round">
      <path d="M52,18 L50,12"/><path d="M60,16 L60,10"/><path d="M68,19 L72,14"/>
      <path d="M74,50 L79,53"/><path d="M58,54 L56,60"/>
    </g>
    <polygon points="60,8 61.6,12 65.5,13 61.6,14.4 60,18.5 58.4,14.4 54.5,13 58.4,12" fill="#fff3c4" opacity="0.9"/>
    <polygon points="76,52 77.4,55.4 80.5,56.4 77.4,57.6 76,61 74.6,57.6 71.5,56.4 74.6,55.4" fill="#fff3c4" opacity="0.8"/>
    <g fill="#c9a860" opacity="0.9">
      <polygon points="36,24 30,20 34,28"/><polygon points="86,38 92,34 89,42"/><polygon points="36,44 28,46 34,48"/>
    </g>
    <circle cx="86" cy="20" r="1.5" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="28" cy="62" r="1.2" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Lifedrinker: a fat leech clamps onto an armored arm's wound, its skin red with
  // what it has taken, while green life-light beads off its raised tail.
  lifedrinker: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="lifedrinker-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#5a1424"/><stop offset="100%" stop-color="#180610"/></radialGradient>
      <linearGradient id="lifedrinker-leech" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#6a2a24"/><stop offset="45%" stop-color="#4a3a26"/><stop offset="100%" stop-color="#2e3a1e"/></linearGradient>
      <linearGradient id="lifedrinker-arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e3850"/><stop offset="55%" stop-color="#55627d"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <radialGradient id="lifedrinker-heal" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#b8ffd0" stop-opacity="0.8"/><stop offset="100%" stop-color="#3f9e63" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#lifedrinker-bg)"/>
    <circle cx="78" cy="20" r="17" fill="url(#lifedrinker-heal)" opacity="0.8"/>
    <g transform="translate(22 64) rotate(-10)">
      <path d="M-20,-10 C-8,-14 20,-14 32,-7 L34,8 C18,15 -8,15 -22,9 Z" fill="url(#lifedrinker-arm)" stroke="#c7d2e8" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M-20,-10 C-8,-14 20,-14 32,-7" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M-12,-12 V11 M2,-13 V12" stroke="#2e3850" stroke-width="1.2" opacity="0.75"/>
      <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.4"><circle cx="-6" cy="-11" r="1"/><circle cx="8" cy="-11.5" r="1"/><circle cx="-6" cy="10" r="1"/><circle cx="8" cy="10.5" r="1"/></g>
    </g>
    <path d="M6,52 L10,55 L13,51 L17,55 L20,51.5 L24,55 L28,52 L26,58 L22,56.5 L19,60 L16,56.5 L12,59 L9,56 Z" fill="#7a1020" stroke="#ff9aa6" stroke-width="1" stroke-linejoin="round"/>
    <path d="M9,54 L13,55.5 L17,54 L21,55.5 L25,54" stroke="#e5384d" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.5">
      <path d="M14,60 C15.2,62 15.6,63.2 15.6,64 a2.2,1.9 0 1 1 -4.4,0 C11.2,63.2 12,62 14,60 Z"/>
      <path d="M23,64 C23.8,65.6 24,66.6 24,67.2 a1.8,1.5 0 1 1 -3.6,0 C20.4,66.6 21,65.6 22,64 Z"/>
      <circle cx="26" cy="62" r="1.1"/>
    </g>
    <path d="M30,53 C42,60 54,50 57,40 C60,28 66,18 76,19" stroke="#10180c" stroke-width="10.5" fill="none" stroke-linecap="round"/>
    <path d="M30,53 C42,60 54,50 57,40 C60,28 66,18 76,19" stroke="url(#lifedrinker-leech)" stroke-width="7.6" fill="none" stroke-linecap="round"/>
    <path d="M31,53 C41,56 50,49 54,41 C57,33 62,24 70,20" stroke="#c94044" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g fill="#1e2412" opacity="0.55">
      <ellipse cx="38" cy="55.5" rx="4.2" ry="1.1" transform="rotate(18 38 55.5)"/>
      <ellipse cx="47" cy="52" rx="4.2" ry="1.1" transform="rotate(-22 47 52)"/>
      <ellipse cx="54" cy="45" rx="4.2" ry="1.1" transform="rotate(-58 54 45)"/>
      <ellipse cx="58" cy="35" rx="4.2" ry="1.1" transform="rotate(-74 58 35)"/>
      <ellipse cx="62" cy="26" rx="4.2" ry="1.1" transform="rotate(-44 62 26)"/>
      <ellipse cx="69" cy="20" rx="4.2" ry="1.1" transform="rotate(-14 69 20)"/>
    </g>
    <ellipse cx="30" cy="53" rx="5" ry="4" transform="rotate(-30 30 53)" fill="#4a2a22" stroke="#a06a5a" stroke-width="1.1"/>
    <ellipse cx="30" cy="53" rx="2.6" ry="2" transform="rotate(-30 30 53)" fill="#1e1210"/>
    <g fill="#e8d8c8">
      <polygon points="26.4,50.6 28.4,50.2 27.4,52"/>
      <polygon points="33,52 33.6,54 31.6,53.4"/>
      <polygon points="28,56.6 29.8,55.6 29.4,57.6"/>
    </g>
    <circle cx="77" cy="19" r="4.6" fill="#2e3a1e" stroke="#a8ef5a" stroke-width="1.5"/>
    <circle cx="77" cy="19" r="2.4" fill="#10180c"/>
    <circle cx="77" cy="19" r="1.2" fill="#a8ef5a" opacity="0.85"/>
    <path d="M79,23 C80,25.4 80,27 80,28 a2.4,2 0 1 1 -4.8,0 C75.2,27 76,25.4 77,23 Z" fill="#a8ef5a" stroke="#eaffd9" stroke-width="0.6"/>
    <g stroke="#a8ef5a" stroke-linecap="round" fill="none" opacity="0.85">
      <path d="M76,13 C80,9 84,8 88,9" stroke-width="1.6"/>
      <path d="M80,20 C85,19 88,16 90,13" stroke-width="1.3"/>
      <path d="M82,24 C86,24 89,22 92,19" stroke-width="1" opacity="0.7"/>
    </g>
    <g fill="#a8ef5a" stroke="#eaffd9" stroke-width="0.4">
      <path d="M88,8 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.9"/>
      <circle cx="92" cy="18" r="1.3" opacity="0.8"/>
      <circle cx="86" cy="28" r="1" opacity="0.6"/>
    </g>
    <circle cx="78" cy="20" r="10" fill="none" stroke="#3f9e63" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.6"/>
    <circle cx="30" cy="20" r="1.4" fill="#ff9aa6" opacity="0.6"/>
    <circle cx="100" cy="60" r="1.1" fill="#a8ef5a" opacity="0.5"/>
  </svg>`,
  // Gambit: a golden balance tipped hard to the blade side, the light pan
  // holding a bleeding heart - ten damage weighed against four of your own life.
  gambit: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="gambit-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#5a2a14"/><stop offset="100%" stop-color="#1a0a08"/></radialGradient>
      <linearGradient id="gambit-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="45%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#b07a26"/></linearGradient>
      <linearGradient id="gambit-pan" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
      <linearGradient id="gambit-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#gambit-bg)"/>
    <circle cx="104" cy="56" r="16" fill="rgba(255,210,120,0.16)"/>
    <circle cx="16" cy="46" r="14" fill="rgba(229,56,77,0.16)"/>
    <rect x="57.4" y="30" width="5.2" height="34" fill="url(#gambit-gold)" stroke="#5a3a14" stroke-width="0.6"/>
    <path d="M43,70 H77 L72,63 H48 Z" fill="url(#gambit-gold)" stroke="#5a3a14" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M48,63 H72" stroke="#fff3cf" stroke-width="1" opacity="0.7"/>
    <g transform="rotate(10 60 32)">
      <rect x="14" y="29.4" width="92" height="5.2" rx="2.6" fill="url(#gambit-gold)" stroke="#5a3a14" stroke-width="0.7"/>
      <path d="M18,31 H102" stroke="#fff3cf" stroke-width="0.9" opacity="0.6"/>
      <circle cx="14" cy="32" r="3.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <circle cx="106" cy="32" r="3.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <circle cx="60" cy="32" r="4.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <path d="M60,28 L57,21 L60,15 L63,21 Z" fill="url(#gambit-gold)" stroke="#5a3a14" stroke-width="0.6"/>
    <g stroke="#d6b25a" stroke-width="1.1" fill="none" opacity="0.9">
      <path d="M13,25 L6,45 M13,25 L22,45 M21,42 H2"/>
      <path d="M101,41 L94,62 M101,41 L110,62 M108,59 H90"/>
    </g>
    <path d="M1,45 C1,57 23,57 23,45 Z" fill="url(#gambit-pan)" stroke="#5a3a14" stroke-width="0.8"/>
    <path d="M4,46 C6,53 18,53 20,46" fill="none" stroke="#fff3cf" stroke-width="1" opacity="0.6"/>
    <path d="M89,62 C89,74 113,74 113,62 Z" fill="url(#gambit-pan)" stroke="#5a3a14" stroke-width="0.8"/>
    <path d="M92,63 C94,70 108,70 110,63" fill="none" stroke="#fff3cf" stroke-width="1" opacity="0.6"/>
    <g transform="translate(13 36)">
      <path d="M0,7 C-6,2.4 -8,-2 -5.4,-4.9 C-3,-7.8 0,-5.4 0,-3 C0,-5.4 3,-7.8 5.4,-4.9 C8,-2 6,2.4 0,7 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="1"/>
      <path d="M-2,-1.5 L1.2,0.4 L-1,2.6" stroke="#7d1a24" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M13,44 C12.4,47 12.8,49 14,50 a2.2,1.9 0 1 1 -4.4,0 C10.4,48.4 11.6,46.4 13,44 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6"/>
    <ellipse cx="12" cy="45" rx="7" ry="2" fill="#a81024" opacity="0.7"/>
    <g transform="translate(101 60)">
      <polygon points="0,-22 3.4,-14 3,2 -3,2 -3.4,-14" fill="url(#gambit-blade)" stroke="#ffffff" stroke-width="0.8"/>
      <polygon points="0,-22 3.4,-14 3,2 0,2" fill="#8d9bb4"/>
      <rect x="-8" y="2" width="16" height="3.6" rx="1.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
      <rect x="-2.4" y="5.6" width="4.8" height="7" rx="1.3" fill="#4a2f1c"/>
      <circle cx="0" cy="14.6" r="2.2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.6"/>
    </g>
    <g stroke="#ffe9a8" stroke-linecap="round" opacity="0.8">
      <path d="M110,38 L116,36" stroke-width="1.6"/><path d="M107,32 L112,28" stroke-width="1.2"/><path d="M97,32 L96,26" stroke-width="1.2"/>
    </g>
    <polygon points="108,34 109.4,38 113,39 109.4,40.4 108,44 106.6,40.4 103,39 106.6,38" fill="#fff3c4" opacity="0.9"/>
    <circle cx="30" cy="16" r="1.5" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="90" cy="14" r="1.1" fill="#ff9aa6" opacity="0.5"/>
    <circle cx="26" cy="62" r="1" fill="#ffe9a8" opacity="0.5"/>
  </svg>`,
  // Plague Dart: a glass-tipped dart buried in a slab, its broken bulb leaking
  // green plague that curls up in two tick-rings - the poison that bites again
  // at the enemy's turn.
  plaguedart: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="plaguedart-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#2f5a2a"/><stop offset="100%" stop-color="#0c1c10"/></radialGradient>
      <linearGradient id="plaguedart-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5a6a52"/><stop offset="100%" stop-color="#2a3428"/></linearGradient>
      <linearGradient id="plaguedart-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7ed957"/><stop offset="60%" stop-color="#b6f79d"/><stop offset="100%" stop-color="#eaffd9"/></linearGradient>
      <linearGradient id="plaguedart-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#b79a5c"/><stop offset="100%" stop-color="#f4e6c0"/></linearGradient>
      <radialGradient id="plaguedart-mist" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#a8ef5a" stop-opacity="0.55"/><stop offset="100%" stop-color="#3f8f2a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#plaguedart-bg)"/>
    <circle cx="60" cy="40" r="24" fill="url(#plaguedart-mist)" opacity="0.7"/>
    <g transform="translate(66 60) rotate(-6)">
      <path d="M-26,-6 L-4,-14 L22,-6 L18,8 L-8,14 L-28,6 Z" fill="url(#plaguedart-stone)" stroke="#8a9a7a" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M-22,-2 L-4,-8 L12,-2" fill="none" stroke="#3a4436" stroke-width="1.1" opacity="0.8"/>
      <path d="M2,-10 L-2,2 L6,6 L2,12" fill="none" stroke="#1e2a1a" stroke-width="1.3" opacity="0.85"/>
      <path d="M-14,2 L-6,0 L-2,6" fill="none" stroke="#1e2a1a" stroke-width="1" opacity="0.7"/>
      <ellipse cx="2" cy="0" rx="16" ry="7" fill="#6aa84a" opacity="0.3"/>
      <ellipse cx="-2" cy="4" rx="8" ry="3.4" fill="#a8ef5a" opacity="0.25"/>
    </g>
    <g transform="translate(16 12) rotate(33)">
      <path d="M4,0 L-4,-7 L0,-1 L-4,5 Z" fill="#3a5a2a" stroke="#a8ef5a" stroke-width="0.8"/>
      <path d="M6,0 L-2,-6 L2,-1 L-2,4 Z" fill="#2e4a1e" stroke="#a8ef5a" stroke-width="0.8" opacity="0.9"/>
      <rect x="6" y="-1.5" width="28" height="3" rx="1.5" fill="url(#plaguedart-shaft)" stroke="#fff8e0" stroke-width="0.6"/>
      <g stroke="#3a5a2a" stroke-width="0.9" opacity="0.8"><path d="M14,-2 V2"/><path d="M17,-2 V2"/><path d="M20,-2 V2"/></g>
      <ellipse cx="35" cy="0" rx="5" ry="3.6" fill="url(#plaguedart-glass)" stroke="#eaffd9" stroke-width="0.8"/>
      <path d="M33,-2.4 C34,-1 34,1 33,2.4" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
      <path d="M39,-2 L46,0 L39,2 L41,0 Z" fill="#b6f79d" stroke="#eaffd9" stroke-width="0.6"/>
      <path d="M40,2 L44,4 L41,6" fill="#7ed957" stroke="#eaffd9" stroke-width="0.5"/>
    </g>
    <path d="M56,38 C58,42 58,46 56,50" stroke="#7ed957" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M56,50 C55,53 56,56 58,58" stroke="#b6f79d" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g fill="#7ed957" stroke="#eaffd9" stroke-width="0.4">
      <path d="M55,42 C56.4,44.6 57,46.4 57,47.6 a2.6,2.2 0 1 1 -5.2,0 C51.8,46.4 52.6,44.6 55,42 Z"/>
      <circle cx="50" cy="54" r="1.3"/>
      <circle cx="60" cy="52" r="1"/>
    </g>
    <g fill="none" stroke="#a8ef5a" stroke-linecap="round">
      <path d="M44,48 C36,40 38,28 48,22 C56,17 66,20 68,28" stroke-width="2.2" opacity="0.8"/>
      <path d="M48,52 C40,46 40,36 47,30" stroke-width="1.4" opacity="0.55"/>
      <path d="M60,46 C66,40 66,30 60,24" stroke-width="1.6" opacity="0.6"/>
    </g>
    <g>
      <circle cx="48" cy="22" r="5.4" fill="rgba(168,239,90,0.25)" stroke="#a8ef5a" stroke-width="1.2"/>
      <circle cx="48" cy="22" r="2" fill="#c9ff9a"/>
      <path d="M48,15.5 V17.4 M48,26.6 V28.5 M41.5,22 H43.4 M52.6,22 H54.5" stroke="#a8ef5a" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g>
      <circle cx="66" cy="27" r="4.6" fill="rgba(168,239,90,0.22)" stroke="#a8ef5a" stroke-width="1.1"/>
      <circle cx="66" cy="27" r="1.7" fill="#c9ff9a"/>
      <path d="M66,21.5 V23.2 M66,30.8 V32.5 M60.5,27 H62.2 M69.8,27 H71.5" stroke="#a8ef5a" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g fill="#a8ef5a">
      <circle cx="34" cy="30" r="1.2" opacity="0.7"/><circle cx="42" cy="12" r="1" opacity="0.6"/><circle cx="80" cy="34" r="1.1" opacity="0.6"/><circle cx="86" cy="20" r="0.9" opacity="0.5"/><circle cx="30" cy="44" r="0.9" opacity="0.5"/>
    </g>
    <g fill="#3f8f2a" opacity="0.5">
      <circle cx="20" cy="60" r="3"/><circle cx="12" cy="52" r="2"/><circle cx="92" cy="52" r="2.4"/>
    </g>
  </svg>`,
  // Wrecking Ball: a spiked iron pendulum bursts clean through a ward pane, the
  // chain still taut, crystal shards spraying off the hole - wards take it double.
  wreckingball: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wreckingball-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="40%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#3e4862"/></linearGradient>
      <linearGradient id="wreckingball-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(200,245,255,0.65)"/><stop offset="100%" stop-color="rgba(70,140,220,0.25)"/></linearGradient>
      <radialGradient id="wreckingball-hit" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="45%" stop-color="#9fe8ff" stop-opacity="0.5"/><stop offset="100%" stop-color="#5a8fd6" stop-opacity="0"/></radialGradient>
      <linearGradient id="wreckingball-chain" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#dfe7f2"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,80,0.28)"/>
    <circle cx="64" cy="40" r="20" fill="url(#wreckingball-hit)" opacity="0.55"/>
    <g stroke="#ffe3c4" stroke-linecap="round" fill="none" opacity="0.4">
      <path d="M4,30 H22" stroke-width="1.4"/><path d="M2,38 H18" stroke-width="1.8"/><path d="M6,46 H20" stroke-width="1.2"/>
    </g>
    <g stroke-linecap="round" fill="none">
      <g transform="translate(6 6) rotate(24)">
        <ellipse cx="0" cy="0" rx="6" ry="3.6" stroke="#3e4862" stroke-width="4.4"/>
        <ellipse cx="11" cy="0" rx="3.6" ry="5.8" stroke="#3e4862" stroke-width="4.2"/>
        <ellipse cx="22" cy="0" rx="6" ry="3.6" stroke="#3e4862" stroke-width="4.4"/>
        <ellipse cx="33" cy="0" rx="3.6" ry="5.8" stroke="#3e4862" stroke-width="4.2"/>
        <ellipse cx="44" cy="0" rx="6" ry="3.6" stroke="#3e4862" stroke-width="4.4"/>
        <ellipse cx="55" cy="0" rx="3.6" ry="5.8" stroke="#3e4862" stroke-width="4.2"/>
        <ellipse cx="0" cy="0" rx="6" ry="3.6" stroke="url(#wreckingball-chain)" stroke-width="2.4"/>
        <ellipse cx="11" cy="0" rx="3.6" ry="5.8" stroke="#dfe7f2" stroke-width="2.2"/>
        <ellipse cx="22" cy="0" rx="6" ry="3.6" stroke="url(#wreckingball-chain)" stroke-width="2.4"/>
        <ellipse cx="33" cy="0" rx="3.6" ry="5.8" stroke="#dfe7f2" stroke-width="2.2"/>
        <ellipse cx="44" cy="0" rx="6" ry="3.6" stroke="url(#wreckingball-chain)" stroke-width="2.4"/>
        <ellipse cx="55" cy="0" rx="3.6" ry="5.8" stroke="#dfe7f2" stroke-width="2.2"/>
      </g>
    </g>
    <g transform="rotate(-8 42 40)">
      <polygon points="42,12 60,22 60,46 42,58 24,48 24,24" fill="url(#wreckingball-ward)" stroke="#bfe4ff" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="42,18 54,25 54,43 42,51 30,43 30,25" fill="none" stroke="#9fe8ff" stroke-width="1" opacity="0.6"/>
      <path d="M38,28 L46,34 L38,40 M46,28 L38,34" stroke="#bfe4ff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      <path d="M60,22 L54,32 L58,38 L50,46 L60,46" fill="none" stroke="#eaffff" stroke-width="1.6" stroke-linejoin="round" opacity="0.9"/>
      <path d="M60,22 L54,32 L58,38" fill="none" stroke="#5a8fd6" stroke-width="1" stroke-linejoin="round" opacity="0.8"/>
      <path d="M54,32 L46,28 M58,38 L50,40 M50,46 L44,52" fill="none" stroke="#eaffff" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
      <path d="M54,32 L50,24 M58,38 L64,34 M50,46 L46,42" fill="none" stroke="#9fe8ff" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>
      <g fill="#bfe4ff" stroke="#eaffff" stroke-width="0.4">
        <circle cx="42" cy="15" r="1"/><circle cx="57" cy="24" r="1"/><circle cx="57" cy="44" r="1"/><circle cx="42" cy="55" r="1"/><circle cx="27" cy="45" r="1"/><circle cx="27" cy="27" r="1"/>
      </g>
    </g>
    <g transform="translate(74 44)">
      <circle cx="0" cy="0" r="22" fill="rgba(20,20,30,0.4)"/>
      <circle cx="0" cy="0" r="20" fill="url(#wreckingball-iron)" stroke="#f4f8ff" stroke-width="2"/>
      <path d="M-14,-9 C-8,-16 2,-18 9,-14 C2,-12 -4,-7 -6,-1 C-8,5 -6,10 0,15 C-6,15 -13,11 -16,5 C-18,0 -17,-5 -14,-9 Z" fill="#ffffff" opacity="0.35"/>
      <path d="M-20,0 C-16,9 -8,16 2,18" fill="none" stroke="#3e4862" stroke-width="2" opacity="0.7"/>
      <path d="M-2,-19 C6,-17 13,-11 16,-3" fill="none" stroke="#2e3850" stroke-width="1.6" opacity="0.6"/>
      <g fill="#2e3850" opacity="0.85">
        <circle cx="-12" cy="10" r="1.6"/><circle cx="-4" cy="17" r="1.6"/><circle cx="7" cy="15" r="1.6"/><circle cx="14" cy="7" r="1.6"/><circle cx="13" cy="-6" r="1.6"/><circle cx="2" cy="-14" r="1.6"/><circle cx="-10" cy="-9" r="1.6"/>
      </g>
      <g stroke="#3e4862" stroke-width="1.4" opacity="0.8">
        <path d="M-17,-4 L-6,-1 M-6,19 L2,10 M17,2 L7,4"/>
      </g>
      <path d="M-8,8 L-4,12 L-7,15" fill="none" stroke="#9fe8ff" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <g transform="translate(-17 4) rotate(-30)">
        <polygon points="0,-8 5,-2 3,7 -4,8 -6,1" fill="url(#wreckingball-ward)" stroke="#bfe4ff" stroke-width="1"/>
        <path d="M0,-4 L2,0 L-1,4" fill="none" stroke="#eaffff" stroke-width="0.8" stroke-linecap="round"/>
      </g>
      <path d="M-18,-10 C-16,-15 -12,-19 -6,-21" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <path d="M-6,-21 L-10,-27 M-13,-19 L-18,-24" stroke="#c7d2e8" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <circle cx="-17" cy="-14" r="3.4" fill="none" stroke="#3e4862" stroke-width="4"/>
      <circle cx="-17" cy="-14" r="3.4" fill="none" stroke="#dfe7f2" stroke-width="2"/>
    </g>
    <g stroke="#ffe3c4" stroke-linecap="round" fill="none" opacity="0.35">
      <path d="M40,60 C48,66 60,70 74,70" stroke-width="1.6"/>
      <path d="M36,52 C42,58 52,62 62,63" stroke-width="1.2"/>
    </g>
    <g fill="rgba(190,240,255,0.55)" stroke="#bfe4ff" stroke-width="0.8">
      <polygon points="76,16 82,13 81,20"/>
      <polygon points="96,26 101,24 100,30"/>
      <polygon points="96,58 101,61 95,64"/>
      <polygon points="78,70 83,68 82,73"/>
      <polygon points="58,12 62,15 57,18"/>
      <polygon points="56,66 61,65 59,70"/>
    </g>
    <g fill="none" stroke="#9fe8ff" stroke-linecap="round" opacity="0.7">
      <path d="M50,10 L46,4" stroke-width="1.4"/><path d="M44,58 L38,62" stroke-width="1.2"/><path d="M92,12 L96,6" stroke-width="1.2"/>
    </g>
    <g transform="translate(32 66)" fill="#8d9bb4" opacity="0.4">
      <circle cx="0" cy="0" r="6"/><circle cx="10" cy="2" r="4"/><circle cx="-10" cy="2" r="4"/>
    </g>
    <circle cx="24" cy="22" r="1.5" fill="#ffe9a8" opacity="0.6"/>
    <circle cx="104" cy="42" r="1.2" fill="#bfe4ff" opacity="0.5"/>
  </svg>`,
  // Riposte: a torn crimson gash in the upper corner has swallowed a rapier's
  // grip, and the bright blade comes thrusting out of the wound itself - the
  // hit you took is what arms the answer. Two gold chevrons mark the extra bite.
  riposte: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="riposte-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#5c1a20"/><stop offset="100%" stop-color="#160508"/></radialGradient>
      <linearGradient id="riposte-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#7a899f"/></linearGradient>
      <linearGradient id="riposte-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="50%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#c99a3a"/></linearGradient>
      <linearGradient id="riposte-wound" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5a0610"/><stop offset="55%" stop-color="#b31f34"/><stop offset="100%" stop-color="#ff8a96"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#riposte-bg)"/>
    <circle cx="60" cy="40" r="29" fill="none" stroke="#ff8a96" stroke-width="0.9" stroke-dasharray="2 5" opacity="0.28"/>
    <g stroke="#ffd9c2" stroke-linecap="round" fill="none">
      <path d="M18,60 C30,57 38,51 46,45" stroke-width="1.3" stroke-dasharray="3 5" opacity="0.4"/>
      <path d="M14,48 C26,45 34,41 40,37" stroke-width="1" stroke-dasharray="2 5" opacity="0.28"/>
    </g>
    <path d="M13,8 L20,13 L24,11 L30,17 L36,19 L39,25 L46,30 L43,34 L35,31 L30,27 L23,27 L18,21 L15,15 Z" fill="url(#riposte-wound)"/>
    <path d="M14,9 L20,14 L24,12 L31,18 L37,20 L40,26 L45,31" stroke="#3a040c" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M15,11 L21,15 L26,14 L32,19 L38,22 L41,27" stroke="#ff9aa6" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M24,20 L22,25 M31,23 L29,28" stroke="#7d1020" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <ellipse cx="42" cy="31" rx="6" ry="3.2" transform="rotate(38 42 31)" fill="#5a0610" opacity="0.85"/>
    <ellipse cx="49" cy="35" rx="7" ry="4" transform="rotate(40 49 35)" fill="#5a0610" opacity="0.8"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
      <path d="M22,32 C24,35 25,37 25,38.4 a2.6,2.3 0 1 1 -5.2,0 C19.8,37 21,35 22,32 Z" opacity="0.9"/>
      <circle cx="18" cy="40" r="1.3" opacity="0.7"/>
      <circle cx="27" cy="42" r="1" opacity="0.55"/>
    </g>
    <g transform="translate(44 34) rotate(32)">
      <path d="M4,-5 L50,-2.4 L62,0 L50,2.4 L4,5 Z" fill="#e5384d" opacity="0.25"/>
      <polygon points="8,-3.2 48,-1.4 58,0 48,1.4 8,3.2" fill="url(#riposte-steel)" stroke="#fff6e8" stroke-width="0.7" stroke-linejoin="round"/>
      <path d="M8,3.2 L48,1.4 L58,0 L8,0 Z" fill="#7a899f" opacity="0.5"/>
      <path d="M9,-0.8 H50" stroke="#ffffff" stroke-width="0.8" opacity="0.8"/>
      <path d="M18,-2.6 L21,-1.4 L19,0.4" fill="none" stroke="#55627d" stroke-width="0.9" opacity="0.8"/>
      <ellipse cx="4" cy="0" rx="4.5" ry="9.5" fill="rgba(229,191,98,0.3)" stroke="#c99a3a" stroke-width="1"/>
      <path d="M7,-10 C1,-6 1,6 7,10" fill="none" stroke="url(#riposte-gold)" stroke-width="2.8" stroke-linecap="round"/>
      <rect x="-10" y="-2.6" width="12" height="5.2" rx="2.2" fill="#4a2f1c" stroke="#d6a86a" stroke-width="0.7"/>
      <path d="M-8,-1.8 V1.8 M-5,-1.8 V1.8 M-2,-1.8 V1.8" stroke="#c99a3a" stroke-width="0.9"/>
      <circle cx="-11" cy="0" r="3" fill="url(#riposte-gold)" stroke="#fff3cf" stroke-width="0.7"/>
      <g stroke="#ffe9a8" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M28,-13 L34,-9 L28,-5" opacity="0.95"/>
        <path d="M37,-13 L43,-9 L37,-5" opacity="0.55"/>
      </g>
    </g>
    <g stroke="#fff3c4" stroke-linecap="round" fill="none">
      <path d="M49,28 L53,22" stroke-width="1.6" opacity="0.9"/>
      <path d="M39,25 L35,21" stroke-width="1.3" opacity="0.7"/>
      <path d="M55,39 L61,41" stroke-width="1.3" opacity="0.7"/>
    </g>
    <polygon points="51,18 53,23 58,24 54,27 55,32 51,29 47,32 48,27 44,24 49,23" fill="#fff3c4" stroke="#ffd166" stroke-width="0.7" opacity="0.9" transform="translate(51 25) scale(0.72) translate(-51 -25)"/>
    <circle cx="24" cy="54" r="1.4" fill="#ff9aa6" opacity="0.6"/>
    <circle cx="88" cy="24" r="1.2" fill="#ff9aa6" opacity="0.45"/>
  </svg>`,
  // Hemorrhage: an iron hook buried in a fat bead of blood, a violet curse
  // winding around it in three fading turns while smaller drops keep falling -
  // the wound that ticks on its own at the enemy's turn start.
  hemorrhage: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="hemorrhage-bg" cx="50%" cy="44%" r="62%"><stop offset="0%" stop-color="#5a1020"/><stop offset="100%" stop-color="#14040a"/></radialGradient>
      <linearGradient id="hemorrhage-blood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff9aa6"/><stop offset="40%" stop-color="#e5384d"/><stop offset="100%" stop-color="#7d1020"/></linearGradient>
      <linearGradient id="hemorrhage-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="45%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#2e3850"/></linearGradient>
      <radialGradient id="hemorrhage-curse" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d6bcff" stop-opacity="0.45"/><stop offset="100%" stop-color="#d6bcff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="58" cy="40" r="34" fill="url(#hemorrhage-bg)"/>
    <circle cx="52" cy="44" r="30" fill="url(#hemorrhage-curse)"/>
    <path d="M38,54 C34,62 44,66 52,63 C62,60 66,52 63,41 C60,31 55,25 50,20" fill="none" stroke="#3a1a52" stroke-width="3.6" stroke-linecap="round" opacity="0.8"/>
    <path d="M38,54 C34,62 44,66 52,63 C62,60 66,52 63,41 C60,31 55,25 50,20" fill="none" stroke="#d6bcff" stroke-width="1.8" stroke-linecap="round" opacity="0.9"/>
    <path d="M38,54 C34,62 44,66 52,63 C62,60 66,52 63,41 C60,31 55,25 50,20" fill="none" stroke="#f0e8ff" stroke-width="0.6" stroke-linecap="round" opacity="0.8"/>
    <g fill="#e8dcff">
      <path d="M52,60.5 L54.5,63 L52,65.5 L49.5,63 Z" opacity="0.95"/>
      <path d="M66,47 L68.5,49.5 L66,52 L63.5,49.5 Z" opacity="0.7"/>
      <path d="M57,25.5 L59.5,28 L57,30.5 L54.5,28 Z" opacity="0.5"/>
    </g>
    <path d="M48,22 C55,33 60,42 60,49 a11,10 0 1 1 -22,0 C38,42 43,33 48,22 Z" fill="url(#hemorrhage-blood)" stroke="#ffd9d2" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M48,22 C55,33 60,42 60,49 a11,10 0 0 1 -11,10 C56,52 57,42 48,22 Z" fill="#7d1020" opacity="0.4"/>
    <ellipse cx="50" cy="53" rx="6.5" ry="3.4" fill="#6e0a18" opacity="0.55"/>
    <ellipse cx="43.5" cy="45" rx="2.2" ry="5" transform="rotate(22 43.5 45)" fill="#ffffff" opacity="0.4"/>
    <circle cx="42" cy="38" r="1.2" fill="#ffffff" opacity="0.55"/>
    <path d="M43,36 C40,41 39,46 41,52" stroke="#ffd0d8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M55,29 C52,31 50,33 49,35" stroke="#4a0610" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75"/>
    <path d="M62,6 C62,20 58,28 50,34 C44,39 42,46 45,53" fill="none" stroke="#141821" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M62,6 C62,20 58,28 50,34 C44,39 42,46 45,53" fill="none" stroke="url(#hemorrhage-iron)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M60.6,8 C60.6,20 56.6,27 48.6,33" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.6"/>
    <path d="M45,53 L38,47 L41,55 Z" fill="url(#hemorrhage-iron)" stroke="#e8eef8" stroke-width="0.6" stroke-linejoin="round"/>
    <path d="M40,49 L43,52" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>
    <path d="M45,53 C41,49 38,50 37,54" fill="none" stroke="#ff9aa6" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>
    <path d="M60,10 C56,4 64,0 68,4" fill="none" stroke="#b48ef0" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
    <path d="M54,59 C52,63 53,66 56,67 C60,68 62,64 66,63 C70,62 72,65 76,63" fill="none" stroke="#c21e36" stroke-width="1.6" stroke-linecap="round"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M56,64 C58,67 59,69 59,70.4 a3.2,2.8 0 1 1 -6.4,0 C52.6,69 54,67 56,64 Z"/>
      <path d="M67,61 C68.7,63.5 69.5,65 69.5,66.2 a2.6,2.3 0 1 1 -5.2,0 C64.3,65 65.3,63.5 67,61 Z" opacity="0.85"/>
      <path d="M77,61 C78.3,63 78.9,64.1 78.9,65 a1.9,1.7 0 1 1 -3.8,0 C75.1,64.1 75.7,63 77,61 Z" opacity="0.65"/>
    </g>
    <g fill="none" stroke="#ff9aa6" stroke-width="1">
      <ellipse cx="56" cy="73" rx="5" ry="1.5" opacity="0.45"/>
      <ellipse cx="67" cy="69" rx="3.8" ry="1.1" opacity="0.3"/>
      <ellipse cx="77" cy="67.5" rx="2.6" ry="0.9" opacity="0.2"/>
    </g>
    <path d="M42,58 C38,61 34,60 32,57" fill="none" stroke="#e5384d" stroke-width="1.1" stroke-linecap="round" opacity="0.6"/>
    <circle cx="84" cy="26" r="1.5" fill="#d6bcff" opacity="0.6"/>
    <circle cx="90" cy="40" r="1.1" fill="#ff9aa6" opacity="0.5"/>
    <circle cx="22" cy="52" r="1.3" fill="#ff9aa6" opacity="0.45"/>
  </svg>`,
};
