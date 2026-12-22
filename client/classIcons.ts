import type { ClassId } from '../shared/types';

/** Hand-crafted class emblems (32x32 SVG) shown on the class picker and card library. */
export const CLASS_ICON_SVG: Record<ClassId, string> = {
  // Warden: a tower shield, banded and riveted, its boss holding a steady rune -
  // the wall that does not break.
  warden: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="warden-bg" cx="50%" cy="40%" r="62%"><stop offset="0%" stop-color="#2e4a68"/><stop offset="100%" stop-color="#0e141e"/></radialGradient>
      <linearGradient id="warden-plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#8fb8e0"/><stop offset="52%" stop-color="#5b7fa6"/><stop offset="100%" stop-color="#2a405a"/></linearGradient>
      <linearGradient id="warden-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eaf4ff"/><stop offset="100%" stop-color="#7fa8d0"/></linearGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#warden-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#8fb8e0" stroke-width="0.7" opacity="0.5"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#8fb8e0" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.32"/>
    <circle cx="16" cy="13" r="8" fill="#9dc3e8" opacity="0.12"/>
    <path d="M16 3.6 L25.8 7.4 V15 C25.8 21.6 21.4 26.4 16 28.8 C10.6 26.4 6.2 21.6 6.2 15 V7.4 Z" fill="url(#warden-plate)" stroke="url(#warden-rim)" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M16 5.8 L23.6 8.6 V14.9 C23.6 20 20.1 23.8 16 25.8 C11.9 23.8 8.4 20 8.4 14.9 V8.6 Z" fill="#182838" stroke="#7fa8d0" stroke-width="0.7"/>
    <path d="M16 5.8 V25.8" stroke="#a8ccf0" stroke-width="0.8" opacity="0.8"/>
    <path d="M8.4 13.6 H23.6" stroke="#a8ccf0" stroke-width="0.8" opacity="0.8"/>
    <circle cx="16" cy="13.6" r="4.4" fill="#22384e" stroke="#cfe4fa" stroke-width="0.9"/>
    <circle cx="16" cy="13.6" r="2.8" fill="#0e1a28" stroke="#8fb8e0" stroke-width="0.5"/>
    <path d="M16 11.4 L17.1 12.9 L18.8 13.5 L17.2 14.3 L16 15.9 L14.8 14.3 L13.2 13.5 L14.9 12.9 Z" fill="#bfe0ff"/>
    <g fill="#cfe4fa" stroke="#2a405a" stroke-width="0.3">
      <circle cx="9.6" cy="9.6" r="0.9"/><circle cx="22.4" cy="9.6" r="0.9"/><circle cx="10" cy="21.6" r="0.9"/><circle cx="22" cy="21.6" r="0.9"/>
    </g>
    <path d="M10 8.8 C11.5 6.8 13.5 5.6 15.5 5.2" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>
  </svg>`,
  // Assassin: a pointed cowl with burning eye-slits, a slim dagger laid across
  // it and a bead of blood running off the blade.
  assassin: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="assassin-bg" cx="50%" cy="40%" r="62%"><stop offset="0%" stop-color="#4a1622"/><stop offset="100%" stop-color="#140810"/></radialGradient>
      <linearGradient id="assassin-hood" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#4a1e2a"/><stop offset="100%" stop-color="#1e0a12"/></linearGradient>
      <linearGradient id="assassin-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e8eef8"/><stop offset="55%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
      <radialGradient id="assassin-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff5a70" stop-opacity="0.85"/><stop offset="100%" stop-color="#ff5a70" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#assassin-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#ff7a8c" stroke-width="0.7" opacity="0.45"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#ff7a8c" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.28"/>
    <path d="M16 3.8 C23.2 5 27.2 11 26.2 18.2 C25.5 22.6 23.2 25.6 20.4 27.8 C19.6 24.6 18.4 21.2 16 19.2 C13.6 21.2 12.4 24.6 11.6 27.8 C8.8 25.6 6.5 22.6 5.8 18.2 C4.8 11 8.8 5 16 3.8 Z" fill="url(#assassin-hood)" stroke="#ff9aa8" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M16 7.4 C20.2 8.6 22.2 12 21.4 15.8 C20.8 18.8 18.8 21 16 22.6 C13.2 21 11.2 18.8 10.6 15.8 C9.8 12 11.8 8.6 16 7.4 Z" fill="#120810" stroke="#6a2838" stroke-width="0.5"/>
    <circle cx="13" cy="14" r="2.9" fill="url(#assassin-glow)"/>
    <circle cx="19" cy="14" r="2.9" fill="url(#assassin-glow)"/>
    <path d="M10.2 14.8 L14.8 13.2 L14.2 15.8 L11 16.8 Z" fill="#ff5a70" stroke="#ffd0d8" stroke-width="0.3"/>
    <path d="M21.8 14.8 L17.2 13.2 L17.8 15.8 L21 16.8 Z" fill="#ff5a70" stroke="#ffd0d8" stroke-width="0.3"/>
    <path d="M16 8.2 C18.8 9 20.4 11.2 20.6 13.6" fill="none" stroke="#ff9aa8" stroke-width="0.6" opacity="0.4" stroke-linecap="round"/>
    <g transform="translate(14.95 19.55) rotate(45) scale(0.86)">
      <polygon points="0,-13.5 1.8,-8.5 1.8,3.8 -1.8,3.8 -1.8,-8.5" fill="url(#assassin-steel)" stroke="#ffe8ec" stroke-width="0.55" stroke-linejoin="round"/>
      <path d="M0,-13 V3.8" stroke="#ffffff" stroke-width="0.45" opacity="0.75"/>
      <path d="M-0.8,-6 L0.8,-3" stroke="#c94050" stroke-width="0.5" opacity="0.8"/>
      <rect x="-4.6" y="3.6" width="9.2" height="1.9" rx="0.95" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.35"/>
      <rect x="-1.1" y="5.5" width="2.2" height="4.6" rx="0.9" fill="#3a1a20" stroke="#c94050" stroke-width="0.35"/>
      <path d="M-1.1,6.8 H1.1 M-1.1,8.2 H1.1" stroke="#c94050" stroke-width="0.35" opacity="0.8"/>
      <circle cx="0" cy="11.2" r="1.5" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.35"/>
    </g>
    <path d="M22.6 10.8 C23.5 12.6 24.8 14 24.8 15.6 a2.2,2.2 0 1 1 -4.4,0 C20.4 14 21.7 12.6 22.6 10.8 Z" fill="#e5384d" stroke="#ffb0b8" stroke-width="0.4"/>
    <path d="M21.4 14.8 C21.4 15.8 21.7 16.4 22.3 16.8" fill="none" stroke="#ffd9d2" stroke-width="0.45" stroke-linecap="round" opacity="0.8"/>
    <circle cx="24.8" cy="19.2" r="0.7" fill="#e5384d" stroke="#ffb0b8" stroke-width="0.25" opacity="0.9"/>
    <path d="M8 24.5 C6.8 22.5 6.5 20.5 7.2 18.5" fill="none" stroke="#ff7a8c" stroke-width="0.7" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  // Berserker: a horned oni mask, brows knotted and eyes lit, flame licking up
  // behind it - the red line crossed.
  berserker: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="berserker-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#5a2a12"/><stop offset="100%" stop-color="#170c08"/></radialGradient>
      <linearGradient id="berserker-mask" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0%" stop-color="#7a2e22"/><stop offset="55%" stop-color="#4a1816"/><stop offset="100%" stop-color="#240a0c"/></linearGradient>
      <linearGradient id="berserker-horn" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#8a5a30"/><stop offset="100%" stop-color="#f0d8b0"/></linearGradient>
      <linearGradient id="berserker-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#ff5a3d"/><stop offset="60%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ffd166"/></linearGradient>
      <radialGradient id="berserker-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffb347" stop-opacity="0.9"/><stop offset="100%" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#berserker-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#ff9a6a" stroke-width="0.7" opacity="0.45"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#ff9a6a" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.28"/>
    <path d="M7.5 12 C5 9.5 4.5 7 5.8 4.6 C7.5 6.2 8.8 8 9.4 10.2 Z" fill="url(#berserker-flame)" opacity="0.85"/>
    <path d="M24.5 12 C27 9.5 27.5 7 26.2 4.6 C24.5 6.2 23.2 8 22.6 10.2 Z" fill="url(#berserker-flame)" opacity="0.85"/>
    <path d="M8.6 8.6 C5.6 6.2 4.4 3.4 5.6 1.8 C7.8 2.8 9.8 5 10.8 7.8 Z" fill="url(#berserker-horn)" stroke="#ffe9c4" stroke-width="0.5" stroke-linejoin="round"/>
    <path d="M23.4 8.6 C26.4 6.2 27.6 3.4 26.4 1.8 C24.2 2.8 22.2 5 21.2 7.8 Z" fill="url(#berserker-horn)" stroke="#ffe9c4" stroke-width="0.5" stroke-linejoin="round"/>
    <path d="M16 4.8 C21 4.8 25.4 6.8 26.4 11.2 C27.4 15.6 25 21 21 24.4 C19.5 25.8 18 26.6 16 27.4 C14 26.6 12.5 25.8 11 24.4 C7 21 4.6 15.6 5.6 11.2 C6.6 6.8 11 4.8 16 4.8 Z" fill="url(#berserker-mask)" stroke="#ff9a6a" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M16 4.8 C21 4.8 25.4 6.8 26.4 11.2 C27.4 15.6 25 21 21 24.4 C19.5 25.8 18 26.6 16 27.4 Z" fill="#140608" opacity="0.35"/>
    <path d="M8.4 10.4 C11 9 13.4 8.8 15.4 9.6 M23.6 10.4 C21 9 18.6 8.8 16.6 9.6" fill="none" stroke="#2a0a0c" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="12" cy="13.8" rx="3.4" ry="2.6" fill="url(#berserker-glow)"/>
    <ellipse cx="20" cy="13.8" rx="3.4" ry="2.6" fill="url(#berserker-glow)"/>
    <path d="M9.4 14 L14.4 12.6 L13.8 15.4 L10.2 16 Z" fill="#ffb347" stroke="#ffe9c4" stroke-width="0.35"/>
    <path d="M22.6 14 L17.6 12.6 L18.2 15.4 L21.8 16 Z" fill="#ffb347" stroke="#ffe9c4" stroke-width="0.35"/>
    <path d="M15 16.4 H17 L16 18.6 Z" fill="#2a0a0c" opacity="0.8"/>
    <path d="M16 8.2 L17 9.8 L16 11.4 L15 9.8 Z" fill="#ffd166" stroke="#fff3cf" stroke-width="0.3"/>
    <path d="M10.6 19.6 C13 18.6 15 19 16 20 C17 19 19 18.6 21.4 19.6 C20.4 22.6 18.4 24.2 16 24.8 C13.6 24.2 11.6 22.6 10.6 19.6 Z" fill="#1a0608" stroke="#ff7a5a" stroke-width="0.5"/>
    <path d="M11.6 19.9 L13 19.4 L12.8 21.2 Z M14.6 19.5 L15.6 19.8 L15.4 21.4 Z M17.4 19.8 L18.4 19.5 L17.6 21.4 Z M19.2 19.4 L20.4 19.9 L19.4 21.2 Z" fill="#f0e0c8" opacity="0.9"/>
    <path d="M13.4 23.2 L14.6 22.2 L14.8 24 Z" fill="#f0e0c8" opacity="0.8"/>
    <path d="M6.5 23.5 C4.6 21 4.6 18.4 6.2 16.4 C6.4 18.8 7.6 20.4 9 22 Z" fill="url(#berserker-flame)" opacity="0.8"/>
    <path d="M25.5 23.5 C27.4 21 27.4 18.4 25.8 16.4 C25.6 18.8 24.4 20.4 23 22 Z" fill="url(#berserker-flame)" opacity="0.8"/>
    <circle cx="8" cy="6.5" r="0.8" fill="#ffd166" opacity="0.8"/>
    <circle cx="24.5" cy="6" r="0.6" fill="#ffd166" opacity="0.7"/>
  </svg>`,
  // Arcanist: a sigil circle, rings and runes around a violet star, its core
  // burning white - the ninth circle drawn.
  arcanist: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="arcanist-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#3a2458"/><stop offset="100%" stop-color="#100818"/></radialGradient>
      <linearGradient id="arcanist-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8dcff"/><stop offset="50%" stop-color="#b48ef0"/><stop offset="100%" stop-color="#7a4ac0"/></linearGradient>
      <radialGradient id="arcanist-core" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#d9b8ff"/><stop offset="100%" stop-color="#a05aff" stop-opacity="0"/></radialGradient>
      <linearGradient id="arcanist-tri" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c86bff"/><stop offset="100%" stop-color="#6a3aa8"/></linearGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#arcanist-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#b48ef0" stroke-width="0.7" opacity="0.45"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#b48ef0" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.28"/>
    <circle cx="16" cy="16" r="10.6" fill="none" stroke="url(#arcanist-ring)" stroke-width="1.1"/>
    <circle cx="16" cy="16" r="9" fill="#1e1230" fill-opacity="0.6" stroke="#d9c4ff" stroke-width="0.5" stroke-dasharray="1.4 1.8" opacity="0.8"/>
    <polygon points="16,6.8 24,20.6 8,20.6" fill="url(#arcanist-tri)" fill-opacity="0.18" stroke="#c86bff" stroke-width="0.8" stroke-linejoin="round"/>
    <polygon points="16,25.2 8,11.4 24,11.4" fill="none" stroke="#c86bff" stroke-width="0.6" stroke-dasharray="1 1.6" stroke-linejoin="round" opacity="0.4"/>
    <circle cx="16" cy="16" r="5.6" fill="url(#arcanist-core)" opacity="0.9"/>
    <circle cx="16" cy="16" r="3.4" fill="#2a1840" stroke="#e8dcff" stroke-width="0.7"/>
    <path d="M16 13 L17.6 16 L16 19 L14.4 16 Z" fill="#e8dcff"/>
    <circle cx="16" cy="16" r="1" fill="#ffffff"/>
    <g stroke="#d9c4ff" stroke-width="0.8" stroke-linecap="round" opacity="0.9">
      <path d="M16 4.2 V6.2 M15 5.2 H17"/>
      <path d="M27.8 16 H25.8 M26.8 15 V17"/>
      <path d="M16 27.8 V25.8 M15 26.8 H17"/>
      <path d="M4.2 16 H6.2 M5.2 15 V17"/>
    </g>
    <circle cx="25" cy="9" r="1" fill="#e8dcff" opacity="0.9"/>
    <circle cx="7" cy="23" r="0.8" fill="#c86bff" opacity="0.8"/>
    <path d="M23.5 23.5 l0.8,1.8 1.8,0.8 -1.8,0.8 -0.8,1.8 -0.8,-1.8 -1.8,-0.8 1.8,-0.8 Z" fill="#e8dcff" opacity="0.7"/>
  </svg>`,
  // Oracle: an open eye ringed by rays above a crescent mirror, teal light
  // gathered in the iris - the long look.
  oracle: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="oracle-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#123e3c"/><stop offset="100%" stop-color="#081418"/></radialGradient>
      <linearGradient id="oracle-eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8fff6"/><stop offset="100%" stop-color="#5fd6c0"/></linearGradient>
      <radialGradient id="oracle-iris" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#c8fff2"/><stop offset="55%" stop-color="#3aa898"/><stop offset="100%" stop-color="#0e4a46"/></radialGradient>
      <linearGradient id="oracle-moon" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8ff0e0"/><stop offset="100%" stop-color="#2a6a62"/></linearGradient>
      <radialGradient id="oracle-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#8ff0e0" stop-opacity="0.8"/><stop offset="100%" stop-color="#5fd6c0" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#oracle-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#5fd6c0" stroke-width="0.7" opacity="0.45"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#5fd6c0" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.28"/>
    <circle cx="16" cy="14" r="8" fill="url(#oracle-glow)"/>
    <g stroke="#8ff0e0" stroke-width="0.7" stroke-linecap="round" opacity="0.6">
      <path d="M16 2.8 V5"/>
      <path d="M8.4 5.6 L9.8 7.4"/>
      <path d="M23.6 5.6 L22.2 7.4"/>
      <path d="M4 12 L6.4 12.6"/>
      <path d="M28 12 L25.6 12.6"/>
    </g>
    <path d="M3.8 14.6 C7.6 10.2 11.6 8.4 16 8.4 C20.4 8.4 24.4 10.2 28.2 14.6 C24.4 19 20.4 20.8 16 20.8 C11.6 20.8 7.6 19 3.8 14.6 Z" fill="#0a2224" stroke="url(#oracle-eye)" stroke-width="1" stroke-linejoin="round"/>
    <path d="M6.4 14.6 C9.8 11.2 12.8 9.8 16 9.8 C19.2 9.8 22.2 11.2 25.6 14.6 C22.2 17.8 19.2 19.2 16 19.2 C12.8 19.2 9.8 17.8 6.4 14.6 Z" fill="none" stroke="#8ff0e0" stroke-width="0.5" opacity="0.5"/>
    <circle cx="16" cy="14.6" r="4.8" fill="url(#oracle-iris)" stroke="#d8fff6" stroke-width="0.6"/>
    <circle cx="16" cy="14.6" r="2.6" fill="#06282a"/>
    <ellipse cx="16" cy="14.6" rx="1" ry="2.6" fill="#03181a"/>
    <circle cx="14.4" cy="12.9" r="1.2" fill="#ffffff" opacity="0.85"/>
    <circle cx="18" cy="16.4" r="0.7" fill="#8ff0e0" opacity="0.8"/>
    <path d="M7 11.4 L5.4 9.8 M25 11.4 L26.6 9.8" stroke="#8ff0e0" stroke-width="0.6" stroke-linecap="round" opacity="0.5"/>
    <path d="M5.6 20.4 C7.4 27 24.6 27 26.4 20.4 C23 23.4 9 23.4 5.6 20.4 Z" fill="url(#oracle-moon)" stroke="#d8fff6" stroke-width="0.6" stroke-linejoin="round"/>
    <path d="M8.4 22.2 C11 24.2 21 24.2 23.6 22.2" fill="none" stroke="#0a2224" stroke-width="0.8" opacity="0.6"/>
    <circle cx="16" cy="25.2" r="1.1" fill="#d8fff6" opacity="0.9"/>
    <path d="M16 27.4 V29" stroke="#5fd6c0" stroke-width="0.6" opacity="0.5"/>
    <g fill="#8ff0e0" opacity="0.7"><circle cx="6.8" cy="8" r="0.7"/><circle cx="25.2" cy="8" r="0.7"/></g>
  </svg>`,
  // Duelist: a court card with its diamond pip under a slim rapier, swept guard
  // and gold pommel, the point catching a spark - the even hand.
  duelist: `<svg viewBox="0 0 32 32" width="100%" height="100%">
    <defs>
      <radialGradient id="duelist-bg" cx="50%" cy="42%" r="62%"><stop offset="0%" stop-color="#4a3a14"/><stop offset="100%" stop-color="#161206"/></radialGradient>
      <linearGradient id="duelist-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="50%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="duelist-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3cf"/><stop offset="50%" stop-color="#e5bf62"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
      <linearGradient id="duelist-card" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#3a3218"/><stop offset="100%" stop-color="#1a1408"/></linearGradient>
      <radialGradient id="duelist-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9a8" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="16" cy="16" r="15.2" fill="url(#duelist-bg)"/>
    <circle cx="16" cy="16" r="14.2" fill="none" stroke="#e5bf62" stroke-width="0.7" opacity="0.5"/>
    <circle cx="16" cy="16" r="12.4" fill="none" stroke="#e5bf62" stroke-width="0.5" stroke-dasharray="1 2.6" opacity="0.3"/>
    <g transform="rotate(-14 13 17)">
      <rect x="5.8" y="8.2" width="14.4" height="19.6" rx="2" fill="url(#duelist-card)" stroke="url(#duelist-gold)" stroke-width="1.1"/>
      <rect x="7.6" y="10" width="10.8" height="16" rx="1.2" fill="none" stroke="#e5bf62" stroke-width="0.5" opacity="0.75"/>
      <path d="M13 12.6 L16.2 16.6 L13 20.6 L9.8 16.6 Z" fill="url(#duelist-gold)" stroke="#fff3cf" stroke-width="0.4"/>
      <path d="M13 22.2 L14 23.2 L13 24.2 L12 23.2 Z" fill="#e5bf62" opacity="0.8"/>
      <path d="M8.6 12.4 L9.4 13.4 L8.6 14.4 L7.8 13.4 Z" fill="#e5bf62" opacity="0.5"/>
    </g>
    <circle cx="24.5" cy="7.5" r="4" fill="url(#duelist-glow)" opacity="0.8"/>
    <g transform="rotate(45 16 16)">
      <polygon points="16,2.6 17.1,6.4 17.1,19.2 14.9,19.2 14.9,6.4" fill="url(#duelist-steel)" stroke="#ffffff" stroke-width="0.5" stroke-linejoin="round"/>
      <path d="M16 3.5 V19" stroke="#ffffff" stroke-width="0.4" opacity="0.7"/>
      <path d="M14.9 6.4 L17.1 6.4" stroke="#8d9bb4" stroke-width="0.4"/>
      <path d="M11.6 20 C12.2 23.2 19.8 23.2 20.4 20 C18.2 21.6 13.8 21.6 11.6 20 Z" fill="url(#duelist-gold)" stroke="#fff3cf" stroke-width="0.4" stroke-linejoin="round"/>
      <path d="M12.4 20.4 C14.4 21.4 17.6 21.4 19.6 20.4" fill="none" stroke="#8a5a2a" stroke-width="0.4" opacity="0.7"/>
      <rect x="14.9" y="20.6" width="2.2" height="5.6" rx="1" fill="#3a2414" stroke="#c99a3a" stroke-width="0.3"/>
      <path d="M14.9 22 H17.1 M14.9 23.6 H17.1" stroke="#c99a3a" stroke-width="0.35" opacity="0.8"/>
      <circle cx="16" cy="26.8" r="1.4" fill="url(#duelist-gold)" stroke="#fff3cf" stroke-width="0.35"/>
    </g>
    <g transform="translate(24.5 7.5)" fill="#fff3cf">
      <path d="M0,-3 L0.8,-0.8 L3,0 L0.8,0.8 L0,3 L-0.8,0.8 L-3,0 L-0.8,-0.8 Z"/>
    </g>
    <circle cx="7" cy="25" r="0.9" fill="#ffe9a8" opacity="0.7"/>
    <circle cx="26.5" cy="24" r="0.7" fill="#ffe9a8" opacity="0.6"/>
  </svg>`,
};
