import type { CardId } from '../../shared/types';

/** Hand-crafted skill icons for the classic set. */
export const CLASSIC_SKILL_ART: Partial<Record<CardId, string>> = {
  // Defend: the back of a battered round targe - two arrowheads have punched
  // through the planks while a mailed fist keeps its grip on the center bar.
  defend: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="defend-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#b8895a"/><stop offset="55%" stop-color="#8a5f38"/><stop offset="100%" stop-color="#4e341c"/></linearGradient>
      <linearGradient id="defend-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="100%" stop-color="#7d8ba3"/></linearGradient>
      <linearGradient id="defend-glove" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a86a3c"/><stop offset="100%" stop-color="#5a3418"/></linearGradient>
      <clipPath id="defend-clip"><path d="M54,13 C71,13 83,25 83,41 C83,57 71,69 54,69 C37,69 25,57 25,41 C25,25 37,13 54,13 Z"/></clipPath>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.25)"/>
    <ellipse cx="55" cy="73" rx="26" ry="4" fill="rgba(16,20,40,0.35)"/>
    <g clip-path="url(#defend-clip)">
      <rect x="23" y="11" width="62" height="60" fill="url(#defend-wood)"/>
      <path d="M40,11 V71 M54,11 V71 M68,11 V71" stroke="#4a3018" stroke-width="1.3" opacity="0.55"/>
      <path d="M30,22 C42,15 66,15 80,25" stroke="#d6a86a" stroke-width="1.4" fill="none" opacity="0.4"/>
      <path d="M28,58 C44,66 66,66 82,56" stroke="#3a2410" stroke-width="1.4" fill="none" opacity="0.45"/>
    </g>
    <path d="M54,13 C71,13 83,25 83,41 C83,57 71,69 54,69 C37,69 25,57 25,41 C25,25 37,13 54,13 Z" fill="none" stroke="#4e5c7c" stroke-width="6"/>
    <path d="M54,13 C71,13 83,25 83,41 C83,57 71,69 54,69 C37,69 25,57 25,41 C25,25 37,13 54,13 Z" fill="none" stroke="url(#defend-iron)" stroke-width="3.2"/>
    <path d="M34,26 C40,18 48,14 56,13" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <g fill="#dfe7f2" stroke="#5a6886" stroke-width="0.7">
      <circle cx="54" cy="15.5" r="1.5"/><circle cx="70" cy="20" r="1.5"/><circle cx="80" cy="32" r="1.5"/><circle cx="81" cy="46" r="1.5"/><circle cx="73" cy="60" r="1.5"/><circle cx="60" cy="67" r="1.5"/><circle cx="46" cy="65" r="1.5"/><circle cx="31" cy="52" r="1.5"/><circle cx="30" cy="34" r="1.5"/>
    </g>
    <g>
      <path d="M33,25 L42,34" stroke="#4a2f1c" stroke-width="3.4" stroke-linecap="round"/>
      <polygon points="30,22 40,26 34,32" fill="#cfd9ea" stroke="#ffffff" stroke-width="1"/>
      <path d="M30,22 L37,28" stroke="#8d9bb4" stroke-width="1" opacity="0.7"/>
      <path d="M38,29 L44,27 M40,34 L44,32" stroke="#d6a86a" stroke-width="1.1" stroke-linecap="round"/>
      <g stroke="#9fd0ff" stroke-width="1.2" stroke-linecap="round" opacity="0.75">
        <path d="M38,34 L34,38 L35,43"/><path d="M43,31 L47,35"/>
      </g>
    </g>
    <g>
      <path d="M73,52 L65,48" stroke="#4a2f1c" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="77,54 68,52 72,45" fill="#cfd9ea" stroke="#ffffff" stroke-width="1"/>
      <path d="M77,54 L70,50" stroke="#8d9bb4" stroke-width="1" opacity="0.7"/>
      <path d="M70,46 L66,45 M68,51 L64,50" stroke="#d6a86a" stroke-width="1.1" stroke-linecap="round"/>
      <g stroke="#9fd0ff" stroke-width="1.2" stroke-linecap="round" opacity="0.7">
        <path d="M68,54 L64,58"/><path d="M73,47 L77,44"/>
      </g>
    </g>
    <rect x="50.5" y="29" width="6" height="32" rx="3" fill="#6c7994" stroke="#dfe7f2" stroke-width="1"/>
    <rect x="48.5" y="30" width="10" height="5" rx="2" fill="#4e5c7c"/>
    <rect x="48.5" y="56" width="10" height="5" rx="2" fill="#4e5c7c"/>
    <g>
      <path d="M42,44 C42,52 45,60 54,62 C62,60 65,53 65,44 Z" fill="url(#defend-glove)" stroke="#3a2410" stroke-width="1.2"/>
      <path d="M36,60 C42,58 48,58 54,60 L52,68 C46,66 40,66 34,68 Z" fill="url(#defend-glove)" stroke="#3a2410" stroke-width="1"/>
      <g fill="url(#defend-glove)" stroke="#3a2410" stroke-width="1">
        <rect x="42.5" y="36" width="5.6" height="13" rx="2.8"/>
        <rect x="48.4" y="35" width="5.6" height="14" rx="2.8"/>
        <rect x="54.3" y="35.4" width="5.6" height="13.6" rx="2.8"/>
        <rect x="60.2" y="36.4" width="5.4" height="12.6" rx="2.7"/>
      </g>
      <g fill="#c49a6a" stroke="#3a2410" stroke-width="0.8">
        <ellipse cx="45.3" cy="37.4" rx="2.6" ry="1.8"/>
        <ellipse cx="51.2" cy="36.4" rx="2.6" ry="1.8"/>
        <ellipse cx="57.1" cy="36.8" rx="2.6" ry="1.8"/>
        <ellipse cx="62.9" cy="37.8" rx="2.5" ry="1.7"/>
      </g>
      <g fill="none" stroke="#3a2410" stroke-width="0.9" opacity="0.7">
        <path d="M45.3,40 V47"/><path d="M51.2,39.5 V48"/><path d="M57.1,40 V47.5"/><path d="M62.9,41 V46.5"/>
      </g>
      <path d="M40,48 C36,47 33.5,50 35,54 C36.5,57.5 41,56.5 42,52.5" fill="url(#defend-glove)" stroke="#3a2410" stroke-width="1.1"/>
      <path d="M39,62 H59" stroke="#e5bf62" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M39,65.5 H57" stroke="#b0872a" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <path d="M44,44 C46,42 50,42 52,44" fill="none" stroke="#c99a6a" stroke-width="0.9" opacity="0.5"/>
    </g>
    <path d="M68,62 C68,58 70,56 72,54" stroke="#c99a3a" stroke-width="1.1" fill="none"/>
    <path d="M72,54 L76,58 L72,64 L68,58 Z" fill="rgba(159,208,255,0.55)" stroke="#bfe0ff" stroke-width="1"/>
    <path d="M72,56 L74,58 L72,61 L70,58 Z" fill="#eaffff"/>
    <g fill="#bfe0ff" opacity="0.6">
      <circle cx="26" cy="24" r="1.6"/><circle cx="88" cy="30" r="1.4"/><circle cx="90" cy="58" r="1.2"/><circle cx="20" cy="48" r="1.2"/>
    </g>
  </svg>`,
  // Bulwark: a tortoise hunkered down under a domed shell whose central scute
  // is a glowing ward rune - the cheapest, stubbornest kind of wall.
  bulwark: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="bulwark-shell" cx="40%" cy="30%" r="75%"><stop offset="0%" stop-color="#8fc47a"/><stop offset="55%" stop-color="#4f8f5e"/><stop offset="100%" stop-color="#25503a"/></radialGradient>
      <linearGradient id="bulwark-belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e8d8a8"/><stop offset="100%" stop-color="#a88a5a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,220,170,0.22)"/>
    <ellipse cx="60" cy="68" rx="30" ry="4.5" fill="rgba(16,20,40,0.35)"/>
    <g fill="#ffe9a8" opacity="0.7">
      <path d="M94,20 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <circle cx="26" cy="26" r="1.5"/><circle cx="100" cy="44" r="1.2"/>
    </g>
    <g stroke="#d6a86a" stroke-linecap="round">
      <path d="M40,63 C38,68 34,70 30,70" fill="none" stroke-width="2.4"/>
      <path d="M84,63 C86,68 90,70 94,70" fill="none" stroke-width="2.4"/>
    </g>
    <g>
      <path d="M74,54 C80,53 86,52 90,49 C92,51 92,54 90,56 C86,58 80,59 74,59 Z" fill="#6a9e58" stroke="#c8e8a8" stroke-width="1"/>
      <path d="M38,55 C34,52 30,50 24,50 C20,50 17,52 16,55 C16,58 19,60 23,60 C30,60 34,58 38,59 Z" fill="#6a9e58" stroke="#c8e8a8" stroke-width="1"/>
      <ellipse cx="22" cy="54" rx="6.5" ry="5" fill="#7fae6a" stroke="#c8e8a8" stroke-width="1"/>
      <path d="M20,51.5 C19,52.5 19,54 20,55" stroke="#3a5a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      <circle cx="19.5" cy="52.5" r="1.5" fill="#1e2a14"/>
      <circle cx="19" cy="52" r="0.5" fill="#eaffd8"/>
      <path d="M16.5,51 C15,50 13.5,50.5 13,51.5" stroke="#4a7a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <g fill="#6a9e58" stroke="#c8e8a8" stroke-width="0.9">
        <path d="M38,58 C36,62 34,64 31,66 L37,66 C40,63 41,61 42,59 Z"/>
        <path d="M82,58 C84,62 86,64 89,66 L83,66 C80,63 79,61 78,59 Z"/>
      </g>
      <g stroke="#e8e0c0" stroke-width="1.2" stroke-linecap="round">
        <path d="M32,66 L29,67"/><path d="M88,66 L91,67"/>
      </g>
    </g>
    <path d="M34,52 C34,32 46,19 62,19 C78,19 90,32 90,52 Z" fill="url(#bulwark-shell)" stroke="#d6efa8" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M62,19 C78,19 90,32 90,52 L62,52 Z" fill="#1e3a2a" opacity="0.28"/>
    <path d="M32,52 C42,57 82,57 92,52 L90,58 C80,63 44,63 34,58 Z" fill="url(#bulwark-belly)" stroke="#8a6a3a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M36,56 C46,60 78,60 88,56" stroke="#8a6a3a" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="2 3"/>
    <g fill="none" stroke="#2a5a3a" stroke-width="1.5" stroke-linejoin="round" opacity="0.85">
      <path d="M46,49 C46,40 52,33 62,33 C72,33 78,40 78,49"/>
      <path d="M62,33 C58,27 50,26 47,30 C44,34 47,38 52,40 C57,42 62,41 65,38 C68,35 68,30 64,27 C60,24 54,25 52,29"/>
      <path d="M37,48 C37,34 47,23 62,23 M87,48 C87,34 77,23 62,23" opacity="0.5"/>
    </g>
    <g fill="#4f8f5e" stroke="#2a5a3a" stroke-width="1.2">
      <path d="M52,40 L58,34 L66,37 L68,45 L61,49 L53,47 Z"/>
    </g>
    <g transform="translate(60 41)">
      <path d="M0,-8 L8,-5 L8,2 C8,8 4,11 0,13 C-4,11 -8,8 -8,2 L-8,-5 Z" fill="rgba(159,208,255,0.5)" stroke="#bfe0ff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-4 L2,0 L0,5 L-2,0 Z" fill="#eaffff"/>
    </g>
    <path d="M44,26 C50,21 58,20 64,21" stroke="#eaffd8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g fill="#bfe0ff" opacity="0.55">
      <circle cx="92" cy="62" r="1.5"/><circle cx="28" cy="44" r="1.2"/><circle cx="72" cy="66" r="1.2"/>
    </g>
  </svg>`,
  // Barricade: a spiked iron portcullis slammed down in a stone arch, a nine-point
  // ward shining behind the bars. Nothing gets through this one.
  barricade: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="barricade-iron" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3a4560"/><stop offset="45%" stop-color="#9aa8c4"/><stop offset="100%" stop-color="#3a4560"/></linearGradient>
      <linearGradient id="barricade-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <radialGradient id="barricade-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#bfe4ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#5a8fd6" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(110,160,255,0.26)"/>
    <ellipse cx="60" cy="70" rx="32" ry="4" fill="rgba(16,20,40,0.35)"/>
    <path d="M22,64 V18 H98 V64" fill="#1c2438" stroke="#2a3450" stroke-width="2"/>
    <circle cx="60" cy="46" r="22" fill="url(#barricade-glow)"/>
    <g transform="translate(60 48)">
      <path d="M0,-15 L12,-9 L12,3 C12,12 6,17 0,20 C-6,17 -12,12 -12,3 L-12,-9 Z" fill="#7fb2f0" stroke="#eaffff" stroke-width="1.8" stroke-linejoin="round" opacity="0.95"/>
      <path d="M0,-15 L12,-9 L12,3 C12,12 6,17 0,20 Z" fill="#4a7ab8" opacity="0.6"/>
      <path d="M0,-7 L4,0 L0,8 L-4,0 Z" fill="#ffffff"/>
    </g>
    <g>
      <path d="M30,17 H90 V22 H30 Z" fill="url(#barricade-stone)" stroke="#c7d2e8" stroke-width="1.2"/>
      <path d="M22,17 H30 V70 H22 Z" fill="url(#barricade-stone)" stroke="#c7d2e8" stroke-width="1.2"/>
      <path d="M90,17 H98 V70 H90 Z" fill="url(#barricade-stone)" stroke="#c7d2e8" stroke-width="1.2"/>
      <path d="M22,17 H98 V12 H22 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1.2"/>
      <g stroke="#2a3450" stroke-width="1.1" opacity="0.7">
        <path d="M23,31 H29 M23,45 H29 M23,59 H29"/>
        <path d="M91,31 H97 M91,45 H97 M91,59 H97"/>
        <path d="M38,19 V15 M52,19 V15 M68,19 V14 M82,19 V15"/>
      </g>
      <path d="M27,24 C25,32 27,38 24,46" stroke="#7fae6a" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M94,40 C96,46 94,52 96,58" stroke="#7fae6a" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.7"/>
      <g fill="#55627d" stroke="#c7d2e8" stroke-width="0.8">
        <rect x="26" y="26" width="8" height="5" rx="1"/><rect x="86" y="34" width="8" height="5" rx="1"/><rect x="86" y="56" width="8" height="5" rx="1"/>
      </g>
    </g>
    <g>
      <path d="M56,2 V16 H52 V8 L56,4 L60,8 V16 H64 V3 L60,-1 Z" fill="#7d8ba3" stroke="#dfe7f2" stroke-width="1.2" stroke-linejoin="round"/>
      <g fill="none" stroke="#9aa8c4" stroke-width="2">
        <ellipse cx="60" cy="5" rx="3.5" ry="2"/>
        <ellipse cx="60" cy="9.5" rx="3.5" ry="2"/>
        <ellipse cx="60" cy="14" rx="3.5" ry="2"/>
      </g>
    </g>
    <g stroke="url(#barricade-iron)" stroke-width="4" stroke-linecap="square">
      <path d="M38,18 V62"/><path d="M50,18 V62"/><path d="M62,18 V62"/><path d="M74,18 V62"/><path d="M86,18 V62"/>
    </g>
    <g stroke="url(#barricade-iron)" stroke-width="3.6">
      <path d="M36,30 H88"/><path d="M36,46 H88"/>
    </g>
    <g stroke="#dfe7f2" stroke-width="0.8" opacity="0.5">
      <path d="M39.5,20 V58"/><path d="M51.5,20 V58"/><path d="M63.5,20 V58"/><path d="M75.5,20 V58"/>
    </g>
    <g fill="#4e5c7c" stroke="#dfe7f2" stroke-width="0.8">
      <circle cx="38" cy="30" r="1.5"/><circle cx="62" cy="30" r="1.5"/><circle cx="86" cy="30" r="1.5"/>
      <circle cx="50" cy="46" r="1.5"/><circle cx="74" cy="46" r="1.5"/>
    </g>
    <g fill="#8d9bb4" stroke="#dfe7f2" stroke-width="0.8" stroke-linejoin="round">
      <polygon points="38,61 41.5,68 34.5,68"/><polygon points="50,61 53.5,68 46.5,68"/><polygon points="62,61 65.5,68 58.5,68"/><polygon points="74,61 77.5,68 70.5,68"/><polygon points="86,61 89.5,68 82.5,68"/>
    </g>
    <g fill="#c7d2e8" opacity="0.5">
      <circle cx="34" cy="64" r="1.4"/><circle cx="46" cy="67" r="1.1"/><circle cx="80" cy="65" r="1.3"/>
    </g>
    <g fill="#bfe0ff" opacity="0.7">
      <path d="M24,10 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <circle cx="98" cy="26" r="1.3"/>
    </g>
  </svg>`,
  // Tonic: a round flask of jade elixir with an herb sprig at its neck, while a
  // barbed red Vulnerable ring around its belly snaps and dissolves.
  tonic: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="tonic-liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c8ffe4"/><stop offset="50%" stop-color="#4fd6a0"/><stop offset="100%" stop-color="#1a6a4e"/></linearGradient>
      <linearGradient id="tonic-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/><stop offset="100%" stop-color="#9fd0ff" stop-opacity="0.12"/></linearGradient>
      <radialGradient id="tonic-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7fffd0" stop-opacity="0.55"/><stop offset="100%" stop-color="#7fffd0" stop-opacity="0"/></radialGradient>
      <clipPath id="tonic-belly"><circle cx="60" cy="47" r="19"/></clipPath>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,180,0.24)"/>
    <ellipse cx="60" cy="71" rx="22" ry="3.5" fill="rgba(16,20,40,0.35)"/>
    <circle cx="60" cy="47" r="27" fill="url(#tonic-glow)"/>
    <g clip-path="url(#tonic-belly)">
      <rect x="40" y="44" width="40" height="24" fill="url(#tonic-liquid)"/>
      <path d="M40,45 Q46,41 52,45 T64,45 T76,45 T82,45 V70 H40 Z" fill="url(#tonic-liquid)"/>
      <path d="M40,45 Q46,41 52,45 T64,45 T76,45 T82,45" fill="none" stroke="#eafff4" stroke-width="1.2" opacity="0.8"/>
      <g fill="#eafff4" opacity="0.75">
        <circle cx="52" cy="56" r="2.2"/><circle cx="66" cy="50" r="1.6"/><circle cx="60" cy="60" r="1.3"/><circle cx="70" cy="60" r="2"/><circle cx="48" cy="63" r="1.2"/>
      </g>
      <path d="M45,55 H50 L53,50.5 L56,59 L59,53.5 H65 L68,56.5 H75" fill="none" stroke="#d8ffe8" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    </g>
    <path d="M56,15 H64 V33 H56 Z" fill="rgba(210,240,255,0.22)" stroke="#cfe8ff" stroke-width="1.4"/>
    <rect x="51.5" y="13.5" width="17" height="5" rx="2" fill="rgba(210,240,255,0.35)" stroke="#cfe8ff" stroke-width="1.3"/>
    <rect x="54.5" y="6.5" width="11" height="8" rx="1.8" fill="#8a5a2a" stroke="#d6a86a" stroke-width="1.1"/>
    <path d="M56,8.5 H64 M56,11 H64" stroke="#5a3418" stroke-width="0.9" opacity="0.7"/>
    <circle cx="60" cy="47" r="19" fill="url(#tonic-glass)" stroke="#cfe8ff" stroke-width="1.8"/>
    <path d="M46,41 C43.5,45 43.5,51 46,55" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <circle cx="49" cy="37" r="1.3" fill="#ffffff" opacity="0.7"/>
    <g>
      <path d="M64,30 C68,25 67,20 71,16" fill="none" stroke="#5a9e5a" stroke-width="1.6" stroke-linecap="round"/>
      <g fill="#7fae6a" stroke="#d2ffd9" stroke-width="0.7">
        <ellipse cx="67" cy="26" rx="3.4" ry="1.8" transform="rotate(-40 67 26)"/>
        <ellipse cx="69" cy="20" rx="3.4" ry="1.8" transform="rotate(30 69 20)"/>
        <ellipse cx="73" cy="15" rx="3" ry="1.6" transform="rotate(-30 73 15)"/>
      </g>
      <path d="M61,28 C57,27 54,28 52,30" fill="none" stroke="#c99a3a" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M52,30 C50,32 51,34 53,33" fill="none" stroke="#c99a3a" stroke-width="1" stroke-linecap="round"/>
    </g>
    <g transform="rotate(18 60 47)">
      <circle cx="60" cy="47" r="24.5" fill="none" stroke="#7d1424" stroke-width="4" stroke-dasharray="118 36" opacity="0.55"/>
      <circle cx="60" cy="47" r="24.5" fill="none" stroke="#e5384d" stroke-width="2.4" stroke-dasharray="118 36"/>
      <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.6">
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(38)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(80)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(122)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(164)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(206)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(248)"/>
        <polygon points="0,-27.5 2.8,-22.5 -2.8,-22.5" transform="translate(60 47) rotate(290)"/>
      </g>
      <path d="M79,32 C83,29 87,30 88,33" fill="none" stroke="#e5384d" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M84,59 C88,61 90,64 89,66" fill="none" stroke="#e5384d" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    <g fill="#e5384d" opacity="0.8">
      <circle cx="88" cy="45" r="1.6"/><circle cx="91" cy="52" r="1.1"/><circle cx="86" cy="39" r="1"/>
    </g>
    <g fill="#eafff4" opacity="0.8">
      <path d="M28,26 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <circle cx="94" cy="24" r="1.5"/><circle cx="34" cy="56" r="1.2"/>
    </g>
  </svg>`,
  // Hearthfire: a black cauldron over a camp fire, its steam curling into a
  // heart and a ward rune - warmth that mends and shelters at once.
  hearthfire: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="hearthfire-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#d92a3e"/><stop offset="45%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ffd166"/></linearGradient>
      <linearGradient id="hearthfire-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#55627d"/><stop offset="55%" stop-color="#2a3244"/><stop offset="100%" stop-color="#141a26"/></linearGradient>
      <radialGradient id="hearthfire-glow" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#ffb066" stop-opacity="0.6"/><stop offset="100%" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.28)"/>
    <circle cx="60" cy="50" r="26" fill="url(#hearthfire-glow)"/>
    <ellipse cx="60" cy="71" rx="30" ry="3.5" fill="rgba(16,20,40,0.35)"/>
    <g fill="#6a7088" stroke="#c7d2e8" stroke-width="0.8">
      <ellipse cx="30" cy="66" rx="6" ry="3.4"/>
      <ellipse cx="88" cy="67" rx="6.6" ry="3.6"/>
      <ellipse cx="40" cy="69" rx="4.4" ry="2.6"/>
      <ellipse cx="79" cy="70" rx="4" ry="2.4"/>
    </g>
    <g stroke-linecap="round">
      <path d="M34,64 L86,62" stroke="#5a3a24" stroke-width="7"/>
      <path d="M34,64 L86,62" stroke="#8a5a34" stroke-width="3"/>
      <path d="M72,68 L44,61" stroke="#4a2f1c" stroke-width="6"/>
      <path d="M72,68 L44,61" stroke="#7a4a2a" stroke-width="2.4"/>
      <path d="M40,63 L82,61 M48,62 L70,68" stroke="#ff8a3d" stroke-width="1.2" opacity="0.7"/>
    </g>
    <g>
      <path d="M40,62 C34,54 36,46 43,40 C42,48 48,50 48,58 C48,62 45,64 42,64 Z" fill="url(#hearthfire-flame)" opacity="0.95"/>
      <path d="M82,62 C88,54 86,46 79,40 C80,48 74,50 74,58 C74,62 77,64 80,64 Z" fill="url(#hearthfire-flame)" opacity="0.95"/>
      <path d="M60,64 C52,56 52,48 60,38 C68,48 68,56 60,64 Z" fill="url(#hearthfire-flame)"/>
      <path d="M60,61 C56,56 56,51 60,45 C64,51 64,56 60,61 Z" fill="#ffe9a8" opacity="0.9"/>
    </g>
    <g>
      <path d="M35,40 C35,22 85,22 85,40" fill="none" stroke="#3a4560" stroke-width="3"/>
      <path d="M35,40 C35,22 85,22 85,40" fill="none" stroke="#8d9bb4" stroke-width="1.4"/>
      <path d="M36,39 C36,55 44,62 60,62 C76,62 84,55 84,39 Z" fill="url(#hearthfire-iron)" stroke="#8d9bb4" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M38,50 C40,56 48,60 60,60 C72,60 80,56 82,50" fill="none" stroke="#ff8a3d" stroke-width="2" opacity="0.55" stroke-linecap="round"/>
      <ellipse cx="60" cy="39" rx="24.5" ry="6" fill="#1c2434" stroke="#9aa8c4" stroke-width="1.8"/>
      <ellipse cx="60" cy="39.5" rx="19.5" ry="4" fill="#4a7a5a"/>
      <ellipse cx="60" cy="39.5" rx="19.5" ry="4" fill="none" stroke="#8ff0b8" stroke-width="1" opacity="0.7"/>
      <g fill="#b8ffd8" opacity="0.8">
        <circle cx="52" cy="39" r="1.4"/><circle cx="63" cy="40" r="1.1"/><circle cx="70" cy="38.5" r="1.2"/>
      </g>
      <path d="M42,46 C44,54 50,58 60,58" fill="none" stroke="#dfe7f2" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
      <ellipse cx="36.5" cy="41" rx="2.4" ry="3" fill="#3a4560" stroke="#8d9bb4" stroke-width="0.9"/>
      <ellipse cx="83.5" cy="41" rx="2.4" ry="3" fill="#3a4560" stroke="#8d9bb4" stroke-width="0.9"/>
      <path d="M46,62 V66 M74,62 V66" stroke="#2a3244" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g fill="url(#hearthfire-flame)" opacity="0.9">
      <path d="M33,58 C28,53 29,47 34,44 C33,50 37,52 36,57 C35.5,60 34,60 33,58 Z"/>
      <path d="M87,58 C92,53 91,47 86,44 C87,50 83,52 84,57 C84.5,60 86,60 87,58 Z"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <path d="M52,32 C48,27 49,21 54,17 C59,13 54,9 51,7" stroke="#ffe3bd" stroke-width="2" opacity="0.55"/>
      <path d="M50,30 C48,26 49,22 52,19" stroke="#ffe3bd" stroke-width="1.1" opacity="0.7"/>
      <path d="M68,32 C72,28 71,22 67,18" stroke="#ffe3bd" stroke-width="1.8" opacity="0.5"/>
    </g>
    <path d="M47,18 C42,14 41,8 45,6 C47.5,4.8 49,6.5 49,8 C49,6.5 50.5,4.8 53,6 C57,8 56,14 51,18 C50,18.7 48,18.7 47,18 Z" fill="#ff8fae" stroke="#ffe0e8" stroke-width="0.9" opacity="0.95"/>
    <path d="M47,16 C44.5,13.5 44.2,10.5 46,9" fill="none" stroke="#ffe0e8" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(73 12)">
      <path d="M0,-6 L6,-3.6 L6,1.6 C6,6 3,8.4 0,10 C-3,8.4 -6,6 -6,1.6 L-6,-3.6 Z" fill="rgba(159,208,255,0.6)" stroke="#bfe0ff" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M0,-2.5 L1.8,0 L0,3.5 L-1.8,0 Z" fill="#eaffff"/>
    </g>
    <g fill="#ffd166" opacity="0.8">
      <path d="M30,30 l1.3,3.4 3.4,1.3 -3.4,1.3 -1.3,3.4 -1.3,-3.4 -3.4,-1.3 3.4,-1.3 Z"/>
      <circle cx="89" cy="32" r="1.4"/><circle cx="22" cy="52" r="1.2"/>
    </g>
  </svg>`,
  // Pilfer: a thief's gloved hand slides the oldest ward - the bottom of the
  // stack - off the enemy's pedestal, trailing stolen gold.
  pilfer: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="pilfer-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#9c6a16"/></linearGradient>
      <linearGradient id="pilfer-glove" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b07a4a"/><stop offset="100%" stop-color="#3a2214"/></linearGradient>
      <radialGradient id="pilfer-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(160,120,255,0.24)"/>
    <ellipse cx="86" cy="69" rx="20" ry="3.4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="80" cy="48" r="24" fill="url(#pilfer-glow)"/>
    <path d="M84,62 H108 V68 H84 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1.3"/>
    <path d="M88,58 H104 V62 H88 Z" fill="#3a4560" stroke="#8d9bb4" stroke-width="1"/>
    <g transform="translate(98 44)">
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 C-5.5,13 -11.5,9 -11.5,2 L-11.5,-8.6 Z" fill="#6c7994" stroke="#c7d2e8" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 Z" fill="#4e5c7c"/>
      <path d="M0,-6 L4,0 L0,7 L-4,0 Z" fill="#b8c4da"/>
    </g>
    <g transform="translate(103 55) rotate(7)">
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 C-5.5,13 -11.5,9 -11.5,2 L-11.5,-8.6 Z" fill="#7d8ba3" stroke="#dfe7f2" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 Z" fill="#55627d"/>
      <path d="M0,-6 L4,0 L0,7 L-4,0 Z" fill="#dbe6ff"/>
    </g>
    <path d="M93,66 C88,66 84,64 80,62" fill="none" stroke="#ffe9a8" stroke-width="1.3" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.75"/>
    <g transform="translate(76 50) rotate(-14)">
      <circle cx="0" cy="1" r="18" fill="#ffe9a8" opacity="0.16"/>
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 C-5.5,13 -11.5,9 -11.5,2 L-11.5,-8.6 Z" fill="url(#pilfer-gold)" stroke="#fff6d8" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M0,-6 L4.5,0 L0,8 L-4.5,0 Z" fill="#fff8e0"/>
      <path d="M-9,-6 L-2,-11" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>
    </g>
    <g>
      <path d="M24,74 C30,69 36,66 42,63 L48,70 C42,73 36,77 30,79 Z" fill="url(#pilfer-glove)" stroke="#160e26" stroke-width="1.2"/>
      <path d="M32,64 L50,56 L54,62 L36,70 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <path d="M34,62 L50,55" stroke="#b0872a" stroke-width="1" opacity="0.8"/>
      <path d="M42,52 C48,46 56,45 61,50 C66,55 65,63 59,67 C52,71 45,68 42,61 C40,58 40,55 42,52 Z" fill="url(#pilfer-glove)" stroke="#160e26" stroke-width="1.3"/>
      <path d="M52,49 C57,43 63,41 69,44 C73,46 72,50 67,51 C62,52 57,52 54,54 Z" fill="url(#pilfer-glove)" stroke="#160e26" stroke-width="1.1"/>
      <path d="M50,62 C54,56 61,54 67,56 C71,58 71,62 66,63.5 C61,65 55,64 52,66 Z" fill="url(#pilfer-glove)" stroke="#160e26" stroke-width="1.1"/>
      <path d="M56,55 C60,52 64,52 67,55" fill="none" stroke="#160e26" stroke-width="1" opacity="0.8"/>
      <path d="M57,59 C60,57 63,57 65,59" fill="none" stroke="#160e26" stroke-width="1" opacity="0.6"/>
      <path d="M46,51 C50,48 54,48 57,51 M46,57 C48,55 51,55 53,57" fill="none" stroke="#d6a86a" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/>
      <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.5">
        <circle cx="47" cy="53" r="1.4"/><circle cx="48" cy="59" r="1.4"/><circle cx="50" cy="65" r="1.3"/>
      </g>
    </g>
    <g fill="#ffe9a8">
      <path d="M70,28 l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8 Z"/>
      <circle cx="34" cy="34" r="1.6" opacity="0.8"/><circle cx="82" cy="22" r="1.2" opacity="0.7"/><circle cx="56" cy="30" r="1" opacity="0.6"/>
    </g>
    <g fill="#d6bcff" opacity="0.6">
      <circle cx="26" cy="42" r="1.2"/><circle cx="90" cy="30" r="1"/>
    </g>
  </svg>`,
  // Mirror Ward: a gilded hand mirror angled to catch a ward in its glass, while
  // an identical copy steps out of the surface in a shimmer of ripples.
  mirrorward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="mirrorward-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="45%" stop-color="#e0b45e"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <linearGradient id="mirrorward-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="45%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#3a6a9a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,200,255,0.26)"/>
    <ellipse cx="58" cy="72" rx="28" ry="4" fill="rgba(16,20,40,0.35)"/>
    <g transform="translate(38 42) rotate(-10)" opacity="0.95">
      <path d="M0,-14 L11.5,-9.5 L11.5,1.5 C11.5,9 5.5,13 0,16 C-5.5,13 -11.5,9 -11.5,1.5 L-11.5,-9.5 Z" fill="rgba(159,208,255,0.32)" stroke="#bfe0ff" stroke-width="1.6" stroke-dasharray="3.5 2.5" stroke-linejoin="round"/>
      <path d="M0,-6 L4.5,0 L0,8 L-4.5,0 Z" fill="#eaffff" opacity="0.9"/>
    </g>
    <g fill="none" stroke="#bfe0ff" stroke-linecap="round">
      <path d="M50,30 C45,34 45,44 51,48" stroke-width="1.6" opacity="0.7"/>
      <path d="M54,26 C47,31 47,47 55,52" stroke-width="1.1" opacity="0.45"/>
    </g>
    <g transform="translate(68 38) rotate(16)">
      <path d="M-2,20 L-15,37 L-9,42 L3,24 Z" fill="url(#mirrorward-gold)" stroke="#6a4a12" stroke-width="1"/>
      <path d="M-12,34 L-6,38 M-14,37 L-8,41" stroke="#6a4a12" stroke-width="1"/>
      <circle cx="-13" cy="40" r="3.4" fill="url(#mirrorward-gold)" stroke="#6a4a12" stroke-width="0.8"/>
      <ellipse cx="0" cy="0" rx="20" ry="24" fill="url(#mirrorward-gold)" stroke="#fff3cf" stroke-width="1.6"/>
      <ellipse cx="0" cy="0" rx="16.5" ry="20.5" fill="url(#mirrorward-glass)" stroke="#6a4a12" stroke-width="1.2"/>
      <path d="M-10,-12 C-14,-4 -14,6 -10,14" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/>
      <g transform="translate(0 1) scale(0.8)">
        <path d="M0,-11 L9,-7.5 L9,1 C9,7 4.5,10.5 0,12.5 C-4.5,10.5 -9,7 -9,1 L-9,-7.5 Z" fill="#7fb2f0" stroke="#eaffff" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M0,-11 L9,-7.5 L9,1 C9,7 4.5,10.5 0,12.5 Z" fill="#4a7ab8" opacity="0.6"/>
        <path d="M0,-4 L2.8,0 L0,5 L-2.8,0 Z" fill="#eaffff"/>
      </g>
      <path d="M-19,-6 C-24,-2 -24,4 -19,8 M19,-6 C24,-2 24,4 19,8" fill="none" stroke="url(#mirrorward-gold)" stroke-width="2"/>
      <path d="M-16,16 C-12,19 -8,20 -3,21 M16,16 C12,19 8,20 3,21" fill="none" stroke="#e0b45e" stroke-width="1.2" opacity="0.8"/>
      <path d="M0,-24 L3,-28 L0,-32 L-3,-28 Z" fill="#bfe0ff" stroke="#eaffff" stroke-width="0.8"/>
    </g>
    <g fill="#eaffff">
      <path d="M26,22 l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6 Z" opacity="0.9"/>
      <path d="M34,58 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.7"/>
      <circle cx="22" cy="40" r="1.3" opacity="0.7"/><circle cx="90" cy="14" r="1.4" opacity="0.8"/><circle cx="46" cy="20" r="1" opacity="0.6"/>
    </g>
  </svg>`,
  // Rally: a war drum beaten into a burst of sparks, the strike lifting a
  // Strength chevron and a fresh ward out of the drumhead.
  rally: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="rally-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a84358"/><stop offset="55%" stop-color="#7d2b40"/><stop offset="100%" stop-color="#4a1626"/></linearGradient>
      <linearGradient id="rally-head" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff8e8"/><stop offset="100%" stop-color="#d8c4a0"/></linearGradient>
      <linearGradient id="rally-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff3bd"/><stop offset="50%" stop-color="#e8bd52"/><stop offset="100%" stop-color="#9c6a16"/></linearGradient>
      <radialGradient id="rally-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd166" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,200,110,0.26)"/>
    <ellipse cx="58" cy="70" rx="28" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="46" cy="38" r="22" fill="url(#rally-glow)"/>
    <g>
      <path d="M34,42 L34,60 C34,65 45,68 58,68 C71,68 82,65 82,60 L82,42 Z" fill="url(#rally-wood)" stroke="#e8bd52" stroke-width="1.6"/>
      <path d="M40,45 C44,52 48,56 52,60 M52,45 C56,52 60,56 64,60 M64,45 C68,52 72,56 76,60" fill="none" stroke="#ffd9c2" stroke-width="1.3" opacity="0.55"/>
      <path d="M34,42 C34,48 45,52 58,52 C71,52 82,48 82,42" fill="none" stroke="#3a1020" stroke-width="1.4" opacity="0.6"/>
      <ellipse cx="58" cy="42" rx="24" ry="8.5" fill="url(#rally-head)" stroke="url(#rally-brass)" stroke-width="2.4"/>
      <ellipse cx="58" cy="42" rx="19" ry="6" fill="none" stroke="#b89a6a" stroke-width="1" opacity="0.7"/>
      <g transform="translate(58 42)" opacity="0.9">
        <circle cx="0" cy="0" r="5.5" fill="none" stroke="#5a8fd6" stroke-width="1.2"/>
        <path d="M0,-5 L3.5,0 L0,5 L-3.5,0 Z" fill="#5a8fd6"/>
      </g>
      <g fill="#e8bd52" stroke="#fff3cf" stroke-width="0.5">
        <rect x="31" y="48" width="4.4" height="6.4" rx="1.5"/>
        <rect x="80.6" y="48" width="4.4" height="6.4" rx="1.5"/>
      </g>
      <path d="M34,60 C34,65 45,68 58,68 C71,68 82,65 82,60" fill="none" stroke="url(#rally-brass)" stroke-width="3"/>
      <path d="M40,44 L44,57 M48,44 L52,58 M56,44 L60,58 M64,44 L68,58 M72,44 L76,57" stroke="#f0e0c4" stroke-width="1.2" opacity="0.75"/>
      <g fill="#e8bd52" stroke="#fff3cf" stroke-width="0.5">
        <circle cx="40" cy="43" r="1.3"/><circle cx="48" cy="42" r="1.3"/><circle cx="56" cy="41.5" r="1.3"/><circle cx="64" cy="42" r="1.3"/><circle cx="72" cy="43" r="1.3"/>
      </g>
    </g>
    <g>
      <path d="M22,24 L44,37" stroke="#5a3a24" stroke-width="5" stroke-linecap="round"/>
      <path d="M22,24 L44,37" stroke="#c99a6a" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="45" cy="37.5" rx="4.8" ry="3.6" transform="rotate(34 45 37.5)" fill="#f0e0c4" stroke="#fff8e8" stroke-width="1"/>
      <path d="M18,16 C24,18 28,22 30,28" fill="none" stroke="#ffe9a8" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g stroke="#ffe9a8" stroke-linecap="round">
      <path d="M46,30 L46,23" stroke-width="2.2"/>
      <path d="M38,32 L33,27" stroke-width="2"/>
      <path d="M54,30 L59,24" stroke-width="2"/>
      <path d="M36,40 L29,40" stroke-width="1.8"/>
    </g>
    <g transform="translate(62 16)">
      <path d="M-9,5 L0,-6 L9,5" fill="none" stroke="#7d1424" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
      <path d="M-9,4 L0,-6 L9,4" fill="none" stroke="#ff8a5a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-9,13 L0,3 L9,13" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g transform="translate(90 26) scale(0.8)">
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 C-5.5,13 -11.5,9 -11.5,2 L-11.5,-8.6 Z" fill="#7a8aa6" stroke="#eef3fc" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M0,-13 L11.5,-8.6 L11.5,2 C11.5,9 5.5,13 0,15 Z" fill="#4e5c7c"/>
      <path d="M0,-6 L4,0 L0,8 L-4,0 Z" fill="#ffe5a0"/>
    </g>
    <g fill="#ffd166">
      <path d="M84,12 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.85"/>
      <circle cx="24" cy="52" r="1.6" opacity="0.8"/>
      <circle cx="96" cy="52" r="1.3" opacity="0.6"/>
      <circle cx="34" cy="14" r="1.1" opacity="0.6"/>
    </g>
  </svg>`,
  // Phalanx: shields locked into a testudo roof, spears bristling behind the
  // wall and two bosses burning blue - the two wards raised at once.
  phalanx: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="phalanx-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dbe6ff"/><stop offset="55%" stop-color="#9aa6bd"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
      <radialGradient id="phalanx-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#bfe4ff" stop-opacity="0.8"/><stop offset="100%" stop-color="#bfe4ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,190,255,0.28)"/>
    <ellipse cx="60" cy="69" rx="32" ry="4" fill="rgba(16,20,40,0.35)"/>
    <g stroke-linecap="round">
      <path d="M14,62 L32,26" stroke="#5a3a24" stroke-width="3"/>
      <path d="M106,62 L88,26" stroke="#5a3a24" stroke-width="3"/>
    </g>
    <g fill="#cfd9ea" stroke="#ffffff" stroke-width="1" stroke-linejoin="round">
      <path d="M30,28 L34,12 L39,26 L34,32 Z"/>
      <path d="M90,28 L86,12 L81,26 L86,32 Z"/>
    </g>
    <path d="M26,48 H94" stroke="#8a5f1c" stroke-width="2.4" stroke-dasharray="5 3" opacity="0.8"/>
    <g transform="translate(48 32) rotate(-12) scale(0.8)">
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 C-5.5,12 -11,8 -11,1 L-11,-10 Z" fill="#7d8ba3" stroke="#c7d2e8" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 Z" fill="#55627d"/>
      <path d="M0,-5 L3.5,0 L0,6 L-3.5,0 Z" fill="#dbe6ff"/>
    </g>
    <g transform="translate(72 32) rotate(12) scale(0.8)">
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 C-5.5,12 -11,8 -11,1 L-11,-10 Z" fill="#7d8ba3" stroke="#c7d2e8" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 Z" fill="#55627d"/>
      <path d="M0,-5 L3.5,0 L0,6 L-3.5,0 Z" fill="#dbe6ff"/>
    </g>
    <g transform="translate(36 52) rotate(-6)">
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 C-5.5,12 -11,8 -11,1 L-11,-10 Z" fill="url(#phalanx-steel)" stroke="#eef3fc" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 Z" fill="#74809a"/>
      <path d="M0,-8 L5,0 L0,9 L-5,0 Z" fill="none" stroke="#eef3fc" stroke-width="1" opacity="0.8"/>
    </g>
    <g transform="translate(84 52) rotate(6)">
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 C-5.5,12 -11,8 -11,1 L-11,-10 Z" fill="url(#phalanx-steel)" stroke="#eef3fc" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M0,-14 L11,-10 L11,1 C11,8 5.5,12 0,14 Z" fill="#74809a"/>
      <path d="M0,-8 L5,0 L0,9 L-5,0 Z" fill="none" stroke="#eef3fc" stroke-width="1" opacity="0.8"/>
    </g>
    <g transform="translate(60 50)">
      <circle cx="0" cy="0" r="17" fill="url(#phalanx-glow)"/>
      <path d="M0,-16 L13,-11.5 L13,1 C13,9 6.5,14 0,16.5 C-6.5,14 -13,9 -13,1 L-13,-11.5 Z" fill="url(#phalanx-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-16 L13,-11.5 L13,1 C13,9 6.5,14 0,16.5 Z" fill="#5a6886" opacity="0.5"/>
      <circle cx="0" cy="0" r="5.5" fill="#bfe4ff" stroke="#eaffff" stroke-width="1.2"/>
      <path d="M0,-3.2 L2.4,0 L0,3.6 L-2.4,0 Z" fill="#ffffff"/>
    </g>
    <g fill="#a9b8d4" stroke="#eef3fc" stroke-width="0.8" stroke-linejoin="round">
      <polygon points="24,42 28,45 24,48 21,45"/>
      <polygon points="96,42 99,45 96,48 93,45"/>
    </g>
    <g fill="#c7d2e8" opacity="0.5">
      <ellipse cx="30" cy="64" rx="6" ry="2.4"/>
      <ellipse cx="60" cy="67" rx="7" ry="2.6"/>
      <ellipse cx="90" cy="64" rx="6" ry="2.4"/>
    </g>
    <g fill="#bfe0ff">
      <path d="M20,22 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.8"/>
      <circle cx="100" cy="16" r="1.4" opacity="0.7"/>
    </g>
  </svg>`,
  // Fortify Line: a bench vise screwed tight on a stack of ward plates, blue
  // light squeezing out of every seam - each ward you own thickens the line.
  fortifyline: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="fortifyline-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9aa8c4"/><stop offset="55%" stop-color="#55627d"/><stop offset="100%" stop-color="#2a3244"/></linearGradient>
      <linearGradient id="fortifyline-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a8784a"/><stop offset="100%" stop-color="#5a3a1e"/></linearGradient>
      <linearGradient id="fortifyline-plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="45%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#4a7ab8"/></linearGradient>
      <radialGradient id="fortifyline-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#9fe0ff" stop-opacity="0.65"/><stop offset="100%" stop-color="#9fe0ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,200,230,0.24)"/>
    <ellipse cx="58" cy="72" rx="32" ry="4" fill="rgba(16,20,40,0.35)"/>
    <rect x="18" y="63" width="84" height="9" rx="2.5" fill="url(#fortifyline-wood)" stroke="#3a2410" stroke-width="1.2"/>
    <path d="M26,66 H94 M30,69 H88" stroke="#3a2410" stroke-width="1" opacity="0.5"/>
    <g fill="#8d9bb4" stroke="#c7d2e8" stroke-width="0.8">
      <circle cx="26" cy="66" r="1.4"/><circle cx="90" cy="66" r="1.4"/>
    </g>
    <path d="M20,30 H36 V60 H20 Z" fill="url(#fortifyline-iron)" stroke="#dfe7f2" stroke-width="1.5"/>
    <path d="M36,32 H40 V58 H36 Z" fill="#3a4560" stroke="#8d9bb4" stroke-width="1"/>
    <g fill="#2a3244" opacity="0.85">
      <polygon points="36,35 40,36 36,38"/><polygon points="36,43 40,44 36,46"/><polygon points="36,51 40,52 36,54"/>
    </g>
    <path d="M26,60 H52 V64 H26 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1"/>
    <path d="M52,55 H88 V61 H52 Z" fill="#4e5c7c" stroke="#8d9bb4" stroke-width="1"/>
    <path d="M52,56.5 H88" stroke="#2a3244" stroke-width="1" opacity="0.7"/>
    <circle cx="58" cy="45" r="24" fill="url(#fortifyline-glow)"/>
    <g transform="translate(50 44)">
      <path d="M0,-13 L9,-9 L9,2 C9,9 4.5,12.5 0,15 C-4.5,12.5 -9,9 -9,2 L-9,-9 Z" fill="#7fb2f0" stroke="#eaffff" stroke-width="1.3" stroke-linejoin="round" opacity="0.85"/>
      <path d="M0,-6 L3.5,0 L0,6.5 L-3.5,0 Z" fill="#eaffff"/>
    </g>
    <g transform="translate(58 44) rotate(3)">
      <path d="M0,-13 L9,-9 L9,2 C9,9 4.5,12.5 0,15 C-4.5,12.5 -9,9 -9,2 L-9,-9 Z" fill="#9fd0ff" stroke="#eaffff" stroke-width="1.3" stroke-linejoin="round" opacity="0.9"/>
      <path d="M0,-6 L3.5,0 L0,6.5 L-3.5,0 Z" fill="#ffffff"/>
    </g>
    <g transform="translate(66 44) rotate(-2)">
      <path d="M0,-13 L9,-9 L9,2 C9,9 4.5,12.5 0,15 C-4.5,12.5 -9,9 -9,2 L-9,-9 Z" fill="url(#fortifyline-plate)" stroke="#eaffff" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M0,-13 L9,-9 L9,2 C9,9 4.5,12.5 0,15 Z" fill="#4a7ab8" opacity="0.4"/>
      <path d="M0,-6 L3.5,0 L0,6.5 L-3.5,0 Z" fill="#ffffff"/>
    </g>
    <g stroke="#bff0ff" stroke-width="1.3" stroke-linecap="round" opacity="0.85">
      <path d="M43,36 L46,32"/><path d="M53,31 L56,28"/><path d="M43,54 L46,58"/><path d="M54,58 L58,61"/>
    </g>
    <path d="M76,30 H90 V60 H76 Z" fill="url(#fortifyline-iron)" stroke="#dfe7f2" stroke-width="1.5"/>
    <path d="M72,32 H76 V58 H72 Z" fill="#3a4560" stroke="#8d9bb4" stroke-width="1"/>
    <g fill="#2a3244" opacity="0.85">
      <polygon points="76,35 72,36 76,38"/><polygon points="76,43 72,44 76,46"/><polygon points="76,51 72,52 76,54"/>
    </g>
    <path d="M72,60 H96 V64 H72 Z" fill="#55627d" stroke="#c7d2e8" stroke-width="1"/>
    <rect x="88" y="38" width="8" height="14" rx="2" fill="#55627d" stroke="#dfe7f2" stroke-width="1"/>
    <path d="M96,45 H106" stroke="#8d9bb4" stroke-width="5"/>
    <path d="M97,42.7 H105 M97,45 H105 M97,47.3 H105" stroke="#3a4560" stroke-width="0.9" opacity="0.8"/>
    <g transform="translate(106 45) rotate(22)">
      <rect x="-3" y="-11" width="6" height="22" rx="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <circle cx="0" cy="-11" r="2.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7"/>
      <circle cx="0" cy="11" r="2.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.7"/>
    </g>
    <g fill="#ffe9a8">
      <path d="M86,22 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.85"/>
      <circle cx="30" cy="46" r="1.4" opacity="0.7"/><circle cx="100" cy="28" r="1.2" opacity="0.6"/>
    </g>
  </svg>`,
  // Reinforce: an old notched ward clamped on the anvil while a hammer drives a
  // riveted iron brace across its face, four rivet heads still glowing from the
  // forge - extra Block welded onto your oldest ward.
  reinforce: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="reinforce-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="45%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="reinforce-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9aa8c4"/><stop offset="50%" stop-color="#55627d"/><stop offset="100%" stop-color="#232a3c"/></linearGradient>
      <linearGradient id="reinforce-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#5a3418"/><stop offset="50%" stop-color="#b07a44"/><stop offset="100%" stop-color="#7a4a26"/></linearGradient>
      <linearGradient id="reinforce-rivet" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff6d8"/><stop offset="55%" stop-color="#ffb054"/><stop offset="100%" stop-color="#c95a1a"/></linearGradient>
      <radialGradient id="reinforce-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffcf8a" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,120,0.24)"/>
    <ellipse cx="60" cy="71" rx="34" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="56" cy="34" r="26" fill="url(#reinforce-glow)"/>
    <g>
      <path d="M12,52 C16,49 24,47 32,47 L86,47 C90,47 92,49 92,52 L92,55 H32 C24,55 16,54 12,52 Z" fill="url(#reinforce-iron)" stroke="#c7d2e8" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M16,51 C22,50 28,49 34,49" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.4" stroke-linecap="round"/>
      <path d="M50,55 H70 L66,62 H54 Z" fill="#3a4560" stroke="#8d9bb4" stroke-width="1"/>
      <path d="M40,62 H80 L86,69 H34 Z" fill="url(#reinforce-iron)" stroke="#c7d2e8" stroke-width="1.2"/>
      <path d="M46,66 H74" stroke="#ffffff" stroke-width="0.8" opacity="0.3" stroke-linecap="round"/>
    </g>
    <g transform="translate(50 27) rotate(-8)">
      <path d="M0,-22 L17,-15.5 L17,2 C17,14 9,20 0,24 C-9,20 -17,14 -17,2 L-17,-15.5 Z" fill="url(#reinforce-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-22 L17,-15.5 L17,2 C17,14 9,20 0,24 Z" fill="#4e5c7c" opacity="0.42"/>
      <path d="M0,-17 L12.5,-12 L12.5,1.5 C12.5,10 7,15.5 0,19" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.35"/>
      <path d="M-7,-15 L-3,-8 L-6,-3 L-1,2 L-5,9 L-2,16" fill="none" stroke="#2a3244" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>
      <path d="M-13,-16 L-11,-13 L-14,-11 L-12,-8" fill="none" stroke="#2a3244" stroke-width="1.1" opacity="0.6"/>
      <path d="M-19,3 H19 V11 H-19 Z" fill="url(#reinforce-iron)" stroke="#dfe7f2" stroke-width="1.2"/>
      <path d="M-19,4.6 H19" stroke="#ffffff" stroke-width="0.8" opacity="0.45"/>
      <path d="M-19,9.6 H19" stroke="#141a26" stroke-width="0.8" opacity="0.5"/>
      <g stroke="#fff6d8" stroke-width="0.6">
        <circle cx="-12.5" cy="7" r="2.5" fill="url(#reinforce-rivet)"/>
        <circle cx="-4.2" cy="7" r="2.5" fill="url(#reinforce-rivet)"/>
        <circle cx="4.2" cy="7" r="2.5" fill="url(#reinforce-rivet)"/>
        <circle cx="12.5" cy="7" r="2.5" fill="url(#reinforce-rivet)"/>
      </g>
      <g fill="#fffdf2" opacity="0.9">
        <circle cx="-13.2" cy="6.2" r="0.7"/><circle cx="-4.9" cy="6.2" r="0.7"/><circle cx="3.5" cy="6.2" r="0.7"/><circle cx="11.8" cy="6.2" r="0.7"/>
      </g>
    </g>
    <g transform="translate(73 21) rotate(30) scale(0.92)">
      <rect x="-2.6" y="-28" width="5.2" height="24" rx="2.4" fill="url(#reinforce-wood)" stroke="#3a2410" stroke-width="1"/>
      <path d="M-1,-25 V-6" stroke="#d6a86a" stroke-width="0.9" opacity="0.6"/>
      <path d="M-13,-8 C-13,-11 -10.5,-12.5 -7,-12.5 H9 C12.5,-12.5 15,-11 15,-8 V5 C15,8 12.5,9.5 9,9.5 H-7 C-10.5,9.5 -13,8 -13,5 Z" fill="url(#reinforce-iron)" stroke="#dfe7f2" stroke-width="1.3"/>
      <path d="M-10,-6 H11" stroke="#ffffff" stroke-width="1" opacity="0.5"/>
      <path d="M-9,7 H10" stroke="#141a26" stroke-width="1" opacity="0.45"/>
    </g>
    <g transform="translate(63 32)">
      <path d="M0,-7 L1.8,-1.8 L7,0 L1.8,1.8 L0,7 L-1.8,1.8 L-7,0 L-1.8,-1.8 Z" fill="#fff3c4" opacity="0.95"/>
      <path d="M0,-3.5 L0.9,-0.9 L3.5,0 L0.9,0.9 L0,3.5 L-0.9,0.9 L-3.5,0 L-0.9,-0.9 Z" fill="#ffffff"/>
    </g>
    <g stroke="#ffd166" stroke-width="1.5" stroke-linecap="round">
      <path d="M58,27 L51,23"/><path d="M58,37 L50,40"/><path d="M68,34 L74,37"/>
    </g>
    <g fill="#ffe9a8">
      <circle cx="49" cy="21" r="1.5"/><circle cx="47" cy="42" r="1.2"/><circle cx="75" cy="39" r="1.2"/><circle cx="27" cy="42" r="1.1" opacity="0.7"/>
      <path d="M86,52 l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2 Z" opacity="0.8"/>
    </g>
  </svg>`,
  // Cleanse: a silver ewer pours clear water over a violet Weak arrow and a
  // barbed Vulnerable ring, washing both into bubbles while a fresh ward
  // crystallises in the basin below.
  cleanse: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="cleanse-ewer" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cfe8ff"/><stop offset="100%" stop-color="#7fa8c8"/></linearGradient>
      <linearGradient id="cleanse-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaffff" stop-opacity="0.9"/><stop offset="60%" stop-color="#8fe0f4" stop-opacity="0.85"/><stop offset="100%" stop-color="#4aa8d0" stop-opacity="0.9"/></linearGradient>
      <linearGradient id="cleanse-bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="cleanse-ward" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eaffff"/><stop offset="50%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#4a7ab8"/></linearGradient>
      <radialGradient id="cleanse-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#9fe8ff" stop-opacity="0.55"/><stop offset="100%" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(150,235,255,0.24)"/>
    <ellipse cx="60" cy="76" rx="28" ry="3.4" fill="rgba(16,20,40,0.32)"/>
    <circle cx="58" cy="46" r="26" fill="url(#cleanse-glow)"/>
    <path d="M43,16 C50,24 46,32 52,42 C55,49 56,54 58,59 L65,58 C62,52 60,47 58,40 C54,32 56,24 52,17 Z" fill="url(#cleanse-water)" opacity="0.9"/>
    <path d="M47,19 C51,27 47,34 53,43 C56,49 57,54 60,58" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.7" stroke-linecap="round"/>
    <g fill="#eaffff" opacity="0.8">
      <circle cx="38" cy="30" r="1.4"/><circle cx="52" cy="30" r="1.1"/><circle cx="41" cy="48" r="1.2"/><circle cx="56" cy="48" r="1"/>
    </g>
    <g transform="translate(34 26) rotate(30)">
      <path d="M-11,0 C-15,7 -14,15 -7,19 C0,23 10,22 14,16 C18,10 17,1 11,-4 Z" fill="url(#cleanse-ewer)" stroke="#eaf6ff" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-8,-4 L-6,-13 H7 L10,-4 Z" fill="#cfe8ff" stroke="#eaf6ff" stroke-width="1.2"/>
      <ellipse cx="0.5" cy="-12.8" rx="7" ry="2.2" fill="#3a6a94" opacity="0.65"/>
      <path d="M7,-14 C12,-16 15,-12 12,-9" fill="none" stroke="#dff0ff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-10,2 C-17,-2 -22,4 -19,10 C-17,14 -12,13 -10,9" fill="none" stroke="#dff0ff" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M-7,7 C-5,13 4,15 10,11" fill="none" stroke="#8fc4e8" stroke-width="1.2" opacity="0.7"/>
      <ellipse cx="-3" cy="3" rx="3.4" ry="5.5" fill="#ffffff" opacity="0.35"/>
      <path d="M-7,-3 H8" stroke="#8fc4e8" stroke-width="1" opacity="0.5"/>
      <path d="M-3,-6 C-1,0 -1,6 -3,11" fill="none" stroke="#8fc4e8" stroke-width="0.9" opacity="0.5"/>
    </g>
    <g transform="translate(22 52) rotate(-10)">
      <path d="M0,-9 L5,-3 L2,-3 L2,6 L-2,6 L-2,-3 L-5,-3 Z" fill="#8a5ac4" stroke="#e0d0ff" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M0,-4 L-1.5,0 L1,2" fill="none" stroke="#2a1040" stroke-width="0.8" opacity="0.7"/>
      <path d="M-6,10 C-2,12 3,12 6,10" fill="none" stroke="#e0d0ff" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2 2" opacity="0.8"/>
    </g>
    <path d="M26,44 C30,40 28,36 32,33" fill="none" stroke="#c9a8ff" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(96 44)">
      <circle r="7.5" fill="none" stroke="#e5384d" stroke-width="2"/>
      <path d="M0,-9 V-12 M6.4,-6.4 L8.5,-8.5 M9,0 H12 M6.4,6.4 L8.5,8.5 M0,9 V12 M-6.4,6.4 L-8.5,8.5 M-9,0 H-12 M-6.4,-6.4 L-8.5,-8.5" stroke="#e5384d" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M-3,-7 L1,-1 L-2,2 L2,7" fill="none" stroke="#ffd9d2" stroke-width="1" stroke-linejoin="round"/>
    </g>
    <path d="M90,36 C86,32 88,28 84,25" fill="none" stroke="#ff8a96" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
    <g fill="#eaffff">
      <path d="M88,20 l1.4,3.4 3.4,1.4 -3.4,1.4 -1.4,3.4 -1.4,-3.4 -3.4,-1.4 3.4,-1.4 Z" opacity="0.8"/>
      <path d="M22,24 l1.1,2.8 2.8,1.1 -2.8,1.1 -1.1,2.8 -1.1,-2.8 -2.8,-1.1 2.8,-1.1 Z" opacity="0.7"/>
    </g>
    <g fill="none" stroke="#eaffff" stroke-width="0.7" opacity="0.55">
      <circle cx="34" cy="36" r="2.4"/><circle cx="86" cy="32" r="2"/><circle cx="70" cy="18" r="1.6"/>
    </g>
    <path d="M33,64 C35,71 46,75 60,75 C74,75 85,71 87,64 Z" fill="url(#cleanse-bowl)" stroke="#c7d2e8" stroke-width="1.4"/>
    <ellipse cx="60" cy="64" rx="27" ry="6.5" fill="#2a3450" stroke="#dfe7f2" stroke-width="1.5"/>
    <ellipse cx="60" cy="64" rx="23" ry="4.8" fill="#3a8ab8"/>
    <ellipse cx="60" cy="63.5" rx="18" ry="3.2" fill="#8fe0f4" opacity="0.75"/>
    <g transform="translate(60 48) scale(0.55)">
      <path d="M0,-22 L17,-15.5 L17,2 C17,14 9,20 0,24 C-9,20 -17,14 -17,2 L-17,-15.5 Z" fill="url(#cleanse-ward)" stroke="#eaffff" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M0,-22 L17,-15.5 L17,2 C17,14 9,20 0,24 Z" fill="#3a7ab8" opacity="0.45"/>
      <path d="M0,-10 L6,0 L0,10 L-6,0 Z" fill="#eaffff"/>
    </g>
    <g fill="none" stroke="#eaffff" stroke-width="1" stroke-linecap="round" opacity="0.8">
      <path d="M46,64 C50,62 54,62 57,64"/><path d="M63,63 C66,61.5 70,61.5 73,63"/>
    </g>
    <g fill="#eaffff">
      <circle cx="47" cy="59" r="1.5" opacity="0.8"/><circle cx="74" cy="57" r="1.2" opacity="0.7"/><circle cx="66" cy="52" r="1" opacity="0.6"/>
    </g>
  </svg>`,
  // Siphon Ward: a brass siphon with a valve wheel draws green life out of a
  // cracked enemy ward, the draining essence pooling into a glowing heart -
  // shatter their newest ward and mend yourself.
  siphonward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="siphonward-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2ebfa"/><stop offset="45%" stop-color="#98a9c6"/><stop offset="100%" stop-color="#4e5c7c"/></linearGradient>
      <linearGradient id="siphonward-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="50%" stop-color="#e0b45e"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <linearGradient id="siphonward-heart" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c8ffe4"/><stop offset="45%" stop-color="#4fd6a0"/><stop offset="100%" stop-color="#1a7a52"/></linearGradient>
      <radialGradient id="siphonward-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0b8" stop-opacity="0.6"/><stop offset="100%" stop-color="#8ff0b8" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,255,180,0.22)"/>
    <ellipse cx="36" cy="66" rx="22" ry="3.4" fill="rgba(16,20,40,0.32)"/>
    <circle cx="38" cy="48" r="22" fill="url(#siphonward-glow)"/>
    <g transform="translate(86 32) rotate(10) scale(0.92)">
      <path d="M0,-23 L18,-16 L18,2 C18,14.5 9.5,21 0,25 C-9.5,21 -18,14.5 -18,2 L-18,-16 Z" fill="url(#siphonward-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-23 L18,-16 L18,2 C18,14.5 9.5,21 0,25 Z" fill="#4e5c7c" opacity="0.45"/>
      <path d="M0,-17 L12.5,-12 L12.5,1.5 C12.5,10.5 7,16 0,19.5" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.35"/>
      <path d="M3,-22 L-2,-13 L4,-6 L-3,1 L2,9 L-2,17" fill="none" stroke="#2a3244" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M3,-22 L-2,-13 L4,-6 L-3,1 L2,9 L-2,17" fill="none" stroke="#8ff0b8" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round" opacity="0.9"/>
      <path d="M0,-7 L4.5,0 L0,8 L-4.5,0 Z" fill="#c94050" stroke="#ffd9d2" stroke-width="0.8" opacity="0.9"/>
      <circle cx="-11" cy="-9" r="1.4" fill="#c7d2e8"/><circle cx="11" cy="-9" r="1.4" fill="#c7d2e8"/><circle cx="-13" cy="5" r="1.4" fill="#c7d2e8"/>
    </g>
    <g fill="#9aa8c4" stroke="#eef3fc" stroke-width="0.7" stroke-linejoin="round">
      <polygon points="64,51 70,48 69,55"/>
      <polygon points="58,58 64,56 62,62"/>
      <polygon points="100,52 105,49 104,55"/>
    </g>
    <g stroke="#8ff0b8" stroke-width="1" stroke-linecap="round" opacity="0.6">
      <path d="M62,49 L57,52"/><path d="M56,56 L52,58"/>
    </g>
    <path d="M70,44 C64,50 58,44 52,46 C46,48 44,52 38,48" fill="none" stroke="#3a2410" stroke-width="8" stroke-linecap="round"/>
    <path d="M70,44 C64,50 58,44 52,46 C46,48 44,52 38,48" fill="none" stroke="url(#siphonward-brass)" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M70,44 C64,50 58,44 52,46 C46,48 44,52 38,48" fill="none" stroke="#8ff0b8" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>
    <path d="M70,44 C64,50 58,44 52,46 C46,48 44,52 38,48" fill="none" stroke="#eafff0" stroke-width="0.8" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(54 45)">
      <rect x="-3.5" y="-6" width="7" height="12" rx="2" fill="url(#siphonward-brass)" stroke="#5a3a10" stroke-width="0.8"/>
      <circle r="7" fill="none" stroke="#e5bf62" stroke-width="2.4"/>
      <path d="M0,-7 V7 M-7,0 H7" stroke="#e5bf62" stroke-width="1.8"/>
      <circle r="2" fill="#fff3cf"/>
    </g>
    <g fill="#8ff0b8">
      <circle cx="63" cy="40" r="1.4" opacity="0.9"/><circle cx="46" cy="41" r="1.1" opacity="0.8"/><circle cx="58" cy="54" r="1" opacity="0.7"/>
    </g>
    <g transform="translate(30 50)">
      <path d="M0,9 C-3,6 -13,0 -13,-7 C-13,-12 -7,-15 -2.5,-10.5 L0,-8 L2.5,-10.5 C7,-15 13,-12 13,-7 C13,0 3,6 0,9 Z" fill="url(#siphonward-heart)" stroke="#eafff0" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,9 C-3,6 -13,0 -13,-7 C-13,-12 -7,-15 -2.5,-10.5 L0,-8 Z" fill="#1a6a4e" opacity="0.35"/>
      <path d="M-8,-5 C-9,-8 -6,-10 -4,-8" fill="none" stroke="#eafff0" stroke-width="1.4" opacity="0.7" stroke-linecap="round"/>
      <path d="M-9,1 H-4 L-2,-2 L1,4 L3,0 H8" fill="none" stroke="#eafff0" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    </g>
    <g fill="#8ff0b8">
      <path d="M45,33 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z" opacity="0.9"/>
      <circle cx="17" cy="40" r="1.4" opacity="0.8"/><circle cx="20" cy="61" r="1.2" opacity="0.7"/>
    </g>
    <path d="M12,58 q5,-2 8,2" fill="none" stroke="#8ff0b8" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  // Spiked Ward: a ward cracked open from within, four barbed iron spikes
  // bursting out of the red-hot seam and shards flying loose - block now, and
  // bite back when it finally shatters.
  spikedward: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="spikedward-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#eafff4"/><stop offset="45%" stop-color="#9ac4b4"/><stop offset="100%" stop-color="#46685e"/></linearGradient>
      <linearGradient id="spikedward-iron" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#232a3c"/><stop offset="45%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#c7d2e8"/><stop offset="100%" stop-color="#2a3244"/></linearGradient>
      <radialGradient id="spikedward-hot" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff0c4" stop-opacity="0.95"/><stop offset="45%" stop-color="#ff9a4a" stop-opacity="0.7"/><stop offset="100%" stop-color="#e5384d" stop-opacity="0"/></radialGradient>
      <radialGradient id="spikedward-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb06a" stop-opacity="0.5"/><stop offset="100%" stop-color="#ffb06a" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,255,190,0.22)"/>
    <ellipse cx="60" cy="70" rx="30" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="58" cy="40" r="24" fill="url(#spikedward-glow)"/>
    <g transform="translate(55 38) rotate(-6) scale(1.04)">
      <path d="M0,-23 L18,-16 L18,2 C18,14.5 9.5,21 0,25 C-9.5,21 -18,14.5 -18,2 L-18,-16 Z" fill="url(#spikedward-steel)" stroke="#eef3fc" stroke-width="2" stroke-linejoin="round"/>
      <path d="M0,-23 L18,-16 L18,2 C18,14.5 9.5,21 0,25 Z" fill="#4e5c7c" opacity="0.42"/>
      <path d="M0,-18 L13,-12.5 L13,1.5 C13,10.5 7,16 0,19.5" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.4"/>
      <circle cx="-10.5" cy="-8" r="1.3" fill="#c7d2e8"/><circle cx="10.5" cy="-8" r="1.3" fill="#c7d2e8"/><circle cx="-11" cy="7" r="1.3" fill="#c7d2e8"/><circle cx="11" cy="7" r="1.3" fill="#c7d2e8"/>
      <path d="M0,-8 L5,0 L0,9 L-5,0 Z" fill="none" stroke="#ffe5a0" stroke-width="1.2" opacity="0.75"/>
    </g>
    <g transform="translate(58 39)">
      <circle cx="2" cy="0" r="13" fill="url(#spikedward-hot)"/>
      <path d="M0,-25 L-5,-16 L3,-10 L-2,-1 L5,5 L-1,13 L5,22" fill="none" stroke="#7a2a1a" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M0,-25 L-5,-16 L3,-10 L-2,-1 L5,5 L-1,13 L5,22" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M0,-25 L-5,-16 L3,-10 L-2,-1" fill="none" stroke="#fff6d8" stroke-width="0.6" stroke-linejoin="round" stroke-linecap="round"/>
    </g>
    <g transform="translate(58 39)">
      <g transform="translate(1 -17) rotate(32)">
        <ellipse cy="1" rx="5" ry="3" fill="#ff9a4a" opacity="0.75"/>
        <path d="M0,-18 L3.4,-7 L2,2 L-2,2 L-3.4,-7 Z" fill="url(#spikedward-iron)" stroke="#eef3fc" stroke-width="1" stroke-linejoin="round"/>
        <path d="M-3.4,-7 L-8,-4 L-2.8,-2.5 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M3.4,-7 L8,-4 L2.8,-2.5 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M-2,2 L0,-1.5 L2,2 Z" fill="#ffb054"/>
      </g>
      <g transform="translate(5 -8) rotate(72)">
        <ellipse cy="1" rx="5" ry="3" fill="#ff9a4a" opacity="0.75"/>
        <path d="M0,-26 L3.2,-7 L2,2 L-2,2 L-3.2,-7 Z" fill="url(#spikedward-iron)" stroke="#eef3fc" stroke-width="1" stroke-linejoin="round"/>
        <path d="M-3.2,-7 L-7.4,-4 L-2.6,-2.5 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M3.2,-7 L7.4,-4 L2.6,-2.5 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M-2,2 L0,-1.5 L2,2 Z" fill="#ffb054"/>
      </g>
      <g transform="translate(6 4) rotate(112)">
        <ellipse cy="1" rx="5" ry="3" fill="#ff9a4a" opacity="0.75"/>
        <path d="M0,-23 L3.4,-7.5 L2.1,2 L-2.1,2 L-3.4,-7.5 Z" fill="url(#spikedward-iron)" stroke="#eef3fc" stroke-width="1" stroke-linejoin="round"/>
        <path d="M-3.4,-7.5 L-7.5,-4.5 L-2.8,-3 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M3.4,-7.5 L7.5,-4.5 L2.8,-3 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M-2.1,2 L0,-1.8 L2.1,2 Z" fill="#ffb054"/>
      </g>
      <g transform="translate(2 14) rotate(150)">
        <ellipse cy="1" rx="4.6" ry="2.8" fill="#ff9a4a" opacity="0.75"/>
        <path d="M0,-18 L3,-6.5 L1.9,2 L-1.9,2 L-3,-6.5 Z" fill="url(#spikedward-iron)" stroke="#eef3fc" stroke-width="1" stroke-linejoin="round"/>
        <path d="M-3,-6.5 L-6.6,-4 L-2.5,-2.4 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M3,-6.5 L6.6,-4 L2.5,-2.4 Z" fill="#55627d" stroke="#eef3fc" stroke-width="0.6"/>
        <path d="M-1.9,2 L0,-1.6 L1.9,2 Z" fill="#ffb054"/>
      </g>
    </g>
    <g fill="#6c7994" stroke="#eef3fc" stroke-width="0.7" stroke-linejoin="round">
      <polygon points="28,58 35,55 33,63"/>
      <polygon points="86,61 92,57 92,65"/>
      <polygon points="24,27 28,22 31,28"/>
    </g>
    <g stroke="#ffd9c2" stroke-width="1" stroke-linecap="round" opacity="0.6">
      <path d="M31,62 L26,66"/><path d="M90,66 L95,70"/><path d="M26,22 L21,19"/>
    </g>
    <g fill="#ffe9a8" opacity="0.85">
      <path d="M88,20 l1.3,3.2 3.2,1.3 -3.2,1.3 -1.3,3.2 -1.3,-3.2 -3.2,-1.3 3.2,-1.3 Z"/>
      <circle cx="30" cy="40" r="1.3" opacity="0.7"/><circle cx="94" cy="38" r="1.1" opacity="0.6"/>
    </g>
  </svg>`,
  // Capacitor: a brass-capped Leyden jar charged with three crackling motes of
  // energy, a bolt arcing from its rod to the copper foil - power bottled now,
  // spent next turn.
  capacitor: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="capacitor-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.4"/><stop offset="50%" stop-color="#bfe4ff" stop-opacity="0.12"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.35"/></linearGradient>
      <linearGradient id="capacitor-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c4"/><stop offset="50%" stop-color="#e0b45e"/><stop offset="100%" stop-color="#8a5f1c"/></linearGradient>
      <linearGradient id="capacitor-foil" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#b06a2a"/><stop offset="35%" stop-color="#ffcf8a"/><stop offset="65%" stop-color="#d68a3a"/><stop offset="100%" stop-color="#7a4a16"/></linearGradient>
      <radialGradient id="capacitor-orb" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#fffdf2"/><stop offset="55%" stop-color="#ffd166"/><stop offset="100%" stop-color="#ff8a3d" stop-opacity="0.6"/></radialGradient>
      <radialGradient id="capacitor-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd166" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,210,110,0.26)"/>
    <ellipse cx="60" cy="71" rx="24" ry="4" fill="rgba(16,20,40,0.35)"/>
    <circle cx="60" cy="40" r="26" fill="url(#capacitor-glow)"/>
    <path d="M46,24 H74 V57 C74,63.5 68,67 60,67 C52,67 46,63.5 46,57 Z" fill="url(#capacitor-glass)" stroke="#cfe8ff" stroke-width="1.6"/>
    <g>
      <path d="M46,46 V57 C46,63.5 52,67 60,67 C68,67 74,63.5 74,57 V46 Z" fill="url(#capacitor-foil)" stroke="#ffd9a8" stroke-width="1"/>
      <path d="M46,46 H74" stroke="#fff3cf" stroke-width="1.2" opacity="0.75"/>
      <path d="M51,50 V58 M56,49 V60 M62,49 V60 M68,50 V58" stroke="#8a5f1c" stroke-width="0.8" opacity="0.5"/>
      <path d="M49,54 C50,60 54,63 60,64" fill="none" stroke="#fff3cf" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>
    </g>
    <g>
      <circle cx="54" cy="39" r="3.6" fill="url(#capacitor-orb)"/>
      <circle cx="66" cy="35.5" r="2.8" fill="url(#capacitor-orb)"/>
      <circle cx="61" cy="42" r="2.2" fill="url(#capacitor-orb)"/>
      <path d="M56,30 L60,34 L57,36.5 L62,40.5" fill="none" stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M67,42 L64,45" fill="none" stroke="#ffe9a8" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    </g>
    <path d="M55,5 C48,10 46,22 48,32 L46,38" fill="none" stroke="#ffb054" stroke-width="4" opacity="0.3" stroke-linecap="round"/>
    <path d="M55,5 L49,12 L53,16 L46,24 L50,31 L47,38" fill="none" stroke="#ffe9a8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M65,6 C74,10 80,20 77,32 L73,42" fill="none" stroke="#ffb054" stroke-width="5" opacity="0.3" stroke-linecap="round"/>
    <path d="M65,6 L71,12 L67,16 L76,24 L72,30 L78,37 L74,43" fill="none" stroke="#ffe9a8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M71,12 L75,11" fill="none" stroke="#ffe9a8" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="42" y="21" width="36" height="5" rx="2.4" fill="url(#capacitor-brass)" stroke="#fff3cf" stroke-width="0.8"/>
    <rect x="52" y="14" width="16" height="7.5" rx="2" fill="#8a5a2a" stroke="#d6a86a" stroke-width="1"/>
    <path d="M54,16 H66 M54,18.5 H66" stroke="#5a3418" stroke-width="0.8" opacity="0.7"/>
    <rect x="58.6" y="5" width="2.8" height="10" fill="url(#capacitor-brass)" stroke="#8a5f1c" stroke-width="0.5"/>
    <circle cx="60" cy="5.5" r="4" fill="url(#capacitor-brass)" stroke="#fff3cf" stroke-width="0.9"/>
    <circle cx="58.8" cy="4.3" r="1.2" fill="#fff8e0" opacity="0.9"/>
    <path d="M44,28 C43,36 43,44 45,50" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    <circle cx="48" cy="29" r="1.2" fill="#ffffff" opacity="0.7"/>
    <g fill="#ffd166">
      <path d="M26,22 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.85"/>
      <circle cx="94" cy="20" r="1.4" opacity="0.7"/><circle cx="25" cy="48" r="1.2" opacity="0.6"/><circle cx="92" cy="62" r="1.1" opacity="0.5"/>
    </g>
  </svg>`,
};
