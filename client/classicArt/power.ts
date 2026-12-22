import type { CardId } from '../../shared/types';

/** Hand-crafted power icons for the classic set. */
export const CLASSIC_POWER_ART: Partial<Record<CardId, string>> = {
  // Sharpen: a straight razor drawn down a hanging leather strop, its fresh
  // edge glowing gold. A hair falls away split in two, and sparks mark the bite.
  sharpen: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="sharpen-leather" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#4a2c12"/><stop offset="45%" stop-color="#a8763e"/><stop offset="100%" stop-color="#4a2c12"/></linearGradient>
      <linearGradient id="sharpen-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f6faff"/><stop offset="55%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#6c7994"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,214,120,0.26)"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#ffe9a8" stroke-width="1" stroke-dasharray="2 6" opacity="0.3"/>
    <g transform="rotate(14 59.5 40)">
      <circle cx="59.5" cy="-3" r="5" fill="none" stroke="#8a5a2a" stroke-width="2.4"/>
      <circle cx="59.5" cy="-3" r="5" fill="none" stroke="#e8c48a" stroke-width="1" stroke-dasharray="5 12"/>
      <path d="M53,2 L66,2 L64,78 L55,78 Z" fill="url(#sharpen-leather)" stroke="#c99a3a" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M55.8,5 L62.4,5 L60.8,73 L57.8,73 Z" fill="#b8895a"/>
      <path d="M58.8,8 V70" stroke="#e8c48a" stroke-width="0.9" stroke-dasharray="2 3.4" opacity="0.7"/>
      <path d="M54.2,6 L55.4,74 M64.6,6 L63.4,74" stroke="#ffe9c8" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.6"/>
      <rect x="52" y="74" width="15" height="8" rx="2.4" fill="#c99a3a" stroke="#fff3cf" stroke-width="1"/>
      <rect x="56" y="76" width="7" height="4" rx="1.2" fill="#5a3618"/>
      <path d="M59.5,74 V82" stroke="#fff3cf" stroke-width="1.3"/>
      <path d="M66,76 C70,78 72,80 72,82 L68,82 C68,80 67,78 65,77 Z" fill="#8a5a2a" stroke="#c99a3a" stroke-width="0.6"/>
    </g>
    <g transform="translate(38 44) rotate(-28)">
      <rect x="-30" y="-4" width="28" height="8" rx="4" fill="#2a1a24" stroke="#d6a86a" stroke-width="1"/>
      <path d="M-27,-1.6 H-5 M-27,1.6 H-5" stroke="#6a4a58" stroke-width="0.7" opacity="0.7"/>
      <circle cx="-24" cy="0" r="1.4" fill="#e8bd52"/><circle cx="-12" cy="0" r="1.4" fill="#e8bd52"/>
      <rect x="-4" y="-5" width="6" height="10" rx="2" fill="#e8bd52" stroke="#fff3cf" stroke-width="0.8"/>
      <path d="M2,-4 L30,-2 C33,-1.8 34,-0.6 33.4,0.8 L2,5.2 C-0.4,2.6 -0.4,0 2,-4 Z" fill="url(#sharpen-steel)" stroke="#ffffff" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M3,-1 L31,0.4" stroke="#8d9bb4" stroke-width="1.1" opacity="0.7"/>
      <path d="M2,5 L33.4,0.8" stroke="#ffe9a8" stroke-width="2.8" stroke-linecap="round" opacity="0.6"/>
      <path d="M2,5 L33.4,0.8" stroke="#fff7dc" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <g stroke="#ffe9a8" stroke-width="1.7" stroke-linecap="round">
      <path d="M59,42 L62,37"/><path d="M59,42 L65,42"/><path d="M59,42 L61,48"/><path d="M59,42 L54,45"/>
    </g>
    <path d="M60,40 l1.5,2.8 2.8,1.5 -2.8,1.5 -1.5,2.8 -1.5,-2.8 -2.8,-1.5 2.8,-1.5 Z" fill="#fff7dc"/>
    <path d="M68,34 C67,39 65,44 61.5,49" fill="none" stroke="#fff7dc" stroke-width="1.1" opacity="0.9"/>
    <path d="M68,34 C70.5,39 72.5,43.5 74,48" fill="none" stroke="#fff7dc" stroke-width="1.1" opacity="0.7"/>
    <circle cx="68" cy="34" r="1.4" fill="#fff7dc"/>
    <circle cx="68" cy="34" r="2.6" fill="none" stroke="#ffe9a8" stroke-width="0.6" opacity="0.6"/>
    <g fill="#ffe9a8">
      <circle cx="74" cy="31" r="1.4"/><circle cx="78" cy="43" r="1"/><circle cx="52" cy="27" r="1.1"/><circle cx="44" cy="58" r="1"/>
    </g>
    <path d="M84,20 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" fill="#ffe9a8" opacity="0.8"/>
  </svg>`,

  // Juggernaut: an iron-shod leg slams down, sole cracking the arena floor.
  // Plated greave, riveted sabaton, dust thrown out both sides.
  juggernaut: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="juggernaut-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#dbe6ff"/><stop offset="45%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#3e4a66"/></linearGradient>
      <linearGradient id="juggernaut-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="60%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,80,0.28)"/>
    <g fill="rgba(255,190,130,0.24)">
      <circle cx="26" cy="60" r="6.5"/><circle cx="17" cy="64" r="5"/><circle cx="35" cy="65" r="4.6"/>
      <circle cx="88" cy="60" r="5"/><circle cx="97" cy="65" r="4"/>
    </g>
    <g stroke="#ffd9a8" stroke-linecap="round" opacity="0.5">
      <path d="M6,26 H20" stroke-width="1.8"/><path d="M2,34 H14" stroke-width="1.4"/><path d="M8,42 H18" stroke-width="1.2"/>
    </g>
    <path d="M14,72 L28,68 L38,72 L52,68 L66,72 L80,68 L94,72 L106,69" fill="none" stroke="#ffd9a8" stroke-width="1.2" opacity="0.45"/>
    <path d="M32,72 L28,78 M52,71 L50,78 M74,72 L78,78 M92,72 L96,77" stroke="#ffd9a8" stroke-width="1" opacity="0.35" stroke-linecap="round"/>
    <g transform="translate(58 64)">
      <path d="M-26,-4 L-18,-8 L-8,-5 L2,-9 L12,-5 L22,-8 L28,-3 L24,4 L14,2 L4,6 L-6,3 L-16,6 L-24,2 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M-18,-7 L-12,-2 L-4,-4 L2,-1 L10,-3 L16,0" fill="none" stroke="#2a3244" stroke-width="1.1" opacity="0.7"/>
      <path d="M0,-6 L4,0 L0,5 L-4,0 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.7" opacity="0.9"/>
      <path d="M-27,3 L-32,6 M27,2 L32,5" stroke="#8d9bb4" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <path d="M42,2 L60,0 L66,24 L62,44 L46,46 L39,22 Z" fill="url(#juggernaut-iron)" stroke="#eef3fc" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M53,2 L60,0 L66,24 L62,44 L53,44 Z" fill="#4e5c7c" opacity="0.35"/>
    <path d="M43,18 H63 M42,28 H63 M43,38 H62" stroke="#4e5c7c" stroke-width="1.3" opacity="0.8"/>
    <path d="M38,10 C42,3 56,1 62,6 L59,19 C53,15 44,15 40,19 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M42,9 C46,5 54,4 58,6.5" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>
    <circle cx="50" cy="11" r="2.6" fill="url(#juggernaut-brass)" stroke="#fff3cf" stroke-width="0.7"/>
    <path d="M40,8 L32,2 L36,12 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M37,12 C30,16 26,22 26,28 C32,24 36,22 40,21 Z" fill="#8a2a34" stroke="#ff9aa6" stroke-width="0.8" opacity="0.9"/>
    <path d="M40,44 L64,42 C76,42 86,48 90,54 C92,58 90,60 84,60 L38,60 C33,60 31,56 33,50 Z" fill="url(#juggernaut-iron)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
    <path d="M62,42 C74,42 84,46 90,54 L90,58 L62,58 Z" fill="#c9d3e6" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M33,54 H92 L90,61 H35 Z" fill="#2a3244" stroke="#c7d2e8" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M36,57.5 H91" stroke="#8d9bb4" stroke-width="1" stroke-dasharray="2 3"/>
    <path d="M42,48 H64 M42,52 H66" stroke="#55627d" stroke-width="1.4"/>
    <g fill="#55627d" stroke="#eef3fc" stroke-width="0.5">
      <circle cx="38" cy="51" r="1.1"/><circle cx="47" cy="53" r="1.1"/><circle cx="56" cy="54" r="1.1"/><circle cx="74" cy="50" r="1.1"/><circle cx="84" cy="55" r="1.1"/>
    </g>
    <path d="M36,46 L27,40 L32,52 Z" fill="url(#juggernaut-brass)" stroke="#fff3cf" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="32" cy="47" r="1.6" fill="#8a5f1c"/>
    <g stroke="#ffe9a8" stroke-width="1.7" stroke-linecap="round">
      <path d="M28,62 L22,64"/><path d="M92,62 L99,63"/><path d="M40,62 L36,67"/><path d="M82,62 L86,67"/>
    </g>
    <path d="M20,60 l1.4,3 3,1.4 -3,1.4 -1.4,3 -1.4,-3 -3,-1.4 3,-1.4 Z" fill="#ffe9a8"/>
    <path d="M102,58 l1.2,2.6 2.6,1.2 -2.6,1.2 -1.2,2.6 -1.2,-2.6 -2.6,-1.2 2.6,-1.2 Z" fill="#ffe9a8" opacity="0.8"/>
    <g fill="#ffe9a8"><circle cx="20" cy="18" r="1.4" opacity="0.8"/><circle cx="100" cy="26" r="1.2" opacity="0.6"/><circle cx="14" cy="48" r="1" opacity="0.5"/></g>
  </svg>`,

  // Frenzy: a berserker's war mask split by its own fury, one horn snapped,
  // eyes burning behind a broken guard ring that marks the open defence.
  frenzy: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(255,80,60,0.28)"/>
    <path d="M25,30 C18,38 18,46 25,54" fill="none" stroke="#ff8a70" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>
    <path d="M95,30 C102,38 102,46 95,54" fill="none" stroke="#ff8a70" stroke-width="2.2" stroke-linecap="round" opacity="0.5"/>
    <path d="M30,22 C20,30 20,52 30,60" fill="none" stroke="#ff8a70" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.35"/>
    <path d="M90,22 C100,30 100,52 90,60" fill="none" stroke="#ff8a70" stroke-width="1.2" stroke-dasharray="2 4" opacity="0.35"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#ff8a70" stroke-width="1" stroke-dasharray="8 6" opacity="0.4"/>
    <g stroke="#ffb3a3" stroke-width="1.3" stroke-linecap="round" opacity="0.55">
      <path d="M60,8 V12"/><path d="M60,68 V72"/><path d="M24,40 H28"/><path d="M92,40 H96"/>
    </g>
    <path d="M44,22 C36,12 25,9 20,13 C27,14 32,19 36,27 Z" fill="#e8bd52" stroke="#fff3bd" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M45,21 C39,14 31,11 25,12" fill="none" stroke="#fff3bd" stroke-width="0.8" opacity="0.7"/>
    <path d="M76,22 C84,12 95,9 100,13 C93,14 88,19 84,27 Z" fill="#e8bd52" stroke="#fff3bd" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M60,14 C71,14 79,20 81,30 L84,43 C86,54 78,62 67,64 L53,64 C42,62 34,54 36,43 L39,30 C41,20 49,14 60,14 Z" fill="#f4e8d0" stroke="#fff8e8" stroke-width="2"/>
    <path d="M60,14 C71,14 79,20 81,30 L84,43 C86,54 78,62 67,64 L60,64 Z" fill="#d8c8b0" opacity="0.5"/>
    <path d="M42,29 L78,29 L76,38 L44,38 Z" fill="#2a2430" stroke="#c99a3a" stroke-width="1.2"/>
    <path d="M50,32 L58,33 L54,38 L48,36 Z" fill="#ffe9a8"/>
    <path d="M70,32 L62,33 L66,38 L72,36 Z" fill="#ffe9a8"/>
    <circle cx="53" cy="34.5" r="1.7" fill="#e5384d"/>
    <circle cx="67" cy="34.5" r="1.7" fill="#e5384d"/>
    <path d="M49,38 L45,49 L51,46 Z" fill="#c9203a" opacity="0.85"/>
    <path d="M71,38 L75,49 L69,46 Z" fill="#c9203a" opacity="0.85"/>
    <path d="M57.5,42 L62.5,42 L60,46.5 Z" fill="#8a7a6a"/>
    <path d="M46,50 Q60,58 74,50 L72,57 Q60,64 48,57 Z" fill="#3a1420" stroke="#8a7a6a" stroke-width="1"/>
    <g fill="#fff8e8" stroke="#d8c8b0" stroke-width="0.5">
      <path d="M49,51 L52,55 L54,51 Z"/><path d="M56,52 L58,57 L61,52 Z"/><path d="M63,52 L65,56 L68,51 Z"/><path d="M70,51 L70,55 L73,50.5 Z"/>
    </g>
    <path d="M50,57 L51,52 L54,57 Z" fill="#fff8e8"/>
    <path d="M70,57 L69,52 L66,57 Z" fill="#fff8e8"/>
    <path d="M58,14 L55,23 L61,29 L55,38 L58,47 L53,56 L56,63" fill="none" stroke="#3a1420" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M58,14 L55,23 L61,29 L55,38 L58,47 L53,56 L56,63" fill="none" stroke="#ff8a70" stroke-width="0.8" stroke-linejoin="round" opacity="0.9"/>
    <path d="M61,29 L66,32" stroke="#ff8a70" stroke-width="0.7" opacity="0.7"/>
    <path d="M80,56 L88,59 L82,64 Z" fill="#f4e8d0" stroke="#fff8e8" stroke-width="0.8"/>
    <path d="M72,65 L76,71 L68,69 Z" fill="#d8c8b0" stroke="#fff8e8" stroke-width="0.7"/>
    <path d="M88,44 L93,47 L89,51 Z" fill="#f4e8d0" stroke="#fff8e8" stroke-width="0.7" opacity="0.8"/>
    <path d="M92,21 l1.2,2.8 2.8,1.2 -2.8,1.2 -1.2,2.8 -1.2,-2.8 -2.8,-1.2 2.8,-1.2 Z" fill="#ffe9a8"/>
    <g fill="#ffb3a3"><circle cx="30" cy="62" r="1.4"/><circle cx="86" cy="34" r="1.1"/><circle cx="28" cy="24" r="1"/></g>
  </svg>`,

  // Blood Pact: a pact scroll stabbed through by a blooded dagger, its wax seal
  // sunk in a spreading pool while a gold thread of Strength curls up out of it.
  bloodpact: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,65,0.28)"/>
    <circle cx="60" cy="40" r="27" fill="none" stroke="#ff8a9a" stroke-width="1" stroke-dasharray="3 6" opacity="0.3"/>
    <g stroke="#ff8a9a" stroke-width="1.1" opacity="0.45">
      <path d="M60,10 V14"/><path d="M60,66 V70"/><path d="M30,40 H34"/><path d="M86,40 H90"/>
      <path d="M39,19 L42,22"/><path d="M81,19 L78,22"/><path d="M39,61 L42,58"/><path d="M81,61 L78,58"/>
    </g>
    <g transform="rotate(-12 58 46)">
      <rect x="22" y="40" width="68" height="14" rx="2" fill="#e8d4b0" stroke="#fff4e0" stroke-width="1.2"/>
      <ellipse cx="22" cy="47" rx="4.2" ry="8" fill="#d8c090" stroke="#fff4e0" stroke-width="1.2"/>
      <ellipse cx="90" cy="47" rx="4.2" ry="8" fill="#d8c090" stroke="#fff4e0" stroke-width="1.2"/>
      <path d="M22,42 C24,44 24,50 22,52" fill="none" stroke="#a6833a" stroke-width="0.8" opacity="0.6"/>
      <path d="M90,42 C88,44 88,50 90,52" fill="none" stroke="#a6833a" stroke-width="0.8" opacity="0.6"/>
      <path d="M30,45 H50 M30,49 H44 M64,45 H78 M66,49 H74" stroke="#a6833a" stroke-width="1" opacity="0.55" stroke-linecap="round"/>
      <path d="M50,42 C54,46 60,48 64,44" stroke="#a01c34" stroke-width="2" opacity="0.4" fill="none"/>
    </g>
    <g transform="translate(58 38) rotate(8) scale(1.18) translate(-58 -38)">
      <path d="M58,8 C60.2,11.2 61,13 61,14.6 a3,2.8 0 1 1 -6,0 C55,13 55.8,11.2 58,8 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9"/>
      <rect x="55.6" y="17" width="4.8" height="14" rx="2" fill="#3a2430" stroke="#d6a86a" stroke-width="0.7"/>
      <path d="M56,20 h4 M56,23.5 h4 M56,27 h4" stroke="#e8bd52" stroke-width="0.7"/>
      <path d="M48,31 Q58,28 68,31 L68,34.5 Q58,31.5 48,34.5 Z" fill="#e8bd52" stroke="#fff3cf" stroke-width="0.9"/>
      <path d="M56,34 H60 L59.4,54 L58,60 L56.6,54 Z" fill="#e8eef8" stroke="#ffffff" stroke-width="0.8"/>
      <path d="M58,34 V58" stroke="#8d9bb4" stroke-width="0.8" opacity="0.7"/>
      <path d="M56.6,40 L56.9,54 L58,60 L59.1,54 L59.4,40 Z" fill="#c9203a" opacity="0.55"/>
    </g>
    <ellipse cx="58" cy="63" rx="16" ry="4.6" fill="#7d1024" stroke="#ff9aa6" stroke-width="1"/>
    <ellipse cx="58" cy="62.4" rx="10" ry="2.4" fill="#c9203a"/>
    <path d="M44,62 C40,64 38,66 40,68" stroke="#c9203a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g transform="translate(43 59) rotate(-14)">
      <path d="M-6,5 L-10,11 M6,5 L10,11" stroke="#8a1428" stroke-width="2.2" stroke-linecap="round"/>
      <circle r="7.5" fill="#8a1428" stroke="#ff9aa6" stroke-width="1.2"/>
      <circle r="4.6" fill="none" stroke="#ffd9d2" stroke-width="0.8" opacity="0.7"/>
      <path d="M0,-4 L2.4,0.6 L0,4 L-2.4,0.6 Z" fill="#ffd9d2" opacity="0.8"/>
    </g>
    <path d="M68,60 C74,55 70,50 76,46 C80,43 84,42 88,38" stroke="#f0b840" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.35"/>
    <path d="M68,60 C74,55 70,50 76,46 C80,43 84,42 88,38" stroke="#ffe9a8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M68,60 C74,55 70,50 76,46 C80,43 84,42 88,38" stroke="#fff7dc" stroke-width="0.8" fill="none" stroke-linecap="round"/>
    <path d="M88,38 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" fill="#ffe9a8"/>
    <path d="M44,60 C34,52 36,40 46,36 C52,33 58,34 62,38" stroke="#ff8a9a" stroke-width="1" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <path d="M62,38 l-4,-1 l1.6,4 Z" fill="#ff8a9a" opacity="0.7"/>
    <path d="M52,68 C53,70 53.6,71 53.6,72 a1.8,1.6 0 1 1 -3.6,0 C50,71 50.6,70 52,68 Z" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6"/>
    <circle cx="70" cy="68" r="1.4" fill="#e5384d"/>
    <g fill="#ffe9a8"><circle cx="30" cy="28" r="1.2"/><circle cx="82" cy="18" r="1.4"/></g>
    <path d="M34,20 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z" fill="#ff9aa6" opacity="0.7"/>
  </svg>`,

  // Bulwark Doctrine: a ward wall laid course by golden course, a mason's trowel
  // buttering the next brick while the chalk plan and plumb line keep it true.
  bulwarkdoctrine: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="bulwarkdoctrine-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8fa8d0"/><stop offset="100%" stop-color="#46567a"/></linearGradient>
      <clipPath id="bulwarkdoctrine-clip"><path d="M60,12 L87,21.5 L87,40 C87,55 75.5,65 60,71 C44.5,65 33,55 33,40 L33,21.5 Z"/></clipPath>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(130,180,255,0.26)"/>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#bfe4ff" stroke-width="1" stroke-dasharray="2 6" opacity="0.3"/>
    <path d="M60,12 L87,21.5 L87,40 C87,55 75.5,65 60,71 C44.5,65 33,55 33,40 L33,21.5 Z" fill="none" stroke="#bfe4ff" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.5"/>
    <g clip-path="url(#bulwarkdoctrine-clip)">
      <g fill="url(#bulwarkdoctrine-stone)" stroke="#26304a" stroke-width="1.2">
        <rect x="30" y="52" width="22" height="11"/><rect x="53" y="52" width="20" height="11"/><rect x="74" y="52" width="16" height="11"/>
        <rect x="30" y="41" width="14" height="10"/><rect x="45" y="41" width="22" height="10"/><rect x="68" y="41" width="22" height="10"/>
        <rect x="30" y="30" width="24" height="10"/><rect x="55" y="30" width="18" height="10"/><rect x="74" y="30" width="16" height="10"/>
        <rect x="42" y="19" width="20" height="10"/><rect x="63" y="19" width="18" height="10"/>
        <rect x="52" y="9" width="20" height="9"/>
      </g>
      <g stroke="#cfe0ff" stroke-width="0.8" opacity="0.35">
        <path d="M30,52 H90"/><path d="M30,41 H90"/><path d="M30,30 H90"/><path d="M42,19 H81"/>
      </g>
      <path d="M48,29 H76" stroke="#ffd166" stroke-width="1.6" opacity="0.8"/>
      <path d="M60,18 H70" stroke="#ffd166" stroke-width="1.4" opacity="0.7"/>
      <path d="M67,28.5 V19" stroke="#ffd166" stroke-width="1.2" opacity="0.8"/>
    </g>
    <path d="M60,12 L87,21.5 L87,40 C87,55 75.5,65 60,71 C44.5,65 33,55 33,40 L33,21.5 Z" fill="none" stroke="#9aa8c4" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M60,32 L68,35 L68,42 C68,48 64.5,51 60,53 C55.5,51 52,48 52,42 L52,35 Z" fill="rgba(159,208,255,0.35)" stroke="#bfe0ff" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M60,36 L63.5,42 L60,48 L56.5,42 Z" fill="#eaffff"/>
    <g transform="translate(82 16) rotate(50)">
      <path d="M0,22 C-8,15 -10,7 -6,2 L6,2 C10,7 8,15 0,22 Z" fill="#c9d3e6" stroke="#eef3fc" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M-6.5,3.5 C-4,10 -2.5,15 0,19" fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.85"/>
      <path d="M-1.6,2 V-2" stroke="#8d9bb4" stroke-width="3.6"/>
      <rect x="-3.8" y="-6" width="7.6" height="4.2" rx="1.4" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.6"/>
      <rect x="-4.6" y="-19" width="9.2" height="13.5" rx="4.6" fill="#6b4422" stroke="#c99a3a" stroke-width="0.8"/>
      <path d="M-1.8,-17 V-7.5" stroke="#a8763e" stroke-width="1.5" stroke-linecap="round" opacity="0.9"/>
      <circle cx="0" cy="-19.5" r="2.1" fill="#8a5a2a" stroke="#c99a3a" stroke-width="0.6"/>
    </g>
    <ellipse cx="70" cy="28" rx="4.6" ry="2.4" fill="#ffd166" stroke="#fff3bd" stroke-width="0.8" transform="rotate(-40 70 28)"/>
    <path d="M67.5,30 C66,32.5 68,34 69.5,32" fill="#ffe9a8" stroke="#fff3bd" stroke-width="0.5"/>
    <rect x="58" y="16" width="13" height="7" rx="1.2" fill="#7d8ba3" stroke="#eef3fc" stroke-width="0.9" transform="rotate(-14 64.5 19.5)"/>
    <path d="M59,19.6 L70,17.2" stroke="#ffd166" stroke-width="1.3" transform="rotate(-14 64.5 19.5)"/>
    <g fill="#7d8ba3" stroke="#eef3fc" stroke-width="0.9">
      <rect x="88" y="50" width="11" height="6" rx="1" transform="rotate(12 93 53)"/>
      <rect x="90" y="60" width="10" height="5.5" rx="1" transform="rotate(-10 95 63)"/>
    </g>
    <path d="M22,10 V38" stroke="#e8bd52" stroke-width="1" stroke-dasharray="2 2"/>
    <path d="M22,38 L25,44 L22,50 L19,44 Z" fill="#c99a3a" stroke="#fff3cf" stroke-width="0.8"/>
    <circle cx="22" cy="44" r="1.1" fill="#fff3cf"/>
    <g fill="#bfe4ff"><circle cx="100" cy="22" r="1.3" opacity="0.7"/><circle cx="30" cy="66" r="1.1" opacity="0.5"/></g>
    <path d="M98,34 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z" fill="#ffe9a8" opacity="0.75"/>
  </svg>`,

  // Glass Cannon: an iron cannonball trailing fire punches clean through a pane
  // of glass. All the force is going forward; the defence behind it is shards.
  glasscannon: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(110,210,255,0.24)"/>
    <g fill="rgba(200,230,255,0.16)">
      <circle cx="24" cy="24" r="8"/><circle cx="34" cy="18" r="6"/><circle cx="44" cy="24" r="5"/>
    </g>
    <g transform="rotate(-7 60 40)">
      <rect x="34" y="9" width="52" height="62" rx="5" fill="rgba(170,235,255,0.16)" stroke="#eafffd" stroke-width="1.8"/>
      <rect x="38" y="13" width="44" height="54" rx="3" fill="none" stroke="#bff0ff" stroke-width="0.8" opacity="0.5"/>
      <path d="M40,62 L52,20" stroke="#ffffff" stroke-width="1.4" opacity="0.35"/>
      <path d="M44,66 L56,26" stroke="#ffffff" stroke-width="0.7" opacity="0.25"/>
      <g stroke="#eafffd" stroke-width="1.1" fill="none" stroke-linejoin="round">
        <path d="M62,36 L62,13 L58,9"/>
        <path d="M62,36 L79,23 L85,21"/>
        <path d="M62,36 L85,33 L89,29"/>
        <path d="M62,36 L83,45 L87,50"/>
        <path d="M62,36 L68,54 L64,64"/>
        <path d="M62,36 L49,51 L44,60"/>
        <path d="M62,36 L45,43 L38,43"/>
        <path d="M62,36 L44,31 L39,27"/>
      </g>
      <g stroke="#9fe0ff" stroke-width="0.7" fill="none" opacity="0.6">
        <path d="M62,13 L74,16 L79,23"/>
        <path d="M85,33 L79,40 L83,45"/>
        <path d="M49,51 L55,54 L68,54"/>
        <path d="M45,43 L47,37 L44,31"/>
      </g>
      <g fill="rgba(190,245,255,0.35)" stroke="#eafffd" stroke-width="0.9" stroke-linejoin="round">
        <path d="M79,23 L86,18 L88,26 L83,29 Z"/>
        <path d="M83,45 L91,47 L87,54 Z"/>
        <path d="M44,60 L48,68 L40,66 Z"/>
      </g>
      <g transform="translate(86 26) rotate(12)">
        <path d="M0,-6 L5,0 L0,6 L-5,0 Z" fill="rgba(255,90,90,0.35)" stroke="#ff8a70" stroke-width="0.8"/>
        <circle cx="0" cy="0" r="2.2" fill="none" stroke="#ffd0c8" stroke-width="0.7"/>
      </g>
    </g>
    <g>
      <path d="M1,43 C7,38 11,33 17,34 C20,29 27,29 30,34 C34,31 40,33 42,37 C45,36 48,37 50,39 L50,42 C45,42 41,43 37,45 C31,48 24,48 18,46 C13,44.5 8,45 4,44 L1,43 Z" fill="#c9400a"/>
      <path d="M4,42.5 C10,37.5 13,34.5 18,35.5 C21,31.5 26,31.5 29,35.5 C33,33 37,34.5 39,37.5 C42,36.8 45,37.8 47,39.3 L47,41 C42,41 38,42 34,43.6 C28,46 21,46 15,44.4 C11,43.4 7,43.7 4.6,43.1 Z" fill="#ff8a3d"/>
      <path d="M8,41.5 C13,37.5 15,35.5 19,36.5 C22,33.5 25.5,33.5 28,36.5 C31,35 34,36 36,38.2 L40,39.2 L38,40.2 C33,40.2 29,41.2 25,42.4 C20,44 15,44 11,42.8 C10,42.5 9,42 8,41.5 Z" fill="#ffe9a8"/>
      <path d="M12,40 C16,37 19,36 22,37 L24,39 L20,40 C17,40.5 14,41 12,40 Z" fill="#fff7dc"/>
      <path d="M17,31 C19,26 23,24.5 26,27 C23,27.5 20,29 19,32 Z" fill="#ff8a3d"/>
      <path d="M28,32 C30,27 34,26 36.5,28.5 C33.5,29 31,30.5 30,33.5 Z" fill="#ffb066"/>
      <path d="M9,44 C10.5,48.5 14,50 16.5,48 C13.5,47.5 11.5,46 10.5,43.5 Z" fill="#ff8a3d"/>
      <path d="M20,45 C21.5,48.5 24.5,49.5 27,48 C24,47.5 22.5,46.5 21.5,44.5 Z" fill="#ffd166"/>
      <path d="M33,44 C34.5,47 37,47.8 39,46 C36.5,45.6 35,44.8 34,43.5 Z" fill="#ffb066"/>
    </g>
    <g fill="#ffd166"><circle cx="14" cy="30" r="1.6"/><circle cx="24" cy="26" r="1.2"/><circle cx="34" cy="46" r="1.4"/><circle cx="20" cy="38" r="1"/><circle cx="42" cy="31" r="1.1"/></g>
    <circle cx="58" cy="38" r="15" fill="rgba(255,240,180,0.22)"/>
    <circle cx="58" cy="38" r="11" fill="#2a3244" stroke="#8c98b3" stroke-width="1.4"/>
    <path d="M58,27 A11,11 0 0 1 69,38" fill="none" stroke="#c7d2e8" stroke-width="1.2" opacity="0.7"/>
    <path d="M67,31 C69,33 69.5,36 69,38.5" stroke="#ffb066" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    <circle cx="54" cy="33.5" r="3.6" fill="#8c98b3" opacity="0.85"/>
    <circle cx="53" cy="32.5" r="1.5" fill="#eef3fc"/>
    <g stroke="#eafffd" stroke-width="1.4" stroke-linecap="round" opacity="0.85">
      <path d="M70,28 L75,24"/><path d="M72,38 L78,38"/><path d="M68,48 L73,52"/><path d="M47,29 L43,25"/><path d="M46,47 L42,51"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M96,16 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.85"/>
      <path d="M22,58 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z" opacity="0.7"/>
      <circle cx="92" cy="58" r="1.2" opacity="0.6"/>
    </g>
  </svg>`,

  // Iron Skin: an iron-shelled egg splits open and a ward hatches out of it,
  // glowing through the crack. A hard skin that gives you a fresh ward each turn.
  ironskin: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="ironskin-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b8c6e0"/><stop offset="45%" stop-color="#6c7994"/><stop offset="100%" stop-color="#2e384e"/></linearGradient>
      <linearGradient id="ironskin-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="55%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#4a7fc0"/></linearGradient>
      <radialGradient id="ironskin-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#bfe4ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#bfe4ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,190,235,0.26)"/>
    <g opacity="0.85">
      <circle cx="86" cy="13" r="8" fill="rgba(255,220,140,0.3)"/>
      <circle cx="86" cy="13" r="4.2" fill="#ffe9a8"/>
      <g stroke="#ffe9a8" stroke-width="1.2" stroke-linecap="round">
        <path d="M86,4 V0.4"/><path d="M93,6 L95.6,3.4"/><path d="M95,13 H98.6"/><path d="M93,20 L95.6,22.6"/><path d="M79,6 L76.4,3.4"/>
      </g>
    </g>
    <ellipse cx="58" cy="70" rx="19" ry="3.4" fill="rgba(16,20,40,0.35)"/>
    <path d="M58,10 C69,18 79,33 79,46 C79,58 69.5,66 58,66 C46.5,66 37,58 37,46 C37,33 47,18 58,10 Z" fill="url(#ironskin-plate)" stroke="#e2ebfa" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M58,10 C69,18 79,33 79,46 C79,58 69.5,66 58,66 Z" fill="#1e2638" opacity="0.3"/>
    <path d="M49,19 C43,29 41,39 43,50" fill="none" stroke="#dbe6ff" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>
    <path d="M43,26 C48,22 68,22 73,26" fill="none" stroke="#2e384e" stroke-width="1.6"/>
    <path d="M40,38 C46,33 70,33 76,38" fill="none" stroke="#2e384e" stroke-width="2"/>
    <path d="M38,50 C46,44 70,44 78,50" fill="none" stroke="#2e384e" stroke-width="2"/>
    <path d="M44,28 C50,24 62,23 68,25" fill="none" stroke="#e2ebfa" stroke-width="1" opacity="0.5"/>
    <path d="M42,36 C48,32 62,31 70,34" fill="none" stroke="#e2ebfa" stroke-width="1" opacity="0.45"/>
    <g fill="#c7d2e8" stroke="#2e384e" stroke-width="0.4">
      <circle cx="47" cy="36.5" r="1.2"/><circle cx="58" cy="35" r="1.2"/><circle cx="69" cy="36.5" r="1.2"/>
      <circle cx="45" cy="48.5" r="1.2"/><circle cx="58" cy="47" r="1.2"/><circle cx="71" cy="48.5" r="1.2"/>
      <circle cx="52" cy="24.5" r="1.1"/><circle cx="64" cy="24.5" r="1.1"/>
    </g>
    <path d="M50,16 C48,30 46,44 48,58 M66,18 C64,32 66,46 64,60" fill="none" stroke="#2e384e" stroke-width="0.7" opacity="0.35"/>
    <path d="M64,42 L70,46 L66,51 L73,54 L69,59 L72,64" fill="none" stroke="#2e384e" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M64,42 L70,46 L66,51 L73,54 L69,59 L72,64" fill="none" stroke="#bfe4ff" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M64,42 L70,46 L66,51 L73,54 L69,59" fill="none" stroke="#9fd0ff" stroke-width="4.2" stroke-linejoin="round" opacity="0.5"/>
    <path d="M64,42 L70,46 L66,51 L73,54 L69,59" fill="none" stroke="#eaffff" stroke-width="1.2" stroke-linejoin="round" opacity="0.8"/>
    <g transform="translate(73 55) rotate(16)">
      <circle r="14" fill="url(#ironskin-glow)"/>
      <path d="M0,-10 L8,-6.5 L8,1 C8,7 4,10 0,11.5 C-4,10 -8,7 -8,1 L-8,-6.5 Z" fill="url(#ironskin-ward)" stroke="#eaffff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-5 L3.4,0 L0,5.5 L-3.4,0 Z" fill="#eaffff"/>
    </g>
    <path d="M78,60 L85,63 L79,67 Z" fill="#6c7994" stroke="#e2ebfa" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M38,63 L33,67 L40,69 Z" fill="#6c7994" stroke="#e2ebfa" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M80,28 C84,24 86,20 84,16" fill="none" stroke="#bfe4ff" stroke-width="1.2" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g fill="#bfe4ff">
      <circle cx="98" cy="38" r="1.3" opacity="0.7"/><circle cx="30" cy="24" r="1.1" opacity="0.5"/><circle cx="98" cy="52" r="1" opacity="0.5"/><circle cx="28" cy="58" r="1" opacity="0.5"/>
    </g>
    <path d="M26,18 l1,2.4 2.4,1 -2.4,1 -1,2.4 -1,-2.4 -2.4,-1 2.4,-1 Z" fill="#ffe9a8" opacity="0.7"/>
  </svg>`,
};
